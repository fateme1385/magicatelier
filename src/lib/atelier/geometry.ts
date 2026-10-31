/**
 * Parametric dress-form + garment geometry.
 * The torso is a measured, smoothly interpolated superellipse surface
 * (with bust, shoulder-blade and seat shaping) — not a primitive lathe.
 * Units: metres. Torso local y: 0 = lower hip cut, 0.8 = neck top.
 */
import * as THREE from "three";
import type { DressShape } from "./types";

// [y, rx (half width), rz (half depth), superellipse exponent]
const KEYS: [number, number, number, number][] = [
  [0.0, 0.163, 0.123, 2.2],
  [0.08, 0.176, 0.133, 2.2],
  [0.16, 0.165, 0.122, 2.1],
  [0.27, 0.127, 0.097, 2.0],
  [0.36, 0.134, 0.103, 2.0],
  [0.46, 0.15, 0.108, 2.1],
  [0.56, 0.158, 0.104, 2.35],
  [0.625, 0.168, 0.094, 2.9],
  [0.665, 0.163, 0.08, 3.3],
  [0.695, 0.122, 0.066, 2.6],
  [0.715, 0.072, 0.055, 2.1],
  [0.732, 0.052, 0.048, 2],
  [0.8, 0.047, 0.044, 2],
];
export const WAIST_Y = 0.27;
export const NECK_TOP = 0.8;

function catmull(p0: number, p1: number, p2: number, p3: number, t: number) {
  const t2 = t * t, t3 = t2 * t;
  return 0.5 * (2 * p1 + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
}
function profile(y: number) {
  const yc = Math.min(Math.max(y, KEYS[0][0]), KEYS[KEYS.length - 1][0]);
  let i = 0;
  while (i < KEYS.length - 2 && KEYS[i + 1][0] < yc) i++;
  const a = KEYS[Math.max(i - 1, 0)], b = KEYS[i], c = KEYS[i + 1], d = KEYS[Math.min(i + 2, KEYS.length - 1)];
  const t = (yc - b[0]) / (c[0] - b[0] || 1);
  return { rx: catmull(a[1], b[1], c[1], d[1], t), rz: catmull(a[2], b[2], c[2], d[2], t), n: catmull(a[3], b[3], c[3], d[3], t) };
}
const g = (x: number, m: number, s: number) => Math.exp(-((x - m) ** 2) / (2 * s * s));
const spow = (v: number, e: number) => Math.sign(v) * Math.abs(v) ** e;

/** Point on torso surface; theta 0 = front (+z). offset pushes outward. */
export function torsoPoint(y: number, theta: number, offset = 0, out = new THREE.Vector3()) {
  const { rx, rz, n } = profile(y);
  const s = Math.sin(theta), c = Math.cos(theta);
  let x = rx * spow(s, 2 / n);
  let z = rz * spow(c, 2 / n);
  if (c > 0) {
    const lobe = g(Math.abs(x), 0.078, 0.036);
    z += 0.03 * g(y, 0.485, 0.05) * lobe * c; // bust
    z += 0.006 * g(y, 0.14, 0.05) * c; // abdomen
  } else {
    z += 0.022 * g(y, 0.07, 0.055) * c; // seat
    z += 0.008 * g(y, 0.57, 0.06) * g(Math.abs(x), 0.07, 0.04) * c; // shoulder blades
  }
  if (offset) {
    const len = Math.hypot(x, z) || 1;
    x += (x / len) * offset; z += (z / len) * offset;
  }
  return out.set(x, y, z);
}

type Fn = (u: number, v: number, out: THREE.Vector3) => void;
/** Grid surface. u wraps around (0..1 → 0..2π), v runs along length. */
export function surface(fn: Fn, uSeg: number, vSeg: number, uvU = 1, uvV?: (v: number, p: THREE.Vector3) => number) {
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const p = new THREE.Vector3();
  for (let j = 0; j <= vSeg; j++) for (let i = 0; i <= uSeg; i++) {
    const u = i / uSeg, v = j / vSeg;
    fn(u, v, p);
    pos.push(p.x, p.y, p.z);
    uv.push(u * uvU, uvV ? uvV(v, p) : p.y);
  }
  for (let j = 0; j < vSeg; j++) for (let i = 0; i < uSeg; i++) {
    const a = j * (uSeg + 1) + i, b = a + 1, c = a + uSeg + 1, d = c + 1;
    idx.push(a, c, b, b, c, d);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}
// theta from u, seam at back
const th = (u: number) => Math.PI + u * Math.PI * 2;

export function torsoGeometry() {
  return surface((u, v, o) => torsoPoint(v * 0.74, th(u), 0, o), 160, 140, 1);
}

/** Torso-following guide line (seams on the form). */
export function torsoLine(fn: (t: number) => [number, number], off = 0.0015, n = 80) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= n; i++) { const [y, t] = fn(i / n); pts.push(torsoPoint(y, t, off)); }
  return new THREE.CatmullRomCurve3(pts);
}

export function necklineTop(neck: DressShape["neckline"], theta: number) {
  const front = Math.max(0, Math.cos(theta));
  const side = Math.abs(Math.sin(theta));
  const back = Math.max(0, -Math.cos(theta));
  const base = 0.705 - 0.012 * back;
  switch (neck) {
    case "round": return base - 0.075 * front ** 6;
    case "boat": return 0.712 - 0.012 * front ** 2 - 0.01 * back;
    case "vneck": return base - 0.2 * Math.max(0, 1 - Math.abs(Math.atan2(Math.sin(theta), Math.cos(theta))) / 0.55) ** 1.4;
    case "square": {
      const w = 1 / (1 + Math.exp(-(side - 0.42) * 40)); // sharp-ish corner
      return 0.575 + (base - 0.575) * (front > 0 ? w : 1);
    }
  }
}

export function bodiceGeometry(shape: DressShape) {
  return surface((u, v, o) => {
    const t = th(u), top = necklineTop(shape.neckline, t);
    const y = WAIST_Y - 0.005 + v * (top - WAIST_Y + 0.005);
    torsoPoint(y, t, 0.006 + 0.002 * v, o);
  }, 160, 70, 1.1);
}
export function necklineCurve(shape: DressShape) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < 160; i++) { const t = th(i / 160); pts.push(torsoPoint(necklineTop(shape.neckline, t), t, 0.0085)); }
  return new THREE.CatmullRomCurve3(pts, true);
}

export function skirtParams(shape: DressShape) {
  const L = 0.3 + shape.skirtLength * 0.72;
  const flare = shape.silhouette === "full" ? 0.5 : shape.silhouette === "aline" ? 0.24 : 0.015;
  const folds = shape.silhouette === "full" ? 22 : shape.silhouette === "aline" ? 14 : 6;
  return { L, flare, folds };
}
export function skirtPoint(shape: DressShape, u: number, v: number, extra = 0, o = new THREE.Vector3()) {
  const { L, flare, folds } = skirtParams(shape);
  const t = th(u);
  const y = WAIST_Y - v * L;
  torsoPoint(Math.max(y, 0.0), t, 0.012 + extra, o);
  const len = Math.hypot(o.x, o.z) || 1;
  const drop = Math.max(0, (WAIST_Y - y) - 0.06) / L; // flare starts below high hip
  let r = flare * L * drop ** (shape.silhouette === "full" ? 0.85 : 1.15);
  if (shape.silhouette === "pencil") r -= 0.025 * Math.max(0, v - 0.45);
  const amp = (0.003 + flare * 0.05) * drop ** 1.3;
  r += amp * (Math.sin(folds * t) * 0.8 + Math.sin(folds * 2.3 * t + 1.3) * 0.2);
  o.x += (o.x / len) * r; o.z += (o.z / len) * r * 0.92;
  o.y = y + 0.006 * drop * Math.cos(folds * t); // slight wavy hem
  return o;
}
export function skirtGeometry(shape: DressShape) {
  return surface((u, v, o) => skirtPoint(shape, u, v, 0, o), 200, 90, 1.3);
}
export function hemCurve(shape: DressShape, extra = 0.002) {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i < 200; i++) pts.push(skirtPoint(shape, i / 200, 1, extra));
  return new THREE.CatmullRomCurve3(pts, true);
}
export function pocketGeometry(shape: DressShape, side: 1 | -1) {
  // patch on skirt hip area, u around ±0.25 (sides of body, slightly front)
  const c = 0.5 + side * 0.17;
  return surface((u, v, o) => skirtPoint(shape, c - 0.035 + u * 0.07, 0.12 + v * 0.16, 0.004, o), 16, 12, 0.3);
}

export function bandGeometry(y0: number, y1: number, off: number) {
  return surface((u, v, o) => torsoPoint(y0 + v * (y1 - y0), th(u), off, o), 160, 6, 1.1);
}

/** Variable-radius tube along a curve (sleeves). */
export function variableTube(curve: THREE.Curve<THREE.Vector3>, radius: (t: number) => number, seg = 48, radial = 32, flatten = 0.82) {
  const frames = curve.computeFrenetFrames(seg, false);
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, P = curve.getPointAt(t), N = frames.normals[i], B = frames.binormals[i], r = radius(t);
    for (let j = 0; j <= radial; j++) {
      const a = (j / radial) * Math.PI * 2;
      const wob = 1 + 0.04 * Math.sin(a * 5 + t * 3) * t;
      const cx = Math.cos(a) * r * wob, cy = Math.sin(a) * r * flatten * wob;
      pos.push(P.x + N.x * cx + B.x * cy, P.y + N.y * cx + B.y * cy, P.z + N.z * cx + B.z * cy);
      uv.push(j / radial * 0.4, t * 0.4);
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < radial; j++) {
    const a = i * (radial + 1) + j, b = a + radial + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geo.setIndex(idx); geo.computeVertexNormals();
  return geo;
}

export function sleeveGeometry(shape: DressShape, side: 1 | -1) {
  if (shape.sleeveStyle === "none") return null;
  const len = shape.sleeveStyle === "cap" ? 0.07 : shape.sleeveLength === "short" ? 0.13 : shape.sleeveLength === "elbow" ? 0.27 : 0.5;
  const sx = side * 0.152;
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(sx * 0.93, 0.668, -0.004),
    new THREE.Vector3(sx + side * 0.03, 0.645, 0),
    new THREE.Vector3(sx + side * 0.06, 0.645 - len * 0.5, 0.008),
    new THREE.Vector3(sx + side * 0.075, 0.645 - len, 0.02),
  ]);
  const st = shape.sleeveStyle;
  const radius = (t: number) => {
    if (st === "cap") return 0.058 + 0.02 * t;
    if (st === "puff") { const puffEnd = shape.sleeveLength === "short" ? 1 : 0.35; return t < puffEnd ? 0.055 + 0.03 * Math.sin((t / puffEnd) * Math.PI) : 0.04 - 0.008 * (t - puffEnd); }
    return 0.056 - 0.022 * Math.sqrt(t);
  };
  return variableTube(curve, radius, 48, 36);
}
