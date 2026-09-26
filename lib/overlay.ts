import { clamp01, ramp, smooth } from "./motion";
import type { RefObject } from "react";

export type OverlayRefs = {
  scenes: RefObject<(HTMLElement | null)[]>;
  orb: RefObject<HTMLElement | null>;
  network: RefObject<HTMLElement | null>;
  progress: RefObject<HTMLElement | null>;
  chapter: RefObject<HTMLElement | null>;
  prompt: RefObject<HTMLElement | null>;
};

// Longer holds for the introduction, example, verification, decision and close.
export const SCENE_EDGES = [0, 0.105, 0.205, 0.305, 0.41, 0.51, 0.62, 0.72, 0.825, 0.92, 1] as const;

type OrbPose = { x: number; y: number; scale: number; core: number; alpha: number };
const ORB: readonly OrbPose[] = [
  { x: 79, y: 41, scale: 0.55, core: 0.8, alpha: 0.17 },
  { x: 83, y: 42, scale: 0.7, core: 0.64, alpha: 0.22 },
  { x: 80, y: 47, scale: 0.66, core: 0.83, alpha: 0.28 },
  { x: 79, y: 49, scale: 1.05, core: 1.12, alpha: 0.82 },
  { x: 81, y: 43, scale: 0.8, core: 0.95, alpha: 0.62 },
  { x: 82, y: 49, scale: 0.82, core: 0.78, alpha: 0.34 },
  { x: 79, y: 50, scale: 0.97, core: 1.2, alpha: 0.74 },
  { x: 80, y: 49, scale: 0.81, core: 1.04, alpha: 0.6 },
  { x: 77, y: 49, scale: 0.91, core: 1.07, alpha: 0.55 },
  { x: 50, y: 39, scale: 1.05, core: 1, alpha: 0.8 },
];
const CENTERS = ORB.map((_, i) => (SCENE_EDGES[i] + SCENE_EDGES[i + 1]) / 2);
const PARTICLES = [
  [-110, -72], [-67, -130], [12, -146], [96, -110],
  [148, -29], [132, 75], [63, 139], [-15, 155],
  [-114, 111], [-160, 20], [-55, 45], [80, 23],
] as const;
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

function orbAt(p: number): OrbPose {
  if (p <= CENTERS[0]) return ORB[0];
  for (let i = 0; i < CENTERS.length - 1; i++) {
    if (p <= CENTERS[i + 1]) {
      const t = smooth((p - CENTERS[i]) / (CENTERS[i + 1] - CENTERS[i]));
      return {
        x: mix(ORB[i].x, ORB[i + 1].x, t),
        y: mix(ORB[i].y, ORB[i + 1].y, t),
        scale: mix(ORB[i].scale, ORB[i + 1].scale, t),
        core: mix(ORB[i].core, ORB[i + 1].core, t),
        alpha: mix(ORB[i].alpha, ORB[i + 1].alpha, t),
      };
    }
  }
  return ORB[ORB.length - 1];
}

function setScene(element: HTMLElement | null, opacity: number, y: number, scale: number, x: number) {
  if (!element) return;
  element.style.opacity = String(clamp01(opacity));
  element.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(3)})`;
  const hidden = opacity < 0.005;
  element.style.visibility = hidden ? "hidden" : "visible";
  const aria = hidden ? "true" : "false";
  if (element.getAttribute("aria-hidden") !== aria) element.setAttribute("aria-hidden", aria);
}

export function updateOverlay(progress: number, mobile: boolean, overlay: OverlayRefs) {
  const p = clamp01(progress);
  for (let i = 0; i < 10; i++) {
    const start = SCENE_EDGES[i];
    const end = SCENE_EDGES[i + 1];
    const enter = i === 0 ? 1 : ramp(p, start - 0.025, start + 0.018);
    const exit = i === 9 ? 1 : 1 - ramp(p, end - 0.025, end + 0.005);
    const distance = mobile ? 65 : 155;
    setScene(
      overlay.scenes.current[i],
      enter * exit,
      (1 - enter) * distance - (1 - exit) * distance * 0.85,
      0.89 + enter * 0.11 + (1 - exit) * (i === 0 ? 0.16 : 0.27),
      (1 - enter) * (i % 2 ? 28 : -28) + (1 - exit) * (i % 2 ? -45 : 45),
    );
    if (i === 0) {
      const split = ramp(p, 0.038, 0.13);
      const title = overlay.scenes.current[0]?.querySelector(".scene-title");
      const first = title?.children.item(0) as HTMLElement | null;
      const second = title?.children.item(1) as HTMLElement | null;
      if (first) first.style.transform = `translate3d(${(-split * (mobile ? 50 : 240)).toFixed(1)}px, ${(-split * 60).toFixed(1)}px, 0)`;
      if (second) second.style.transform = `translate3d(${(split * (mobile ? 50 : 240)).toFixed(1)}px, ${(split * 90).toFixed(1)}px, 0)`;
    }
  }

  const orb = overlay.orb.current;
  if (orb) {
    const pose = orbAt(p);
    orb.style.left = `${mobile ? 50 + (pose.x - 77) * 0.13 : pose.x}%`;
    orb.style.top = `${mobile ? 23 + (pose.y - 41) * 0.08 : pose.y}%`;
    orb.style.opacity = pose.alpha.toFixed(3);
    orb.style.setProperty("--orb-scale", pose.scale.toFixed(3));
    orb.style.setProperty("--core-scale", pose.core.toFixed(3));
    orb.style.setProperty("--ring-energy", String(0.4 + 0.5 * ramp(p, 0.49, 0.61)));
    const scatter = Math.max(
      ramp(p, 0.09, 0.16) * (1 - ramp(p, 0.28, 0.35)),
      ramp(p, 0.51, 0.59) * (1 - ramp(p, 0.88, 0.98)),
    );
    PARTICLES.forEach(([x, y], i) => {
      const particle = orb.children.item(i + 4) as HTMLElement | null;
      if (!particle) return;
      const distance = (mobile ? 0.63 : 1) * scatter;
      particle.style.opacity = (scatter * (i % 3 === 0 ? 0.5 : 0.85)).toFixed(3);
      particle.style.transform = `translate3d(${(x * distance).toFixed(1)}px, ${(y * distance).toFixed(1)}px, 0)`;
    });
  }

  const network = overlay.network.current;
  if (network) {
    const active = Math.max(
      ramp(p, 0.11, 0.18) * (1 - ramp(p, 0.29, 0.37)) * 0.16,
      ramp(p, 0.5, 0.57) * (1 - ramp(p, 0.9, 0.97)) * 0.36,
    );
    network.style.opacity = active.toFixed(3);
    network.style.setProperty("--route-opacity", String(ramp(p, 0.72, 0.85) * (1 - ramp(p, 0.91, 0.97))));
    network.style.setProperty("--probe-opacity", String(ramp(p, 0.61, 0.67) * (1 - ramp(p, 0.72, 0.78))));
  }

  if (overlay.progress.current) overlay.progress.current.style.transform = `scaleX(${p.toFixed(4)})`;
  let chapter = 9;
  for (let i = 0; i < 10; i++) if (p < SCENE_EDGES[i + 1]) { chapter = i; break; }
  if (overlay.chapter.current) overlay.chapter.current.textContent = `${String(chapter + 1).padStart(2, "0")} / 10`;
  if (overlay.prompt.current) overlay.prompt.current.style.opacity = String(1 - ramp(p, 0.01, 0.055));
}
