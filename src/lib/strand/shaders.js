// The small programs that run on the phone's graphics chip, for the 3D tasbih.
// Every piece is a flat square. Its shader works out what a round, polished thing would look
// like there, which is sharper and much lighter than a model made of triangles.

// The numbers match KIND in draw.js.
export const vertexShader = `
attribute vec2 corner;
uniform vec2 centre, across, up;
varying vec2 p;
void main() {
  p = corner;
  gl_Position = vec4(centre + corner.x * across + corner.y * up, 0.0, 1.0);
}`;

export const fragmentShader = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 p;
uniform int kind;
uniform float pixel;  // the size of one screen pixel on this square
uniform vec3 cord;    // the way the cord runs through a bead
uniform float roll, seed, lit, far, glow, bend;

const vec3 LIGHT = vec3(-0.4243, 0.7071, 0.5657);

float hash(vec3 c) { return fract(sin(dot(c, vec3(127.1, 311.7, 74.7))) * 43758.5453); }
float noise(vec3 v) {
  vec3 i = floor(v), f = fract(v);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash(i), hash(i + vec3(1, 0, 0)), f.x),
        mix(hash(i + vec3(0, 1, 0)), hash(i + vec3(1, 1, 0)), f.x), f.y),
    mix(mix(hash(i + vec3(0, 0, 1)), hash(i + vec3(1, 0, 1)), f.x),
        mix(hash(i + vec3(0, 1, 1)), hash(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}

// A bright lamp reflected in the polish, with a softer glow around it.
float lamp(vec3 r) {
  vec3 side = normalize(cross(LIGHT, vec3(0.0, 1.0, 0.0)));
  vec3 top = cross(side, LIGHT);
  float away = length(vec2(dot(r, side), dot(r, top) * 1.5));
  return (smoothstep(0.46, 0.18, away) + 0.28 * smoothstep(1.0, 0.1, away)) * step(0.0, dot(r, LIGHT));
}

vec3 stone(vec3 n) {
  // Turns with the bead, so its pattern rolls as the bead moves.
  vec3 a = normalize(cross(cord, vec3(0.13, 0.95, 0.28)));
  vec3 b = cross(cord, a);
  float c = cos(roll), s = sin(roll);
  vec3 q = vec3(dot(n, cord), dot(n, a) * c + dot(n, b) * s, dot(n, b) * c - dot(n, a) * s);
  float cloud = noise(q * 1.9 + seed) * 0.65 + noise(q * 4.3 + seed) * 0.35;
  float vein = pow(1.0 - abs(2.0 * noise(q * 2.6 + seed * 1.7) - 1.0), 9.0);

  vec3 jade = mix(vec3(0.06, 0.42, 0.28), vec3(0.42, 0.86, 0.64), cloud) + vein * vec3(0.20, 0.24, 0.16);
  vec3 amber = mix(vec3(0.72, 0.30, 0.02), vec3(1.0, 0.72, 0.16), cloud) + vein * vec3(0.20, 0.16, 0.05);
  vec3 base = mix(jade, amber, lit);

  float light = max(dot(n, LIGHT) * 0.75 + 0.25, 0.0);
  // Light that goes into the stone and comes out of the far side.
  float through = pow(max(dot(n, normalize(vec3(0.38, -0.78, 0.42))), 0.0), 2.2);
  vec3 r = 2.0 * n.z * n - vec3(0.0, 0.0, 1.0);
  float rim = 0.05 + 0.75 * pow(1.0 - n.z, 4.0);
  vec3 sky = mix(vec3(0.02, 0.10, 0.06), vec3(0.72, 0.90, 0.80), smoothstep(-0.3, 0.9, r.y));

  vec3 colour = base * (0.16 + 0.88 * light) + base * through * mix(0.65, 0.85, lit);
  float hole = abs(q.x);
  colour *= 1.0 - 0.62 * smoothstep(0.62, 1.0, hole); // the next bead's shade
  colour += sky * rim * 0.6;
  colour += vec3(1.0, 0.97, 0.90) * lamp(r) * 0.8;
  return colour + lit * glow * vec3(0.55, 0.36, 0.08);
}

vec3 gold(vec3 n) {
  vec3 r = 2.0 * n.z * n - vec3(0.0, 0.0, 1.0);
  float shine = 0.20 + 0.75 * smoothstep(-0.25, 0.75, r.y) + 0.30 * smoothstep(-0.45, -0.85, r.y);
  shine -= 0.20 * smoothstep(0.35, 0.0, abs(r.y + 0.1));
  vec3 colour = mix(vec3(0.34, 0.15, 0.01), vec3(1.0, 0.77, 0.30), clamp(shine, 0.0, 1.0));
  return colour + vec3(1.0, 0.93, 0.74) * lamp(r) * 0.8 + glow * vec3(0.4, 0.28, 0.08);
}

void main() {
  vec3 colour = vec3(0.0);
  float alpha = 0.0;

  if (kind == 2) { // a soft shadow
    float fade = max(1.0 - dot(p, p), 0.0);
    alpha = 0.34 * fade * fade;
  } else if (kind == 3) { // silk threads
    float t = (1.0 - p.y) * 0.5;
    float x = p.x - bend * t * t;
    float wide = mix(0.16, 0.40, smoothstep(0.05, 0.9, t));
    float place = x / wide;
    float thread = (place * 0.5 + 0.5) * 17.0;
    float end = 0.93 + 0.07 * hash(vec3(floor(thread), seed, 1.0));
    float round = sqrt(max(1.0 - place * place, 0.0));
    float strand = 0.45 + 0.55 * sin(3.14159 * fract(thread));
    float shade = (0.35 + 0.65 * round) * strand * (0.9 - 0.25 * place);
    colour = mix(vec3(0.42, 0.20, 0.02), vec3(1.0, 0.74, 0.28), shade);
    float band = smoothstep(0.03, 0.0, abs(t - 0.13) - 0.03);
    colour = mix(colour, vec3(1.0, 0.86, 0.50) * (0.4 + 0.6 * round), band);
    alpha = smoothstep(1.0, 1.0 - 4.0 * pixel, abs(place)) * smoothstep(end, end - 0.03, t);
  } else if (kind == 4) { // the cord
    float twist = 0.65 + 0.35 * sin((p.x + p.y * 0.6) * 9.0);
    colour = vec3(0.92, 0.66, 0.24) * twist * (1.0 - 0.6 * p.y * p.y);
    alpha = smoothstep(1.0, 1.0 - 2.0 * pixel, abs(p.y));
  } else {
    float d = length(p);
    vec3 n = vec3(p, sqrt(max(1.0 - d * d, 0.0)));
    colour = kind == 1 ? gold(n) : stone(n);
    alpha = smoothstep(1.0, 1.0 - 1.6 * pixel, d);
  }

  colour = min(colour, 1.0) * (1.0 - 0.5 * far);
  gl_FragColor = vec4(colour * alpha, alpha);
}`;
