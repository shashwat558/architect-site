'use client'

/**
 * ink-streetscape — an ink-wash street of small buildings, drawn for an architecture
 * studio that designs cafes, homes and the spaces between. Layered rows, far to near,
 * brushed in left to right: gabled houses, flat-roofed modern boxes with cantilevered
 * roofs, mono-pitch sheds, low cafe pavilions with a striped awning, and the odd tree.
 * Ink thins toward every foot and mist drifts between the rows. A red sun (pale moon on
 * dark paper) blooms behind the far row, birds cross now and then, far rows lag on
 * scroll. Every seed draws a different street. Children render on top.
 *
 * Needs React 19 and Tailwind. Paper = nearest background, ink = text color, so it
 * follows light and dark themes. It only draws while something moves; with
 * prefers-reduced-motion it is one still frame. Adapted from ryanonline1234's ink-ridges (MIT).
 */

import * as React from 'react'

type RGB = [number, number, number]
const MAX_LAYERS = 5
const clamp01 = (t: number) => Math.min(1, Math.max(0, t))
const lumOf = (p: RGB) => 0.2126 * p[0] + 0.7152 * p[1] + 0.0722 * p[2]

export interface Layer { base: number; amp: number; freq: number; ink: number; depth: number }

/** Row i of n: the far row sits at the horizon (small, dense, pale); near rows are lower, larger, bolder, darker. */
export function layerAt(i: number, n: number, horizon: number): Layer {
  const depth = n <= 1 ? 1 : i / (n - 1)
  const h = Math.min(0.82, Math.max(0.3, horizon))
  return {
    base: n <= 1 ? h : h - (h - 0.16) * depth,
    amp: 0.035 + 0.05 * depth,
    freq: 8 - 4.6 * depth, // buildings per frame-height unit of width
    ink: 0.22 + 0.5 * depth,
    depth,
  }
}

export function paintAt(p: number, i: number, n: number): number {
  if (n <= 1) return clamp01(p)
  const stagger = Math.min(0.18, 0.6 / (n - 1))
  return clamp01((p - i * stagger) / (1 - stagger * (n - 1)))
}
export const inkScaleFor = (paper: RGB) => (lumOf(paper) < 0.35 ? 0.62 + (lumOf(paper) / 0.35) * 0.38 : 1)
export function sunBloom(p: number): number {
  const t = clamp01((p - 0.55) / 0.4)
  return 1 - (1 - t) ** 3
}
export const moonFor = (moon: boolean | 'auto', paper: RGB) => (moon !== 'auto' ? moon : lumOf(paper) < 0.35)
export const scrollDrop = (scrolled: number, height: number, strength: number) =>
  clamp01(scrolled / Math.max(1, height)) * Math.max(0, strength)

/* The shader's noise, ported so the flock can follow a roofline exactly. */
function hashU(x: number, y: number): number {
  let n = (Math.imul(x, 1664525) ^ (Math.imul(y, 22695477) + 12345)) >>> 0
  n = (n ^ (n >>> 15)) >>> 0
  n = Math.imul(n, 2246822519) >>> 0
  n = (n ^ (n >>> 13)) >>> 0
  n = Math.imul(n, 3266489917) >>> 0
  return (n ^ (n >>> 16)) >>> 0
}
export function hash2(x: number, y: number): number {
  return hashU(Math.floor(x) + 32768, Math.floor(y) + 32768) / 4294967295
}
const mix = (a: number, b: number, t: number) => a + (b - a) * t
export function vnoise(x: number, y: number): number {
  const ix = Math.floor(x), iy = Math.floor(y)
  const fx = x - ix, fy = y - iy
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy)
  return mix(mix(hash2(ix, iy), hash2(ix + 1, iy), ux), mix(hash2(ix, iy + 1), hash2(ix + 1, iy + 1), ux), uy)
}

export interface StreetOpts {
  n: number
  horizon: number
  seed: number
  aspect: number
  shift: [number, number]
  drop?: number
}

/** Roofline height (uv) of row i at aspect-corrected x. Mirrors the GLSL `roof`: one plot per cell, each a different building type. */
function roof(x: number, i: number, L: Layer, seed: number): number {
  const u = x * L.freq + seed * 1.37 + i * 7.31
  const c = Math.floor(u)
  const f = u - c
  const r = hash2(c, i * 3.7 + seed * 0.71)
  const r2 = hash2(c + 57, i * 5.3 + seed * 0.3)
  const district = vnoise(x * L.freq * 0.08 + seed + i * 2, i)
  const hb = L.base + L.amp * ((r - 0.5) * 1.2 + (district - 0.5) * 0.8)
  if (r2 >= 0.86) {
    // a tree: rounded canopy
    const k = (f - 0.5) * 2.2
    return L.base - L.amp * 0.2 + L.amp * 0.9 * Math.sqrt(Math.max(0, 1 - k * k))
  }
  if (f < 0.05 || f > 0.95) return L.base - L.amp * 0.9 // the gap between plots
  if (r2 < 0.28) return hb + (f > 0.55 && f < 0.9 ? L.amp * 0.25 : 0) // flat modern box, cantilevered roof slab
  if (r2 < 0.58) {
    // gabled house, sometimes with a chimney
    const g = hb + L.amp * 0.8 * (1 - Math.abs(2 * f - 1))
    return r > 0.6 && f > 0.7 && f < 0.76 ? Math.max(g, hb + L.amp * 0.7) : g
  }
  if (r2 < 0.72) return hb + L.amp * 0.7 * f // mono-pitch shed roof
  return hb - L.amp * 0.5 + (f > 0.1 && f < 0.14 ? L.amp * 0.5 : 0) // low cafe pavilion with a sign post
}

export function roofLineAt(i: number, uvx: number, o: StreetOpts): number {
  const L = layerAt(i, o.n, o.horizon)
  const k = 0.25 + L.depth
  return roof((uvx + o.shift[0] * k) * o.aspect, i, L, o.seed) - o.shift[1] * k - (o.drop ?? 0) * (1 - L.depth)
}

export interface Flight { start: number; duration: number; dir: 1 | -1; count: number; layer: number; seed: number }
export interface Bird { x: number; y: number; size: number; flap: number }

export function birdsAt(f: Flight, t: number, o: StreetOpts): { alpha: number; birds: Bird[] } {
  const u = clamp01(t / f.duration)
  const lead = f.dir > 0 ? -0.12 + 1.3 * u : 1.12 - 1.3 * u
  const alpha = clamp01(Math.min(u / 0.08, (1 - u) / 0.08, 1))
  const L = layerAt(f.layer, o.n, o.horizon)
  const cruise = L.base + L.amp * 1.8 // birds fly above the roofs
  const birds: Bird[] = []
  for (let k = 0; k < f.count; k++) {
    const rank = Math.ceil(k / 2)
    const side = k === 0 ? 0 : k % 2 ? 1 : -1
    const r = hash2(k * 3.1 + f.seed * 7.7, f.seed * 1.3 + k)
    const x = lead - f.dir * rank * (0.028 + 0.008 * r)
    const bob = 0.005 * Math.sin(t * 1.6 + k * 1.9)
    const y = cruise + 0.05 + side * rank * 0.018 + bob
    const glide = 0.5 + 0.5 * Math.sin(t * 0.8 + k * 2.3)
    birds.push({ x, y, size: 0.011 + 0.004 * r, flap: (0.15 + 0.4 * glide) * Math.sin(t * (8 + 2 * r) + k * 1.3) })
  }
  return { alpha, birds }
}

export const damp = (c: number, t: number, lambda: number, dt: number) => t + (c - t) * Math.exp(-lambda * dt)

function cubicBezier(x1: number, y1: number, x2: number, y2: number) {
  const b = (t: number, a: number, c: number) => 3 * (1 - t) * (1 - t) * t * a + 3 * (1 - t) * t * t * c + t * t * t
  return (x: number) => {
    if (x <= 0) return 0
    if (x >= 1) return 1
    let lo = 0, hi = 1, t = x
    for (let i = 0; i < 40; i++) {
      t = (lo + hi) / 2
      if (b(t, x1, x2) < x) lo = t
      else hi = t
    }
    return b(t, y1, y2)
  }
}
const brush = cubicBezier(0.7, 0, 0.2, 1)

export function colorToRgb(css: string): RGB | null {
  const s = css.trim()
  let m = s.match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)
  if (m) {
    const hex = m[1]!.length === 3 ? m[1]!.split('').map((c) => c + c).join('') : m[1]!
    return [0, 2, 4].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as RGB
  }
  if (/^transparent$/i.test(s)) return null
  m = s.match(/^rgba?\(\s*([\d.]+)\s*,?\s*([\d.]+)\s*,?\s*([\d.]+)\s*(?:[,/]\s*([\d.]+)(%?))?\s*\)/i)
  if (m) {
    if (m[4] !== undefined && Number(m[4]) === 0) return null
    return [+m[1]! / 255, +m[2]! / 255, +m[3]! / 255]
  }
  return null
}

function resolveCssColor(v: string): RGB | null {
  const direct = colorToRgb(v)
  if (direct) return direct
  if (/^transparent$/i.test(v.trim()) || /^rgba?\([^)]*[,/]\s*0\s*\)$/i.test(v.trim())) return null
  try {
    const cv = document.createElement('canvas')
    cv.width = cv.height = 1
    const ctx = cv.getContext('2d')
    if (!ctx) return null
    ctx.fillStyle = '#000'
    ctx.fillStyle = v
    ctx.fillRect(0, 0, 1, 1)
    const d = ctx.getImageData(0, 0, 1, 1).data
    return d[3] === 0 ? null : [d[0]! / 255, d[1]! / 255, d[2]! / 255]
  } catch {
    return null
  }
}

function resolveColor(el: Element, prop: 'color' | 'backgroundColor'): RGB {
  for (let n: Element | null = el; n; n = n.parentElement) {
    const rgb = resolveCssColor(getComputedStyle(n)[prop])
    if (rgb) return rgb
    if (prop === 'color') break
  }
  return prop === 'color' ? [0.1, 0.1, 0.1] : [1, 1, 1]
}

/* ----------------------------- shader ----------------------------------- */

const VERT = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() { vUv = aPos * 0.5 + 0.5; gl_Position = vec4(aPos, 0.0, 1.0); }`

const FRAG = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;
uniform vec2 uResolution;
uniform float uTime, uSeed, uMist, uDrift, uGrain, uPaintAll, uInkScale, uClouds, uGlow, uHorizonY;
uniform float uBirdAlpha, uBirdDir, uMoon, uSunGrow, uDrop;
uniform int uLayers, uBirdCount, uBirdLayer;
uniform vec4 uLayer[5];
uniform float uPaint[5];
uniform vec2 uShift;
uniform vec3 uPaper, uInk, uSunColor;
uniform vec4 uSun;
uniform vec4 uBird[8];

uint hashU(uvec2 p) {
  uint n = p.x * 1664525u ^ (p.y * 22695477u + 12345u);
  n ^= n >> 15u; n *= 2246822519u;
  n ^= n >> 13u; n *= 3266489917u;
  n ^= n >> 16u;
  return n;
}
float hash2(vec2 p) { return float(hashU(uvec2(ivec2(floor(p)) + 32768))) / 4294967295.0; }
float vnoise(vec2 p) {
  vec2 i = floor(p), f = fract(p), u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash2(i), hash2(i + vec2(1.0, 0.0)), u.x), mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), u.x), u.y);
}
float fbm3(vec2 p) {
  float v = 0.0, a = 0.5;
  mat2 m = mat2(0.8, 0.6, -0.6, 0.8);
  for (int i = 0; i < 3; i++) { v += a * vnoise(p); p = m * p * 2.03 + 11.7; a *= 0.5; }
  return v / 0.875 * 0.96875;
}

// Roofline of row fi at aspect-corrected x: one plot per cell, each a different building type.
float roof(float x, float fi, vec4 L) {
  float u = x * L.z + uSeed * 1.37 + fi * 7.31;
  float c = floor(u);
  float f = u - c;
  float r = hash2(vec2(c, fi * 3.7 + uSeed * 0.71));
  float r2 = hash2(vec2(c + 57.0, fi * 5.3 + uSeed * 0.3));
  float district = vnoise(vec2(x * L.z * 0.08 + uSeed + fi * 2.0, fi));
  float hb = L.x + L.y * ((r - 0.5) * 1.2 + (district - 0.5) * 0.8);
  if (r2 >= 0.86) {
    float k = (f - 0.5) * 2.2;
    return L.x - L.y * 0.2 + L.y * 0.9 * sqrt(max(0.0, 1.0 - k * k));
  }
  if (f < 0.05 || f > 0.95) return L.x - L.y * 0.9;
  if (r2 < 0.28) return hb + ((f > 0.55 && f < 0.9) ? L.y * 0.25 : 0.0);
  if (r2 < 0.58) {
    float g = hb + L.y * 0.8 * (1.0 - abs(2.0 * f - 1.0));
    return (r > 0.6 && f > 0.7 && f < 0.76) ? max(g, hb + L.y * 0.7) : g;
  }
  if (r2 < 0.72) return hb + L.y * 0.7 * f;
  return hb - L.y * 0.5 + ((f > 0.1 && f < 0.14) ? L.y * 0.5 : 0.0);
}

float birdInk(vec2 uv, float aspect) {
  float ink = 0.0;
  for (int b = 0; b < 8; b++) {
    if (b >= uBirdCount) break;
    vec4 B = uBird[b];
    vec2 q = (uv - B.xy) * vec2(aspect, 1.0) / B.z;
    if (abs(q.x) > 1.25 || abs(q.y) > 1.25) continue;
    q.x *= uBirdDir;
    float ax = abs(q.x);
    float wingY = B.w * ax - 0.28 * ax * ax + 0.06;
    float thick = 0.11 * (1.0 - ax) + 0.03;
    float wing = (1.0 - smoothstep(thick, thick + 0.05, abs(q.y - wingY))) * (1.0 - smoothstep(0.95, 1.05, ax));
    float body = 1.0 - smoothstep(0.08, 0.13, length(vec2(q.x * 0.8 - 0.05, q.y * 1.4)));
    ink = max(ink, max(wing, body));
  }
  return ink * uBirdAlpha;
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / uResolution.y;
  vec3 col = uPaper;
  col = mix(col, uInk, 0.05 * smoothstep(0.45, 1.0, uv.y) * uInkScale);
  vec2 sc = uSun.xy + uShift * 0.1 - vec2(0.0, uDrop * 2.2);
  float bloom = smoothstep(0.0, 0.2, uSunGrow);
  if (uSun.w > 0.5 && uGlow > 0.0) {
    float ds = length((uv - sc) * vec2(aspect, 1.0));
    float halo = exp(-pow(ds / (uSun.z * 3.2), 2.0));
    float haze = exp(-pow((uv.y + uDrop - uHorizonY) / 0.12, 2.0));
    col = mix(col, uSunColor, uGlow * (mix(0.22, 0.12, uMoon) * halo + mix(0.06, 0.02, uMoon) * haze) * bloom);
  }
  vec3 skyBack = col;
  if (uSun.w > 0.5) {
    vec2 dv = (uv - sc) * vec2(aspect, 1.0);
    float d = length(dv);
    float R = uSun.z * mix(0.15, 1.0, uSunGrow);
    if (d < R * 1.2) {
      vec2 dir = dv / max(d, 1e-5);
      float wob = (fbm3(dir * 1.6 + uSeed * 0.37) - 0.5) * mix(0.07, 0.025, uMoon) + (vnoise(dir * 11.0 + uSeed) - 0.5) * mix(0.03, 0.01, uMoon);
      float r = R * (1.0 + wob);
      float disc = 1.0 - smoothstep(r - R * 0.03, r + R * 0.02, d);
      vec2 lq = dv / R;
      float gran = fbm3(lq * 7.0 + uSeed * 1.3) - 0.5;
      float pool = smoothstep(0.6, 1.0, d / r);
      float wash = clamp(dot(lq, vec2(-0.6, 0.8)) * 0.5 + 0.5, 0.0, 1.0);
      float dens = 0.78 + 0.16 * pool - 0.12 * wash + 0.16 * gran;
      vec3 pig = uSunColor * (1.0 - 0.14 * pool * pool);
      if (uMoon > 0.5) {
        dens = 0.86 - 0.16 * smoothstep(0.45, 0.72, fbm3(lq * 1.9 + 3.0 + uSeed * 0.2)) + 0.06 * gran;
        pig = uSunColor;
      }
      col = mix(col, pig, clamp(disc * dens, 0.0, 1.0) * bloom);
    }
    if (uClouds > 0.0 && d < uSun.z * 3.2) {
      vec2 mq = dv / uSun.z;
      float streak = fbm3(vec2(mq.x * 0.55 + uTime * uDrift * 0.6 + uSeed * 0.7, mq.y * 2.6 + uSeed));
      float strip = exp(-pow((mq.y + 0.42) / 0.32, 2.0));
      float wisp = smoothstep(0.42, 0.72, streak) * strip * smoothstep(3.2, 1.4, length(mq)) * smoothstep(0.0, 0.5, uClouds);
      col = mix(col, uPaper, wisp * 0.8 * bloom);
    }
  }
  if (uClouds > 0.0) {
    vec2 cq = vec2(uv.x * aspect * 0.8 + uTime * uDrift * 0.15 + uSeed * 0.53, (uv.y + uDrop) * 11.0);
    float streak = smoothstep(0.5, 0.8, fbm3(cq));
    float inSky = smoothstep(uHorizonY - 0.02, uHorizonY + 0.2, uv.y + uDrop) * (1.0 - smoothstep(0.92, 1.0, uv.y));
    col = mix(col, uInk, uClouds * 0.26 * streak * inSky * uInkScale * smoothstep(0.0, 0.4, uPaintAll));
  }

  for (int i = 0; i < 5; i++) {
    if (i >= uLayers) break;
    vec4 L = uLayer[i];
    float fi = float(i);
    float depth = uLayers > 1 ? fi / float(uLayers - 1) : 1.0;
    vec2 p = uv + uShift * (0.25 + depth) + vec2(0.0, uDrop * (1.0 - depth));
    float x = p.x * aspect;
    float h = roof(x, fi, L);

    float bleed = 0.0012 + 0.002 * vnoise(vec2(x * 60.0, fi * 9.0));
    float below = smoothstep(h + bleed, h - bleed, p.y);
    if (below > 0.0) {
      if (i == 0) col = mix(col, skyBack, below);
      float fall = clamp((h - p.y) / (0.14 + 0.1 * depth), 0.0, 1.0);
      float tex = fbm3(vec2(x * 18.0, p.y * 22.0) + fi * 4.0 + uSeed);
      float dens = L.w * uInkScale * (1.0 - uMist * 0.95 * fall) * (0.84 + 0.32 * tex);
      float fog = smoothstep(0.42, 0.78, fbm3(vec2(x * 1.6 + uTime * uDrift * (0.4 + depth), p.y * 5.0 + fi * 2.0)));
      dens *= 1.0 - uMist * fog * fall * 0.9;

      // two windows per plot on the nearer rows, and a striped awning on cafe plots
      float cf = fract(x * L.z + uSeed * 1.37 + fi * 7.31);
      float cc = floor(x * L.z + uSeed * 1.37 + fi * 7.31);
      float cr2 = hash2(vec2(cc + 57.0, fi * 5.3 + uSeed * 0.3));
      float win = step(abs(fract(cf * 2.0) - 0.5), 0.17) * step(abs(fract(p.y * 40.0 + fi * 0.37) - 0.5), 0.22);
      dens *= 1.0 - 0.3 * win * smoothstep(0.2, 0.8, depth) * (1.0 - fall * 0.5);
      float cafe = step(0.72, cr2) * (1.0 - step(0.86, cr2)) * step(0.05, cf) * (1.0 - step(0.95, cf));
      float awn = cafe * step(0.012, h - p.y) * (1.0 - step(0.03 + 0.01 * depth, h - p.y)) * step(0.4, depth);
      float stripe = step(0.5, fract(cf * 9.0));
      dens *= 1.0 - awn * (1.0 - stripe) * 0.5;

      // the roofline: the brush presses hardest along the top edge
      float under = h - p.y;
      if (under < 0.03) {
        float crest = 1.0 - smoothstep(0.0, 0.0025 + 0.005 * depth, under);
        float press = smoothstep(0.2, 0.6, vnoise(vec2(x * 9.0 + fi * 13.0, fi * 2.0 + uSeed)));
        dens += crest * crest * press * 0.45 * L.w * uInkScale;
      }

      float edge = mix(-0.2, 1.2, uPaint[i]) + (fbm3(vec2(p.y * 14.0, fi * 3.0 + uSeed)) - 0.5) * 0.18;
      float painted = 1.0 - smoothstep(edge - 0.035, edge + 0.035, uv.x);
      col = mix(col, uInk, clamp(below * dens * painted, 0.0, 1.0));
      col = mix(col, uSunColor, awn * stripe * painted * 0.55 * (1.0 - uMoon));
    }
    if (i == uBirdLayer && uBirdCount > 0) col = mix(col, uInk, birdInk(uv, aspect) * 0.8 * uInkScale);
  }

  col += (hash2(uv * uResolution * 0.5) - 0.5) * uGrain * 0.1;
  fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}`

const UNIFORMS = ['uResolution', 'uTime', 'uSeed', 'uMist', 'uDrift', 'uGrain', 'uLayers', 'uLayer', 'uPaint', 'uPaintAll', 'uShift', 'uPaper', 'uInk', 'uSunColor', 'uSun', 'uInkScale', 'uClouds', 'uGlow', 'uHorizonY', 'uBirdCount', 'uBird', 'uBirdAlpha', 'uBirdDir', 'uBirdLayer', 'uMoon', 'uSunGrow', 'uDrop'] as const

interface Frame {
  time: number; seed: number; mist: number; drift: number; grain: number
  layers: Layer[]; paint: number[]; paintAll: number; shift: [number, number]
  paper: RGB; ink: RGB; sunColor: RGB; sun: [number, number, number, number]
  inkScale: number; clouds: number; glow: number; horizonY: number
  birds: Bird[]; birdAlpha: number; birdDir: number; birdLayer: number
  moon: boolean; sunGrow: number; drop: number
}

class StreetscapeGL {
  private canvas: HTMLCanvasElement
  private gl: WebGL2RenderingContext | null = null
  private program: WebGLProgram | null = null
  private loc = new Map<string, WebGLUniformLocation | null>()
  private lost = false
  private onRestore: () => void
  ok = false

  constructor(canvas: HTMLCanvasElement, onRestore: () => void) {
    this.canvas = canvas
    this.onRestore = onRestore
    canvas.addEventListener('webglcontextlost', this.handleLost)
    canvas.addEventListener('webglcontextrestored', this.handleRestored)
    this.ok = this.init()
  }
  private handleLost = (e: Event) => {
    e.preventDefault()
    this.lost = true
    this.ok = false
  }
  private handleRestored = () => {
    this.lost = false
    this.ok = this.init()
    if (this.ok) this.onRestore()
  }
  private init(): boolean {
    const gl = this.canvas.getContext('webgl2', { alpha: false, antialias: false, powerPreference: 'low-power' })
    if (!gl || gl.isContextLost()) return false
    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      if (gl.getShaderParameter(sh, gl.COMPILE_STATUS)) return sh
      console.error('[ink-streetscape] shader error', gl.getShaderInfoLog(sh))
      return null
    }
    const vs = compile(gl.VERTEX_SHADER, VERT)
    const fs = compile(gl.FRAGMENT_SHADER, FRAG)
    if (!vs || !fs) return false
    const program = gl.createProgram()!
    gl.attachShader(program, vs)
    gl.attachShader(program, fs)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error('[ink-streetscape] link error', gl.getProgramInfoLog(program))
      return false
    }
    gl.useProgram(program)
    gl.bindVertexArray(gl.createVertexArray())
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW)
    const aPos = gl.getAttribLocation(program, 'aPos')
    gl.enableVertexAttribArray(aPos)
    gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)
    this.loc.clear()
    for (const name of UNIFORMS) this.loc.set(name, gl.getUniformLocation(program, name))
    this.gl = gl
    this.program = program
    return true
  }
  resize(w: number, h: number) {
    if (this.canvas.width !== w || this.canvas.height !== h) {
      this.canvas.width = w
      this.canvas.height = h
    }
  }
  draw(f: Frame) {
    const gl = this.gl
    if (!gl || !this.program || !this.ok || this.lost) return
    const W = this.canvas.width, H = this.canvas.height
    gl.viewport(0, 0, W, H)
    const L = (n: string) => this.loc.get(n)!
    gl.uniform2f(L('uResolution'), W, H)
    gl.uniform1f(L('uTime'), f.time)
    gl.uniform1f(L('uSeed'), f.seed)
    gl.uniform1f(L('uMist'), f.mist)
    gl.uniform1f(L('uDrift'), f.drift)
    gl.uniform1f(L('uGrain'), f.grain)
    gl.uniform1i(L('uLayers'), f.layers.length)
    const layerData = new Float32Array(MAX_LAYERS * 4)
    const paintData = new Float32Array(MAX_LAYERS)
    f.layers.forEach((l, i) => {
      layerData.set([l.base, l.amp, l.freq, l.ink], i * 4)
      paintData[i] = f.paint[i] ?? 1
    })
    gl.uniform4fv(L('uLayer'), layerData)
    gl.uniform1fv(L('uPaint'), paintData)
    gl.uniform1f(L('uPaintAll'), f.paintAll)
    gl.uniform2f(L('uShift'), f.shift[0], f.shift[1])
    gl.uniform3f(L('uPaper'), ...f.paper)
    gl.uniform3f(L('uInk'), ...f.ink)
    gl.uniform3f(L('uSunColor'), ...f.sunColor)
    gl.uniform4f(L('uSun'), ...f.sun)
    gl.uniform1f(L('uInkScale'), f.inkScale)
    gl.uniform1f(L('uClouds'), f.clouds)
    gl.uniform1f(L('uGlow'), f.glow)
    gl.uniform1f(L('uHorizonY'), f.horizonY)
    const birdData = new Float32Array(8 * 4)
    f.birds.slice(0, 8).forEach((b, i) => birdData.set([b.x, b.y, b.size, b.flap], i * 4))
    gl.uniform1i(L('uBirdCount'), Math.min(8, f.birds.length))
    gl.uniform4fv(L('uBird'), birdData)
    gl.uniform1f(L('uBirdAlpha'), f.birdAlpha)
    gl.uniform1f(L('uBirdDir'), f.birdDir)
    gl.uniform1i(L('uBirdLayer'), f.birdLayer)
    gl.uniform1f(L('uMoon'), f.moon ? 1 : 0)
    gl.uniform1f(L('uSunGrow'), f.sunGrow)
    gl.uniform1f(L('uDrop'), f.drop)
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4)
  }
  dispose() {
    this.canvas.removeEventListener('webglcontextlost', this.handleLost)
    this.canvas.removeEventListener('webglcontextrestored', this.handleRestored)
    if (this.gl && this.program && !this.lost) this.gl.deleteProgram(this.program)
    this.gl = null
    this.program = null
  }
}

/* ----------------------------- component -------------------------------- */

const cn = (...xs: Array<string | false | null | undefined>) => xs.filter(Boolean).join(' ')
const REDUCED = '(prefers-reduced-motion: reduce)'

export interface InkStreetscapeProps {
  id?: string
  /** Number of rows of buildings, 1–5. */
  layers?: number
  /** Any number; each one draws a different street. */
  seed?: number
  /** Height of the farthest row, 0.3–0.82 of the frame. */
  horizon?: number
  /** Mist lifting from the foot of each row, 0–1. */
  mist?: number
  /** Mist drift speed; 0 keeps it still. */
  drift?: number
  /** Pointer parallax strength; 0 turns it off. */
  parallax?: number
  /** Brush-in time in ms; 0 shows the street already painted. */
  paintIn?: number
  sun?: boolean
  /** Sun center, x left→right and y bottom→top, 0–1. */
  sunPosition?: [number, number]
  /** Sun radius as a fraction of the frame height. */
  sunSize?: number
  sunColor?: string
  /** Pale moon instead of sun: always, never, or 'auto' (on dark paper). */
  moon?: boolean | 'auto'
  /** Scroll depth: far rows lag and the sun sets as the frame scrolls away. 0 turns it off. */
  scrollDepth?: number
  /** CSS color of the ink. Defaults to the text color. */
  inkColor?: string
  grain?: number
  clouds?: number
  glow?: number
  /** Birds per passing flock, 0–8. */
  birds?: number
  /** Average seconds between flocks. */
  birdsEvery?: number
  dprCap?: number
  /**
   * Upper bound on rendered pixels (width × height of the drawing buffer).
   * The ink wash is soft by nature, so on large screens the canvas renders at
   * a lower internal resolution and the browser upscales it — visually the
   * same, at a fraction of the fragment-shader cost.
   */
  maxPixels?: number
  /** Accessible description; without it the canvas is treated as decoration. */
  label?: string
  className?: string
  children?: React.ReactNode
}

export default function InkStreetscape({
  layers = 4, seed = 7, horizon = 0.58, mist = 0.55, drift = 0.05, parallax = 0.03, paintIn = 2400,
  sun = true, sunPosition = [0.78, 0.76], sunSize = 0.07, sunColor = '#b5402a', moon = 'auto',
  scrollDepth = 0.35, inkColor, grain = 0.3, clouds = 0.3, glow = 0.45, birds = 4, birdsEvery = 16,
  dprCap = 1.5, maxPixels = 1_100_000, label, className, children, id,
}: InkStreetscapeProps) {
  const rootRef = React.useRef<HTMLDivElement>(null)
  const canvasRef = React.useRef<HTMLCanvasElement>(null)
  const [glOk, setGlOk] = React.useState(true)
  const opts = React.useRef({ layers, horizon, mist, drift, parallax, paintIn, sun, sunPosition, sunSize, sunColor, moon, scrollDepth, inkColor, grain, seed, clouds, glow, birds, birdsEvery })
  opts.current = { layers, horizon, mist, drift, parallax, paintIn, sun, sunPosition, sunSize, sunColor, moon, scrollDepth, inkColor, grain, seed, clouds, glow, birds, birdsEvery }
  const ctl = React.useRef({ kick: () => {}, repaint: () => {}, retheme: () => {} })

  React.useEffect(() => {
    const root = rootRef.current
    const canvas = canvasRef.current
    if (!root || !canvas) return
    const reducedMq = window.matchMedia(REDUCED)
    let raf = 0, last = 0, time = 0, lastDraw = 0, lastDrop = -1
    let visible = true
    let paintStart = performance.now()
    const ptr = { x: 0, y: 0, tx: 0, ty: 0 }
    let flight: Flight | null = null
    let nextFlightAt = Infinity
    let flightTimer: ReturnType<typeof setTimeout> | undefined
    const scheduleFlight = (from: number, first: boolean) => {
      const o = opts.current
      if (o.birds <= 0 || reducedMq.matches) {
        nextFlightAt = Infinity
        return
      }
      const every = Math.max(1, o.birdsEvery) * 1000
      nextFlightAt = from + (first ? Math.min(every, Math.max(0, o.paintIn) + 1500) : every * (0.6 + 0.8 * Math.random()))
    }
    scheduleFlight(paintStart, true)
    let paper: RGB = [1, 1, 1]
    let inkRgb: RGB = [0.1, 0.1, 0.1]
    let sunRgb: RGB = [0.1, 0.1, 0.1]
    let night = false

    const theme = () => {
      const o = opts.current
      paper = resolveColor(root, 'backgroundColor')
      inkRgb = (o.inkColor && resolveCssColor(o.inkColor)) || resolveColor(root, 'color')
      night = moonFor(o.moon, paper)
      sunRgb = (!night && o.sunColor && resolveCssColor(o.sunColor)) || inkRgb
    }
    const kick = () => {
      if (!raf) raf = requestAnimationFrame(frame)
    }
    const gl = new StreetscapeGL(canvas, kick)
    if (!gl.ok) {
      setGlOk(false)
      return () => gl.dispose()
    }
    theme()

    function frame(now: number) {
      raf = 0
      const o = opts.current
      const reduced = reducedMq.matches
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0
      last = now
      const p = reduced || o.paintIn <= 0 ? 1 : clamp01((now - paintStart) / o.paintIn)
      if (reduced) {
        ptr.x = ptr.y = ptr.tx = ptr.ty = 0
      } else {
        time += dt
        ptr.x = damp(ptr.x, ptr.tx, 6, dt)
        ptr.y = damp(ptr.y, ptr.ty, 6, dt)
      }
      const n = Math.max(1, Math.min(MAX_LAYERS, Math.round(o.layers)))
      const rows = Array.from({ length: n }, (_, i) => layerAt(i, n, o.horizon))
      const aspect = canvas!.width / Math.max(1, canvas!.height)
      const drop = reduced || o.scrollDepth <= 0 ? 0 : scrollDrop(-root!.getBoundingClientRect().top, root!.clientHeight, o.scrollDepth)
      const so: StreetOpts = { n, horizon: o.horizon, seed: o.seed, aspect, shift: [ptr.x, ptr.y], drop }
      if (!flight && !reduced && visible && p >= 1 && o.birds > 0 && now >= nextFlightAt) {
        flight = { start: now, duration: 9 + Math.random() * 3, dir: Math.random() < 0.5 ? 1 : -1, count: Math.min(8, Math.round(o.birds)), layer: n >= 3 ? 1 : 0, seed: Math.floor(Math.random() * 1000) }
      }
      let flock: { alpha: number; birds: Bird[] } = { alpha: 0, birds: [] }
      if (flight) {
        const t = (now - flight.start) / 1000
        if (t >= flight.duration || reduced || o.birds <= 0) {
          flight = null
          scheduleFlight(now, false)
        } else {
          flock = birdsAt(flight, t, so)
        }
      }
      const settling = Math.abs(ptr.x - ptr.tx) > 1e-4 || Math.abs(ptr.y - ptr.ty) > 1e-4
      // Scroll-driven change (rows lagging, sun setting) must land on the same
      // frame the page moves, or the sky visibly stutters against the content.
      const scrolling = Math.abs(drop - lastDrop) > 1e-4
      lastDrop = drop
      // Ambient-only motion (mist drift) doesn't need 60fps: draw at ~30fps.
      // `time` accumulates real dt, so animation speed is unchanged — this
      // only halves the GPU cost of the permanent drift loop.
      const urgent = p < 1 || settling || scrolling || !!flight
      if (urgent || now - lastDraw >= 33) {
        gl.draw({
          time, seed: o.seed, mist: clamp01(o.mist), drift: reduced ? 0 : Math.max(0, o.drift), grain: o.grain,
          layers: rows, paint: rows.map((_, i) => brush(paintAt(p, i, n))), paintAll: p, shift: [ptr.x, ptr.y],
          paper, ink: inkRgb, sunColor: sunRgb, sun: [o.sunPosition[0], o.sunPosition[1], o.sunSize, o.sun ? 1 : 0],
          inkScale: inkScaleFor(paper), clouds: clamp01(o.clouds), glow: clamp01(o.glow),
          horizonY: layerAt(0, n, o.horizon).base, birds: flock.birds, birdAlpha: flock.alpha,
          birdDir: flight?.dir ?? 1, birdLayer: flight ? flight.layer : -1, moon: night, sunGrow: sunBloom(p), drop,
        })
        lastDraw = now
      }
      const moving = p < 1 || o.drift > 0 || settling || !!flight
      clearTimeout(flightTimer)
      if (!reduced && visible && !document.hidden && moving) raf = requestAnimationFrame(frame)
      else {
        last = 0
        if (!reduced && visible && !document.hidden && Number.isFinite(nextFlightAt)) {
          flightTimer = setTimeout(kick, Math.max(0, nextFlightAt - performance.now()) + 16)
        }
      }
    }

    const resize = new ResizeObserver(([entry]) => {
      const r = entry?.contentRect
      if (!r) return
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap)
      const area = Math.max(1, r.width * r.height)
      const scale = Math.min(dpr, Math.sqrt(maxPixels / area))
      gl.resize(Math.max(1, Math.round(r.width * scale)), Math.max(1, Math.round(r.height * scale)))
      kick()
    })
    resize.observe(root)
    const io = new IntersectionObserver(([entry]) => {
      visible = !!entry?.isIntersecting
      if (visible) kick()
    })
    io.observe(root)

    const onPointer = (e: PointerEvent) => {
      const o = opts.current
      if (reducedMq.matches || o.parallax <= 0 || e.pointerType === 'touch') return
      const r = root.getBoundingClientRect()
      ptr.tx = ((e.clientX - r.left) / r.width - 0.5) * o.parallax
      ptr.ty = -((e.clientY - r.top) / r.height - 0.5) * o.parallax
      kick()
    }
    const onLeave = () => {
      ptr.tx = 0
      ptr.ty = 0
      kick()
    }
    root.addEventListener('pointermove', onPointer)
    root.addEventListener('pointerleave', onLeave)
    const onScroll = () => {
      if (visible && opts.current.scrollDepth > 0 && !reducedMq.matches) kick()
    }
    window.addEventListener('scroll', onScroll, { passive: true })
    const onVisibility = () => kick()
    document.addEventListener('visibilitychange', onVisibility)
    reducedMq.addEventListener('change', onVisibility)
    const onTheme = () => {
      theme()
      kick()
    }
    // No MutationObserver on <html>: Lenis toggles classes there on every
    // scroll and the cursor toggles one on mount, and each flip used to force
    // a getComputedStyle walk + redraw mid-scroll. The site is light-only;
    // the media query below still covers OS scheme changes.
    const scheme = window.matchMedia('(prefers-color-scheme: dark)')
    scheme.addEventListener('change', onTheme)

    ctl.current = {
      kick,
      repaint: () => {
        paintStart = performance.now()
        flight = null
        scheduleFlight(paintStart, true)
        kick()
      },
      retheme: onTheme,
    }
    kick()

    return () => {
      if (raf) cancelAnimationFrame(raf)
      raf = 0
      clearTimeout(flightTimer)
      ctl.current = { kick: () => {}, repaint: () => {}, retheme: () => {} }
      resize.disconnect()
      io.disconnect()
      root.removeEventListener('pointermove', onPointer)
      root.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('visibilitychange', onVisibility)
      reducedMq.removeEventListener('change', onVisibility)
      scheme.removeEventListener('change', onTheme)
      gl.dispose()
    }
  }, [dprCap, maxPixels])

  const firstSeed = React.useRef(true)
  React.useEffect(() => {
    if (firstSeed.current) {
      firstSeed.current = false
      return
    }
    ctl.current.repaint()
  }, [seed])
  React.useEffect(() => {
    ctl.current.kick()
  }, [layers, horizon, mist, drift, parallax, sun, sunPosition, sunSize, grain, clouds, glow, birds, birdsEvery, scrollDepth])
  React.useEffect(() => {
    ctl.current.retheme()
  }, [inkColor, sunColor, moon])

  return (
    <div ref={rootRef} id={id} data-ink-streetscape="" className={cn('relative isolate overflow-hidden', className)}>
      <canvas
        ref={canvasRef}
        role={label ? 'img' : undefined}
        aria-label={label}
        aria-hidden={label ? undefined : true}
        className={cn('absolute inset-0 block h-full w-full', !glOk && 'hidden')}
      />
      {!glOk ? (
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ background: 'linear-gradient(to bottom, transparent 45%, color-mix(in oklab, currentColor 16%, transparent))' }}
        />
      ) : null}
      {children ? <div className="relative z-10 h-full">{children}</div> : null}
    </div>
  )
}
