const displacement = `
  uniform float uTime;
  uniform float uWave;
  uniform float uValley;
  uniform float uRidge;
  uniform float uLight;

  float heightAt(vec2 xz) {
    float x = xz.x;
    float z = xz.y;
    float longWave = sin(x * 0.18 + z * 0.095 + uTime * 0.105)
                   * cos(z * 0.19 - x * 0.07 + uTime * 0.065);
    float folds = sin(z * 0.43 + x * 0.20 + uTime * 0.14)
                * exp(-pow((x - 2.8 * sin(z * 0.085)) / 12.0, 2.0));
    float valley = -exp(-pow((x + 1.8 * sin(z * 0.11)) / 6.5, 2.0));
    float distant = sin(x * 0.085 + z * 0.13) * 0.46;
    return -2.15 + uWave * (longWave * 1.48 + distant)
           + uRidge * folds * 1.64 + uValley * valley * 2.55;
  }
`;

export const terrainVertex = `
  precision highp float;
  ${displacement}
  uniform float uDpr;
  attribute float aSeed;
  varying float vSeed;
  varying float vFog;
  varying float vBrightness;

  void main() {
    vec3 p = position;
    p.y = heightAt(p.xz);
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    float depth = -view.z;
    gl_Position = projectionMatrix * view;
    gl_PointSize = clamp((1.05 + aSeed * 1.05) * uDpr * 27.0 / max(depth, 1.0),
                         0.55 * uDpr, 4.2 * uDpr);
    vSeed = aSeed;
    vFog = (1.0 - smoothstep(18.0, 83.0, depth)) * smoothstep(0.8, 4.5, depth);
    vBrightness = 0.5 + 0.5 * sin(p.x * 0.19 - p.z * 0.17 + uTime * 0.14);
  }
`;

export const terrainFragment = `
  precision highp float;
  uniform float uLight;
  varying float vSeed;
  varying float vFog;
  varying float vBrightness;

  void main() {
    float radius = length(gl_PointCoord - 0.5);
    float soft = 1.0 - smoothstep(0.18, 0.5, radius);
    float core = 1.0 - smoothstep(0.0, 0.13, radius);
    float sparkle = pow(vSeed, 7.0);
    vec3 color = mix(vec3(0.37, 0.49, 0.028), vec3(0.82, 0.94, 0.29),
                     0.27 + vBrightness * 0.46 + sparkle * 0.25);
    float alpha = (soft * 0.48 + core * 0.43) * vFog
                  * (0.49 + vBrightness * 0.4 + sparkle * 0.75) * uLight;
    gl_FragColor = vec4(color, alpha);
  }
`;

export const surfaceVertex = `
  precision highp float;
  ${displacement}
  varying float vHeight;
  varying float vDepth;
  varying vec2 vXZ;

  void main() {
    vec3 p = position;
    p.y = heightAt(p.xz) - 0.12;
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    vHeight = p.y;
    vDepth = -view.z;
    vXZ = p.xz;
    gl_Position = projectionMatrix * view;
  }
`;

export const surfaceFragment = `
  precision highp float;
  uniform float uLight;
  uniform float uTime;
  varying float vHeight;
  varying float vDepth;
  varying vec2 vXZ;

  void main() {
    float band = 0.5 + 0.5 * sin(vXZ.x * 0.32 + vXZ.y * 0.2 + uTime * 0.12);
    float fold = 0.5 + 0.5 * cos(vXZ.y * 0.55 - vXZ.x * 0.14);
    float shade = 0.5 + band * 0.27 + fold * 0.26;
    float falloff = (1.0 - smoothstep(20.0, 75.0, vDepth))
                    * smoothstep(1.5, 8.0, vDepth);
    float sides = 1.0 - smoothstep(14.0, 27.0, abs(vXZ.x));
    float contour = pow(0.5 + 0.5 * sin(vHeight * 3.8 + vXZ.y * 0.065), 18.0);
    vec3 color = mix(vec3(0.08, 0.12, 0.004), vec3(0.37, 0.49, 0.015), shade);
    color += contour * vec3(0.22, 0.28, 0.013);
    float alpha = (0.27 + shade * 0.23 + contour * 0.16) * falloff * sides * uLight;
    gl_FragColor = vec4(color, alpha);
  }
`;

export const dustVertex = `
  precision highp float;
  uniform float uTime;
  uniform float uDpr;
  attribute float aSeed;
  varying float vFade;
  void main() {
    vec3 p = position;
    p.y += 0.12 * sin(uTime * (0.22 + aSeed * 0.34) + p.x);
    vec4 view = modelViewMatrix * vec4(p, 1.0);
    float depth = -view.z;
    gl_Position = projectionMatrix * view;
    gl_PointSize = clamp((1.2 + aSeed * 0.8) * uDpr * 26.0 / max(depth, 1.0),
                         0.5 * uDpr, 3.1 * uDpr);
    vFade = (1.0 - smoothstep(22.0, 77.0, depth))
            * smoothstep(2.0, 7.0, depth)
            * (0.55 + 0.45 * sin(uTime * 0.63 + aSeed * 18.0));
  }
`;

export const dustFragment = `
  precision highp float;
  varying float vFade;
  void main() {
    float r = length(gl_PointCoord - 0.5);
    gl_FragColor = vec4(vec3(0.69, 0.82, 0.16),
                       (1.0 - smoothstep(0.06, 0.5, r)) * vFade * 0.4);
  }
`;
