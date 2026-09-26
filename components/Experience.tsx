"use client";

import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import gsap from "gsap";
import FallbackWorld from "./FallbackWorld";
import { SCENES } from "@/lib/scenes";
import type { OverlayRefs } from "@/lib/overlay";

gsap.registerPlugin(ScrollTrigger);
const World = lazy(() => import("./World"));

function SignalLines() {
  const nodes = [
    [578, 194], [701, 113], [817, 192], [913, 123], [600, 345],
    [738, 311], [880, 350], [978, 269], [671, 482], [835, 491],
  ];
  const paths = [
    "M578 194 L701 113 L817 192 L913 123",
    "M578 194 L600 345 L738 311 L817 192",
    "M738 311 L880 350 L978 269 L913 123",
    "M600 345 L671 482 L835 491 L880 350",
  ];
  return (
    <svg viewBox="0 0 1100 620" preserveAspectRatio="xMidYMid slice" role="presentation" aria-hidden="true">
      <g className="signal-paths">{paths.map((d) => <path key={d} d={d} />)}</g>
      <g className="signal-nodes">{nodes.map(([cx, cy], i) => <circle key={i} cx={cx} cy={cy} r={i === 5 ? 6 : 3.1} />)}</g>
      <path className="signal-probe" d="M738 311 C804 262 897 245 978 269" />
      <path className="signal-connection" d="M360 430 C500 475 616 358 738 311 S886 272 978 269" />
    </svg>
  );
}

export default function Experience() {
  const track = useRef<HTMLElement>(null);
  const target = useRef(0);
  const reducedMotion = useRef(false);
  const scenes = useRef<(HTMLElement | null)[]>([]);
  const orb = useRef<HTMLDivElement>(null);
  const network = useRef<HTMLDivElement>(null);
  const progress = useRef<HTMLElement>(null);
  const chapter = useRef<HTMLElement>(null);
  const prompt = useRef<HTMLElement>(null);
  const [mobile, setMobile] = useState(false);
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const overlay: OverlayRefs = { scenes, orb, network, progress, chapter, prompt };

  useEffect(() => {
    const mobileMedia = window.matchMedia("(max-width: 700px)");
    const motionMedia = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      setMobile(mobileMedia.matches);
      reducedMotion.current = motionMedia.matches;
    };
    sync();
    const probe = document.createElement("canvas");
    const context = probe.getContext("webgl2");
    const detectionFrame = window.requestAnimationFrame(() => setWebgl(Boolean(context)));
    context?.getExtension("WEBGL_lose_context")?.loseContext();
    mobileMedia.addEventListener("change", sync);
    motionMedia.addEventListener("change", sync);
    const trigger = ScrollTrigger.create({
      trigger: track.current,
      start: "top top",
      end: "bottom bottom",
      invalidateOnRefresh: true,
      onUpdate: (self) => { target.current = self.progress; },
    });
    target.current = trigger.progress;
    return () => {
      window.cancelAnimationFrame(detectionFrame);
      trigger.kill();
      mobileMedia.removeEventListener("change", sync);
      motionMedia.removeEventListener("change", sync);
    };
  }, []);

  return (
    <main className="experience-track" ref={track}>
      <div className="film-viewport">
        <div className="world-layer" aria-hidden="true">
          {webgl === true && <Suspense fallback={null}><World mobile={mobile} target={target} reducedMotion={reducedMotion} overlay={overlay} /></Suspense>}
          {webgl === false && <FallbackWorld mobile={mobile} target={target} reducedMotion={reducedMotion} overlay={overlay} />}
        </div>
        <div className="film-vignette" aria-hidden="true" />
        <div className="signal-system" ref={network} aria-hidden="true"><SignalLines /></div>
        <div className="soph-orb" ref={orb} aria-hidden="true">
          <span className="orb-aura" />
          <span className="orb-outer-ring" />
          <span className="orb-inner-ring" />
          <span className="orb-core" />
          {Array.from({ length: 12 }, (_, i) => <span className="orb-particle" key={i} />)}
        </div>

        <header className="film-header">
          <span className="scroll-prompt" ref={prompt}>SCROLL TO DIVE IN <span aria-hidden="true">↓</span></span>
          <span className="wordmark">SOPH<span> AI</span></span>
          <span className="chapter-index" ref={chapter}>01 / 10</span>
        </header>

        {SCENES.map((scene, index) => {
          const heading = scene.title.map((line) => <span key={line}>{line}</span>);
          return (
            <section
              key={scene.label}
              data-scene={index + 1}
              className={`overlay-scene scene-${scene.variant ?? "standard"}`}
              ref={(element) => { scenes.current[index] = element; }}
              aria-label={`${String(index + 1).padStart(2, "0")}. ${scene.label}`}
              aria-hidden={index === 0 ? undefined : true}
            >
              <div className="scene-content">
                <p className="scene-index"><span className="index-rule" /> {String(index + 1).padStart(2, "0")} / 10 &nbsp; {scene.label}</p>
                {index === 0 ? <h1 className="scene-title">{heading}</h1> : <h2 className="scene-title">{heading}</h2>}
                {scene.example && <p className="scene-quote">{scene.example}</p>}
                {scene.support && <p className="scene-support">{scene.support}</p>}
                {scene.detail && <p className="scene-detail">{scene.detail}</p>}
              </div>
            </section>
          );
        })}

        <footer className="film-footer">
          <span className="footer-code">ROUV / 2026</span>
          <span className="footer-pips" aria-hidden="true">{Array.from({ length: 10 }, (_, i) => <i key={i} />)}</span>
          <span className="footer-index">AN IDEA IN MOTION</span>
        </footer>
        <div className="film-progress" aria-hidden="true"><span ref={progress} /></div>
      </div>
    </main>
  );
}
