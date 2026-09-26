"use client";

import { useEffect, useRef, type RefObject } from "react";
import { sampleScore, type MotionFrame } from "@/lib/motion";
import { updateOverlay, type OverlayRefs } from "@/lib/overlay";

type Props = {
  mobile: boolean;
  target: RefObject<number>;
  reducedMotion: RefObject<boolean>;
  overlay: OverlayRefs;
};

// A light 2D rendition of the same score for browsers without WebGL.
// The Three.js scene remains the primary renderer.
export default function FallbackWorld({ mobile, target, reducedMotion, overlay }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayRef = useRef(overlay);

  useEffect(() => { overlayRef.current = overlay; }, [overlay]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d", { alpha: false });
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let frameId = 0;
    let previous = 0;
    let elapsed = 0;
    let progress = target.current;
    let ambient: CanvasGradient | null = null;
    const pose: MotionFrame = {
      camera: [0, 2.35, 13], target: [0, -0.6, -13],
      wave: 0.5, valley: 0.1, ridge: 0.25, light: 0.78,
    };

    const resize = () => {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.25);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ambient = ctx.createRadialGradient(
        width * 0.51, height * 0.72, height * 0.03,
        width * 0.51, height * 0.72, width * 0.61,
      );
      ambient.addColorStop(0, "rgba(112,146,7,.37)");
      ambient.addColorStop(0.47, "rgba(66,89,5,.23)");
      ambient.addColorStop(1, "rgba(5,6,8,0)");
    };
    const heightAt = (x: number, z: number) => {
      const longWave = Math.sin(x * 0.18 + z * 0.095 + elapsed * 0.105)
        * Math.cos(z * 0.19 - x * 0.07 + elapsed * 0.065);
      const foldDistance = (x - 2.8 * Math.sin(z * 0.085)) / 12;
      const valleyDistance = (x + 1.8 * Math.sin(z * 0.11)) / 6.5;
      const folds = Math.sin(z * 0.43 + x * 0.2 + elapsed * 0.14)
        * Math.exp(-foldDistance * foldDistance);
      const valley = -Math.exp(-valleyDistance * valleyDistance);
      return -2.15 + pose.wave * (longWave * 1.48 + Math.sin(x * 0.085 + z * 0.13) * 0.46)
        + pose.ridge * folds * 1.64 + pose.valley * valley * 2.55;
    };

    const render = (timestamp: number) => {
      const delta = Math.min((timestamp - (previous || timestamp)) / 1000, 0.12);
      previous = timestamp;
      if (!reducedMotion.current) elapsed += delta;
      progress = reducedMotion.current
        ? target.current
        : progress + (target.current - progress) * (1 - Math.exp(-delta * 8.2));
      sampleScore(progress, pose);
      updateOverlay(progress, mobile, overlayRef.current);
      ctx.fillStyle = "#050608";
      ctx.fillRect(0, 0, width, height);
      if (ambient) {
        ctx.fillStyle = ambient;
        ctx.fillRect(0, 0, width, height);
      }

      const cx = pose.camera[0];
      const cy = pose.camera[1] + (mobile ? 1.35 : 0);
      const cz = pose.camera[2] + (mobile ? 3.2 : 0);
      let fx = pose.target[0] - cx;
      let fy = pose.target[1] - cy;
      let fz = pose.target[2] - cz;
      const fl = Math.hypot(fx, fy, fz);
      fx /= fl; fy /= fl; fz /= fl;
      let rx = -fz;
      let rz = fx;
      const rl = Math.hypot(rx, rz);
      rx /= rl; rz /= rl;
      const ux = -fy * rz;
      const uy = rz * fx - rx * fz;
      const uz = rx * fy;
      const focal = height * 0.5 / Math.tan((mobile ? 67 : 51) * Math.PI / 360);
      const columns = mobile ? 45 : 58;
      const rows = mobile ? 72 : 82;
      ctx.globalCompositeOperation = "lighter";
      ctx.lineWidth = 0.75;
      ctx.strokeStyle = "#9db82e";
      for (let row = 5; row < rows; row += 5) {
        const z = 19 - row / (rows - 1) * 91;
        let active = false;
        ctx.beginPath();
        for (let col = 0; col < 81; col++) {
          const x = (col / 80 * 2 - 1) * 26;
          const y = heightAt(x, z);
          const dx = x - cx, dy = y - cy, dz = z - cz;
          const depth = dx * fx + dy * fy + dz * fz;
          if (depth < 2 || depth > 76) { active = false; continue; }
          const scale = focal / depth;
          const sx = width / 2 + (dx * rx + dz * rz) * scale;
          const sy = height / 2 - (dx * ux + dy * uy + dz * uz) * scale;
          if (!active) ctx.moveTo(sx, sy);
          else ctx.lineTo(sx, sy);
          active = true;
        }
        ctx.globalAlpha = 0.11 * pose.light;
        ctx.stroke();
      }
      ctx.fillStyle = "#c4db41";
      for (let row = 0; row < rows; row++) {
        const z = 19 - row / (rows - 1) * 91;
        for (let col = 0; col < columns; col++) {
          const x = (col / (columns - 1) * 2 - 1) * 26;
          const y = heightAt(x, z);
          const dx = x - cx, dy = y - cy, dz = z - cz;
          const depth = dx * fx + dy * fy + dz * fz;
          if (depth < 1.7 || depth > 80) continue;
          const scale = focal / depth;
          const sx = width / 2 + (dx * rx + dz * rz) * scale;
          const sy = height / 2 - (dx * ux + dy * uy + dz * uz) * scale;
          if (sx < -3 || sx > width + 3 || sy < -3 || sy > height + 3) continue;
          const shimmer = 0.64 + 0.36 * Math.sin(x * 0.19 - z * 0.17 + elapsed * 0.14);
          const fade = Math.min(1, (80 - depth) / 55);
          ctx.globalAlpha = (0.18 + shimmer * 0.62) * fade * pose.light;
          const radius = Math.max(0.8, Math.min(2.7, 29 / depth));
          ctx.fillRect(sx, sy, radius, radius);
        }
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
      frameId = window.requestAnimationFrame(render);
    };
    resize();
    frameId = window.requestAnimationFrame(render);
    window.addEventListener("resize", resize);
    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", resize);
    };
  }, [mobile, target, reducedMotion]);

  return <canvas ref={canvasRef} className="fallback-canvas" aria-hidden="true" />;
}
