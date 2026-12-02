export const vertex = `
attribute vec2 uv;
attribute vec2 position;
varying vec2 vUv;

void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`

export const fragment = `
precision highp float;

uniform float uTime;
uniform vec2 uResolution;
uniform vec2 uMouse;
uniform float uMouseActive;
varying vec2 vUv;

const mat2 DIAGONAL = mat2(0.7071, -0.7071, 0.7071, 0.7071);

float hash(vec2 cell) {
  cell = fract(cell * vec2(123.34, 456.21));
  cell += dot(cell, cell + 45.32);
  return fract(cell.x * cell.y);
}

float wave(float x) {
  return smoothstep(0.0, 1.0, 1.0 - abs(fract(x) * 2.0 - 1.0));
}

float star(vec2 offset, float flare, float scale) {
  float distance = length(offset);
  float core = 0.013 / (distance + 0.003);
  float rays = 1.0 - smoothstep(0.0, 0.0008, abs(offset.x * offset.y));
  vec2 diagonal = DIAGONAL * offset;
  float diagonalRays = 1.0 - smoothstep(0.0, 0.0008, abs(diagonal.x * diagonal.y));
  float halo = 1.0 - smoothstep(0.004, min(0.18, scale * 0.010), distance);
  return (core + flare * (rays + diagonalRays * 0.35)) * halo;
}

vec3 starLayer(vec2 position, float scale) {
  vec2 local = fract(position) - 0.5;
  vec2 cell = floor(position);
  vec3 light = vec3(0.0);

  for (int y = -1; y <= 1; y++) {
    for (int x = -1; x <= 1; x++) {
      vec2 neighbor = vec2(float(x), float(y));
      vec2 id = cell + neighbor;
      float seed = hash(id);
      float size = hash(id + 3.0);
      vec2 movement = (vec2(wave(seed * 34.0 + uTime * 0.038),
                            wave(seed * 38.0 + uTime * 0.025)) - 0.5) * 0.76;
      float twinkle = mix(0.72, 1.0, wave(seed * 13.0 + uTime * 0.29));
      float flare = smoothstep(0.86, 1.0, size) * twinkle * 0.45;
      float brightness = star(local - neighbor - movement, flare, scale);
      vec3 color = mix(vec3(1.0, 0.31, 0.29), vec3(1.0, 0.84, 0.82), hash(id + 7.0));
      light += color * brightness * size * twinkle;
    }
  }

  return light;
}

void main() {
  vec2 aspect = uResolution / uResolution.y;
  vec2 position = (vUv - 0.5) * aspect;
  vec2 offset = position - (uMouse - 0.5) * aspect;
  float distance = length(offset);
  position += offset / max(distance, 0.015) * exp(-distance * 5.0) * 0.042 * uMouseActive;

  float angle = uTime * 0.013;
  position = mat2(cos(angle), -sin(angle), sin(angle), cos(angle)) * position;
  vec3 light = vec3(0.0);
  for (int layer = 0; layer < 4; layer++) {
    float depth = fract(float(layer) * 0.25 + 0.11 + uTime * 0.014);
    float scale = mix(20.0, 2.1, depth);
    float fade = smoothstep(0.0, 0.32, depth) * (1.0 - smoothstep(0.79, 1.0, depth));
    light += starLayer(position * scale + float(layer) * 453.32, scale) * fade;
  }

  gl_FragColor = vec4(light, 1.0);
}
`
