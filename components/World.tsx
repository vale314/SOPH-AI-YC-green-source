"use client";
/* eslint-disable react-hooks/immutability -- Three.js cameras and shader uniforms are updated imperatively by design. */

import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef, type RefObject } from "react";
import * as THREE from "three";
import { clamp01, sampleScore, type MotionFrame } from "@/lib/motion";
import { updateOverlay, type OverlayRefs } from "@/lib/overlay";
import {
  dustFragment,
  dustVertex,
  surfaceFragment,
  surfaceVertex,
  terrainFragment,
  terrainVertex,
} from "@/lib/shaders";

type WorldProps = {
  mobile: boolean;
  target: RefObject<number>;
  reducedMotion: RefObject<boolean>;
  overlay: OverlayRefs;
};

function random(seed: number) {
  let value = seed >>> 0;
  return () => {
    value = (1664525 * value + 1013904223) >>> 0;
    return value / 4294967296;
  };
}

function makeField(mobile: boolean) {
  const across = mobile ? 130 : 214;
  const along = mobile ? 146 : 214;
  const count = across * along;
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const rand = random(20260925);

  for (let row = 0; row < along; row++) {
    for (let col = 0; col < across; col++) {
      const index = row * across + col;
      positions[index * 3] = ((col / (across - 1)) * 2 - 1) * 26 + (rand() - 0.5) * 0.15;
      positions[index * 3 + 1] = 0;
      positions[index * 3 + 2] = 19 - (row / (along - 1)) * 91 + (rand() - 0.5) * 0.15;
      seeds[index] = rand();
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -25), 94);
  return geometry;
}

function makeSurface(mobile: boolean) {
  const across = mobile ? 54 : 96;
  const along = mobile ? 114 : 170;
  const positions = new Float32Array(across * along * 3);
  const indices = new Uint32Array((across - 1) * (along - 1) * 6);
  let at = 0;

  for (let row = 0; row < along; row++) {
    for (let col = 0; col < across; col++) {
      const index = row * across + col;
      positions[index * 3] = ((col / (across - 1)) * 2 - 1) * 27;
      positions[index * 3 + 1] = 0;
      positions[index * 3 + 2] = 19 - (row / (along - 1)) * 91;
      if (row < along - 1 && col < across - 1) {
        indices[at++] = index;
        indices[at++] = index + across;
        indices[at++] = index + 1;
        indices[at++] = index + 1;
        indices[at++] = index + across;
        indices[at++] = index + across + 1;
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setIndex(new THREE.BufferAttribute(indices, 1));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 0, -25), 94);
  return geometry;
}

function makeDust(mobile: boolean) {
  const count = mobile ? 360 : 880;
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  const rand = random(547291);
  for (let index = 0; index < count; index++) {
    positions[index * 3] = (rand() - 0.5) * 48;
    positions[index * 3 + 1] = rand() * 13 - 2.5;
    positions[index * 3 + 2] = 13 - rand() * 86;
    seeds[index] = rand();
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute("aSeed", new THREE.BufferAttribute(seeds, 1));
  geometry.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, 2, -30), 92);
  return geometry;
}

function material(vertexShader: string, fragmentShader: string) {
  return new THREE.ShaderMaterial({
    vertexShader,
    fragmentShader,
    uniforms: {
      uTime: { value: 0 },
      uWave: { value: 0.5 },
      uValley: { value: 0.1 },
      uRidge: { value: 0.25 },
      uLight: { value: 0.78 },
      uDpr: { value: 1 },
    },
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
  });
}

function FilmWorld({ mobile, target, reducedMotion, overlay }: WorldProps) {
  const field = useMemo(() => makeField(mobile), [mobile]);
  const surface = useMemo(() => makeSurface(mobile), [mobile]);
  const dust = useMemo(() => makeDust(mobile), [mobile]);
  const pointsMaterial = useMemo(() => material(terrainVertex, terrainFragment), []);
  const surfaceMaterial = useMemo(() => material(surfaceVertex, surfaceFragment), []);
  const dustMaterial = useMemo(() => material(dustVertex, dustFragment), []);
  const shaders = useMemo(() => [pointsMaterial, surfaceMaterial, dustMaterial], [pointsMaterial, surfaceMaterial, dustMaterial]);
  const progress = useRef(0);
  const time = useRef(0);
  const samples = useRef({ duration: 0, count: 0, adjusted: false });
  const pose = useRef<MotionFrame>({
    camera: [0, 2.35, 13],
    target: [0, -0.6, -13],
    wave: 0.5,
    valley: 0.1,
    ridge: 0.25,
    light: 0.78,
  });
  const lookAt = useMemo(() => new THREE.Vector3(), []);
  const { camera, size } = useThree();

  useEffect(() => {
    return () => {
      field.dispose();
      surface.dispose();
      dust.dispose();
    };
  }, [field, surface, dust]);
  useEffect(() => {
    return () => {
      pointsMaterial.dispose();
      surfaceMaterial.dispose();
      dustMaterial.dispose();
    };
  }, [pointsMaterial, surfaceMaterial, dustMaterial]);

  useFrame((state, delta) => {
    const reduced = reducedMotion.current;
    progress.current = reduced
      ? target.current
      : THREE.MathUtils.damp(progress.current, target.current, 8.2, Math.min(delta, 0.12));
    if (!reduced) time.current += Math.min(delta, 0.05);
    const p = clamp01(progress.current);
    sampleScore(p, pose.current);
    const frame = pose.current;

    const perspective = camera as THREE.PerspectiveCamera;
    const desiredFov = mobile || size.width < 700 ? 67 : 51;
    if (perspective.fov !== desiredFov) {
      perspective.fov = desiredFov;
      perspective.updateProjectionMatrix();
    }
    perspective.position.set(
      frame.camera[0],
      frame.camera[1] + (mobile ? 1.35 : 0),
      frame.camera[2] + (mobile ? 3.2 : 0),
    );
    lookAt.set(frame.target[0], frame.target[1], frame.target[2]);
    perspective.lookAt(lookAt);

    for (const shader of shaders) {
      shader.uniforms.uTime.value = time.current;
      shader.uniforms.uWave.value = frame.wave;
      shader.uniforms.uValley.value = frame.valley;
      shader.uniforms.uRidge.value = frame.ridge;
      shader.uniforms.uLight.value = frame.light;
      shader.uniforms.uDpr.value = state.gl.getPixelRatio();
    }

    updateOverlay(p, mobile, overlay);

    // One measured quality reduction, with a floor; avoid oscillating resolution.
    const performance = samples.current;
    if (!performance.adjusted && !reduced) {
      performance.count++;
      performance.duration += delta;
      if (performance.duration > 5) {
        const fps = performance.count / performance.duration;
        if (fps < 46) state.setDpr(Math.max(0.85, state.viewport.dpr * 0.8));
        performance.adjusted = true;
      }
    }
  });

  return (
    <>
      <mesh geometry={surface} material={surfaceMaterial} frustumCulled={false} />
      <points geometry={field} material={pointsMaterial} frustumCulled={false} />
      <points geometry={dust} material={dustMaterial} frustumCulled={false} />
    </>
  );
}

export default function World(props: WorldProps) {
  return (
    <Canvas
      className="experience-canvas"
      dpr={[0.9, props.mobile ? 1.25 : 1.6]}
      gl={{ antialias: false, alpha: false, powerPreference: "high-performance" }}
      camera={{ position: [0, 2.35, 13], fov: 51, near: 0.15, far: 130 }}
      fallback={<div className="canvas-fallback" aria-hidden="true" />}
      onCreated={({ gl }) => gl.setClearColor("#050608")}
    >
      <FilmWorld {...props} />
    </Canvas>
  );
}
