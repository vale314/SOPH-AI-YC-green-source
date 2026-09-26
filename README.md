# SOPH AI — the new era of marketing

An English, ten scene scroll experience introducing the vision behind SOPH AI. It follows a person looking for a plumber, shows how Soph clarifies the need and verifies changing information, then arrives at a relevant business. The product is under construction; this is a narrative prototype, not a live search or quote flow.

## Run

Requires Node.js 22.13+ and pnpm:

```bash
pnpm install
pnpm dev
```

Run `pnpm build` for a production build. The experience uses Next.js/Vinext, React, TypeScript, Three.js, React Three Fiber, and GSAP ScrollTrigger.

## Structure

- `lib/scenes.ts`: the ten English scene texts.
- `lib/overlay.ts`: scene timing, cinematic text handoffs, progress, and the visual pose of Soph’s circle.
- `lib/motion.ts`: the camera and terrain score across the full scroll.
- `lib/shaders.ts`: olive green particle terrain, contours, and atmospheric dust for WebGL.
- `components/Experience.tsx`: native scroll, accessible HTML text, Soph’s circle, and connection lines.
- `components/World.tsx`: WebGL rendering.
- `components/FallbackWorld.tsx`: Canvas 2D rendering when WebGL is unavailable.
- `app/globals.css`: layout, typography, vignette, responsive styling.

One normalized scroll value drives the sequence in both directions. The visuals use a near black backdrop, pale oversized type, and a moving olive green field inspired by the supplied video reference. `prefers-reduced-motion` stops ambient movement and removes scroll damping.

## Narrative

1. The new era of marketing.
2. The work people do to search.
3. Competition for the first search result.
4. A natural language request for a plumber on Saturday.
5. Soph’s clarifying questions.
6. Information that changes with the market.
7. Calls, availability checks, and quotes when facts are missing.
8. One recommendation based on fit, availability, price, and trust.
9. A connection between a person and a business.
10. The project is under construction; every search improves the system.

The visual and narrative concept is a prototype. It does not query third party services or collect user information. The Canvas 2D path was visually inspected in a browser; WebGL lighting and device performance should be reviewed on the target hardware.
