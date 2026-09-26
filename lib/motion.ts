export type MotionFrame = {
  camera: [number, number, number];
  target: [number, number, number];
  wave: number;
  valley: number;
  ridge: number;
  light: number;
};

type Keyframe = MotionFrame & { at: number };

// One continuous camera and terrain score for the ten narrative beats.
export const SCORE: readonly Keyframe[] = [
  {
    at: 0,
    camera: [0, 2.25, 13],
    target: [0, -0.8, -20],
    wave: 0.8,
    valley: 0.85,
    ridge: 0.68,
    light: 1.05,
  },
  {
    at: 0.105,
    camera: [-0.8, 2.2, 7],
    target: [0, -0.7, -23],
    wave: 1.04,
    valley: 1.12,
    ridge: 0.82,
    light: 1.12,
  },
  {
    at: 0.205,
    camera: [1.1, 2.3, 2],
    target: [0.35, -0.85, -25],
    wave: 1.2,
    valley: 0.7,
    ridge: 0.9,
    light: 1.06,
  },
  {
    at: 0.305,
    camera: [-0.7, 2.35, -4],
    target: [0.1, -0.7, -29],
    wave: 0.65,
    valley: 0.5,
    ridge: 0.55,
    light: 0.86,
  },
  {
    at: 0.41,
    camera: [0, 2.1, -10],
    target: [0.2, -0.42, -35],
    wave: 0.42,
    valley: 0.22,
    ridge: 0.3,
    light: 0.82,
  },
  {
    at: 0.51,
    camera: [1, 2, -17],
    target: [0, -0.8, -42],
    wave: 0.5,
    valley: 0.32,
    ridge: 0.22,
    light: 1.04,
  },
  {
    at: 0.62,
    camera: [-0.8, 2, -25],
    target: [0, -0.8, -49],
    wave: 1,
    valley: 1,
    ridge: 0.7,
    light: 1.16,
  },
  {
    at: 0.72,
    camera: [0, 2, -32],
    target: [0, -0.7, -56],
    wave: 0.52,
    valley: 0.62,
    ridge: 0.4,
    light: 0.79,
  },
  {
    at: 0.825,
    camera: [0.6, 2, -38],
    target: [0, -0.7, -61],
    wave: 0.83,
    valley: 0.85,
    ridge: 0.68,
    light: 1.08,
  },
  {
    at: 0.92,
    camera: [-0.4, 2, -45],
    target: [0, -0.75, -66],
    wave: 0.52,
    valley: 0.4,
    ridge: 0.3,
    light: 0.72,
  },
  {
    at: 1,
    camera: [0, 1.9, -49],
    target: [0, -0.8, -70],
    wave: 0.2,
    valley: 0.1,
    ridge: 0.14,
    light: 0.72,
  },
];

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));
export const smooth = (value: number) => {
  const t = clamp01(value);
  return t * t * (3 - 2 * t);
};
export const ramp = (progress: number, start: number, end: number) =>
  smooth((progress - start) / (end - start));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;

export function sampleScore(progress: number, output: MotionFrame) {
  let index = 0;
  while (index < SCORE.length - 2 && progress > SCORE[index + 1].at) index++;
  const from = SCORE[index];
  const to = SCORE[index + 1];
  const t = smooth((progress - from.at) / (to.at - from.at));
  for (let i = 0; i < 3; i++) {
    output.camera[i] = mix(from.camera[i], to.camera[i], t);
    output.target[i] = mix(from.target[i], to.target[i], t);
  }
  output.wave = mix(from.wave, to.wave, t);
  output.valley = mix(from.valley, to.valley, t);
  output.ridge = mix(from.ridge, to.ridge, t);
  output.light = mix(from.light, to.light, t);
}
