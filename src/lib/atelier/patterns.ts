import type { PatternId } from "./types";

export const PATTERNS: { id: PatternId; label: string }[] = [
  { id: "solid", label: "Solid" },
  { id: "dots", label: "Polka dots" },
  { id: "stripes", label: "Stripes" },
  { id: "gingham", label: "Gingham" },
  { id: "plaid", label: "Plaid" },
  { id: "floralSmall", label: "Ditsy floral" },
  { id: "floralLarge", label: "Bloom floral" },
  { id: "geometric", label: "Geometric" },
  { id: "abstract", label: "Abstract" },
];

function flower(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string, center: string) {
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    ctx.beginPath();
    ctx.ellipse(x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.55, r * 0.35, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = center;
  ctx.beginPath(); ctx.arc(x, y, r * 0.28, 0, Math.PI * 2); ctx.fill();
}

/** Draws a seamless tile (wraps every element at edges). */
export function drawPattern(ctx: CanvasRenderingContext2D, size: number, id: PatternId, bg: string, fg: string) {
  const s = size;
  ctx.fillStyle = bg; ctx.fillRect(0, 0, s, s);
  const wrap = (fn: (ox: number, oy: number) => void) => {
    for (const ox of [-s, 0, s]) for (const oy of [-s, 0, s]) fn(ox, oy);
  };
  ctx.fillStyle = fg; ctx.strokeStyle = fg;
  switch (id) {
    case "solid": break;
    case "dots": {
      const n = 4, step = s / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const x = i * step + (j % 2 ? step / 2 : 0) + step / 4, y = j * step + step / 2;
        wrap((ox, oy) => { ctx.beginPath(); ctx.arc(x + ox, y + oy, step * 0.16, 0, 7); ctx.fill(); });
      }
      break;
    }
    case "stripes": {
      const n = 8; for (let i = 0; i < n; i += 2) ctx.fillRect((i * s) / n, 0, s / n, s);
      break;
    }
    case "gingham": {
      ctx.globalAlpha = 0.55; const n = 8;
      for (let i = 0; i < n; i += 2) { ctx.fillRect((i * s) / n, 0, s / n, s); ctx.fillRect(0, (i * s) / n, s, s / n); }
      ctx.globalAlpha = 1; break;
    }
    case "plaid": {
      ctx.globalAlpha = 0.45; ctx.fillRect(s * 0.1, 0, s * 0.22, s); ctx.fillRect(0, s * 0.1, s, s * 0.22);
      ctx.globalAlpha = 0.8; ctx.lineWidth = s * 0.012;
      for (const p of [0.55, 0.62, 0.85]) { ctx.beginPath(); ctx.moveTo(p * s, 0); ctx.lineTo(p * s, s); ctx.moveTo(0, p * s); ctx.lineTo(s, p * s); ctx.stroke(); }
      ctx.globalAlpha = 1; break;
    }
    case "floralSmall": {
      const pts = [[0.15, 0.2], [0.55, 0.12], [0.85, 0.45], [0.35, 0.55], [0.7, 0.8], [0.1, 0.85], [0.5, 0.92]];
      pts.forEach(([x, y], i) => wrap((ox, oy) => flower(ctx, x * s + ox, y * s + oy, s * (i % 2 ? 0.045 : 0.06), fg, bg)));
      ctx.globalAlpha = 0.6;
      [[0.3, 0.3], [0.75, 0.2], [0.6, 0.6], [0.2, 0.65], [0.9, 0.9]].forEach(([x, y]) =>
        wrap((ox, oy) => { ctx.beginPath(); ctx.ellipse(x * s + ox, y * s + oy, s * 0.03, s * 0.012, 0.8, 0, 7); ctx.fill(); }));
      ctx.globalAlpha = 1; break;
    }
    case "floralLarge": {
      [[0.25, 0.3, 0.16], [0.75, 0.7, 0.18], [0.8, 0.15, 0.08], [0.2, 0.82, 0.09]].forEach(([x, y, r]) =>
        wrap((ox, oy) => {
          flower(ctx, x * s + ox, y * s + oy, s * r, fg, bg);
          ctx.globalAlpha = 0.5; flower(ctx, x * s + ox, y * s + oy, s * r * 0.5, bg, fg); ctx.globalAlpha = 1;
        }));
      break;
    }
    case "geometric": {
      const n = 4, st = s / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        ctx.beginPath();
        const x = i * st, y = j * st;
        if ((i + j) % 2) { ctx.moveTo(x, y + st); ctx.lineTo(x + st / 2, y); ctx.lineTo(x + st, y + st); }
        else { ctx.moveTo(x + st / 2, y + st * 0.15); ctx.lineTo(x + st * 0.85, y + st / 2); ctx.lineTo(x + st / 2, y + st * 0.85); ctx.lineTo(x + st * 0.15, y + st / 2); }
        ctx.closePath(); ctx.fill();
      }
      break;
    }
    case "abstract": {
      ctx.lineWidth = s * 0.025; ctx.lineCap = "round";
      [[0.1, 0.2, 0.5, 0.1], [0.6, 0.4, 0.9, 0.6], [0.2, 0.7, 0.45, 0.95]].forEach(([a, b, c, d]) =>
        wrap((ox, oy) => { ctx.beginPath(); ctx.moveTo(a * s + ox, b * s + oy); ctx.quadraticCurveTo(((a + c) / 2) * s + ox, (b - 0.15) * s + oy, c * s + ox, d * s + oy); ctx.stroke(); }));
      ctx.globalAlpha = 0.5;
      [[0.75, 0.15, 0.06], [0.3, 0.45, 0.05], [0.8, 0.88, 0.07]].forEach(([x, y, r]) =>
        wrap((ox, oy) => { ctx.beginPath(); ctx.arc(x * s + ox, y * s + oy, r * s, 0, 7); ctx.fill(); }));
      ctx.globalAlpha = 1; break;
    }
  }
}

/** Adds a subtle woven weave on top for textile realism. */
export function drawWeave(ctx: CanvasRenderingContext2D, s: number, strength = 0.06) {
  ctx.globalAlpha = strength;
  for (let y = 0; y < s; y += 2) { ctx.fillStyle = y % 4 ? "#000" : "#fff"; ctx.fillRect(0, y, s, 1); }
  for (let x = 0; x < s; x += 3) { ctx.fillStyle = "#000"; ctx.globalAlpha = strength * 0.5; ctx.fillRect(x, 0, 1, s); }
  ctx.globalAlpha = 1;
}

export function patternDataUrl(id: PatternId, bg: string, fg: string, size = 96) {
  const c = document.createElement("canvas"); c.width = c.height = size;
  drawPattern(c.getContext("2d")!, size, id, bg, fg);
  return c.toDataURL();
}
