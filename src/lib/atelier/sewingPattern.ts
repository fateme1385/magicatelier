/**
 * Illustrative Pattern Draft — a simplified PARAMETRIC generator.
 * It is not derived from the 3D mesh and is not a production sewing pattern.
 * Assumes standard size measurements (cm) listed in MEASURE.
 */
import type { DesignState } from "./types";

export const MEASURE = { bust: 88, waist: 70, hip: 96, backWaist: 40, shoulder: 12, armhole: 42, waistToKnee: 58, waistToFloor: 104 };
const SA = 1.5; // seam allowance cm

type Piece = { name: string; cut: string; w: number; h: number; path: string; notes?: string };

function bodice(front: boolean, d: DesignState): Piece {
  const q = (front ? MEASURE.bust / 4 + 1.5 : MEASURE.bust / 4 - 0.5) + 1; // ease
  const wq = MEASURE.waist / 4 + 1;
  const h = MEASURE.backWaist + (front ? 2 : 0);
  const neckDepth = !front ? 2 : d.shape.neckline === "vneck" ? 18 : d.shape.neckline === "square" ? 12 : d.shape.neckline === "boat" ? 3 : 8;
  const neckW = d.shape.neckline === "boat" ? 11 : 7.5;
  const shoulderEnd = neckW + MEASURE.shoulder;
  const arm = 17;
  const neck = d.shape.neckline === "vneck" && front
    ? `L 0 ${neckDepth}`
    : d.shape.neckline === "square" && front ? `L ${neckW} ${neckDepth} L 0 ${neckDepth}`
    : `Q ${neckW} ${neckDepth} 0 ${neckDepth}`;
  const path = `M 0 ${h} L ${wq} ${h} L ${q} ${arm + 4} Q ${shoulderEnd - 2} ${arm - 2} ${shoulderEnd} 4 L ${neckW} 0 ${neck} Z`;
  return { name: front ? "Bodice Front" : "Bodice Back", cut: "Cut 1 on fold", w: q, h, path, notes: "Centre edge on fold" };
}
function skirt(front: boolean, d: DesignState): Piece {
  const len = 18 + d.shape.skirtLength * (MEASURE.waistToFloor - 18);
  const top = MEASURE.waist / 4 + 1;
  const flare = d.shape.silhouette === "full" ? len * 0.9 : d.shape.silhouette === "aline" ? len * 0.35 : 2;
  const hem = Math.max(MEASURE.hip / 4 + 1.5, top + flare);
  const path = `M 0 0 Q ${top / 2} 1 ${top} 0 L ${MEASURE.hip / 4 + 1.5} 20 L ${hem} ${len} Q ${hem / 2} ${len + 2} 0 ${len + 1} Z`;
  return { name: front ? "Skirt Front" : "Skirt Back", cut: "Cut 1 on fold", w: hem, h: len + 2, path };
}
function sleeve(d: DesignState): Piece | null {
  if (d.shape.sleeveStyle === "none") return null;
  const len = d.shape.sleeveStyle === "cap" ? 8 : d.shape.sleeveLength === "short" ? 18 : d.shape.sleeveLength === "elbow" ? 34 : 60;
  const w = MEASURE.armhole / 2 + (d.shape.sleeveStyle === "puff" ? 8 : 2);
  const cuff = d.shape.sleeveStyle === "fitted" || d.shape.sleeveLength === "long" ? w * 0.62 : w * 0.85;
  const cap = 13;
  const path = `M 0 ${cap} C ${w * 0.25} ${cap} ${w * 0.3} 0 ${w} 0 C ${w * 1.7} 0 ${w * 1.75} ${cap} ${w * 2} ${cap} L ${w + cuff} ${cap + len} L ${w - cuff} ${cap + len} Z`;
  return { name: `Sleeve (${d.shape.sleeveStyle})`, cut: "Cut 2", w: w * 2, h: cap + len, path };
}

/** Returns an SVG string in real centimetres (prints at 1:1 when scaled to 100%). */
export function buildPatternSvg(d: DesignState) {
  const pieces = [bodice(true, d), bodice(false, d), skirt(true, d), skirt(false, d), sleeve(d)].filter(Boolean) as Piece[];
  const gap = 6; let x = 4, y = 18, rowH = 0; const maxW = 150;
  const placed = pieces.map((p) => {
    if (x + p.w + SA * 2 > maxW) { x = 4; y += rowH + gap + 6; rowH = 0; }
    const pos = { p, x: x + SA, y: y + SA }; x += p.w + SA * 2 + gap; rowH = Math.max(rowH, p.h + SA * 2); return pos;
  });
  const W = maxW, H = y + rowH + 20;
  const body = placed.map(({ p, x, y }) => `
    <g transform="translate(${x} ${y})">
      <path d="${p.path}" fill="none" stroke="#e98a6f" stroke-width="${SA * 2}" stroke-linejoin="round" opacity="0.18"/>
      <path d="${p.path}" fill="#fffaf2" stroke="#2b2b2e" stroke-width="0.25"/>
      <line x1="${p.w * 0.45}" y1="${p.h * 0.2}" x2="${p.w * 0.45}" y2="${p.h * 0.75}" stroke="#2b2b2e" stroke-width="0.2" marker-start="url(#a)" marker-end="url(#a)"/>
      <text x="${p.w * 0.45 + 1.5}" y="${p.h * 0.45}" font-size="2.4" font-family="sans-serif" font-weight="700" fill="#2b2b2e">${p.name}</text>
      <text x="${p.w * 0.45 + 1.5}" y="${p.h * 0.45 + 3}" font-size="1.8" font-family="sans-serif" fill="#555">${p.cut} · grainline ↕</text>
      ${p.notes ? `<text x="${p.w * 0.45 + 1.5}" y="${p.h * 0.45 + 5.5}" font-size="1.6" font-family="sans-serif" fill="#777">${p.notes}</text>` : ""}
    </g>`).join("");
  const m = MEASURE;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}cm" height="${H}cm" viewBox="0 0 ${W} ${H}">
  <defs><marker id="a" viewBox="0 0 4 4" refX="2" refY="2" markerWidth="4" markerHeight="4" orient="auto-start-reverse"><path d="M0 0 L4 2 L0 4z" fill="#2b2b2e"/></marker></defs>
  <rect width="${W}" height="${H}" fill="#ffffff"/>
  <text x="4" y="6" font-size="4" font-family="serif" font-weight="700" fill="#2b2b2e">MAGIC ATELIER — Illustrative Pattern Draft: ${escapeXml(d.name)}</text>
  <text x="4" y="10" font-size="1.9" font-family="sans-serif" fill="#a33">NOT a production sewing pattern. Simplified parametric draft for learning only — no grading, darts or fit testing.</text>
  <text x="4" y="13" font-size="1.7" font-family="sans-serif" fill="#555">Assumed measurements (cm): bust ${m.bust}, waist ${m.waist}, hip ${m.hip}, back waist ${m.backWaist}. Shaded band = ${SA} cm seam allowance. Units: 1 unit = 1 cm.</text>
  <text x="4" y="15.6" font-size="1.7" font-family="sans-serif" fill="#555">Print at 100% (no fit-to-page). Check the 10 cm scale square below before cutting.</text>
  ${body}
  <g transform="translate(4 ${H - 15})"><rect width="10" height="10" fill="none" stroke="#2b2b2e" stroke-width="0.3"/><text x="12" y="6" font-size="2" font-family="sans-serif">10 cm × 10 cm scale check</text></g>
</svg>`;
}
function escapeXml(s: string) { return s.replace(/[<>&"']/g, (c) => ({ "<": "&lt;", ">": "&gt;", "&": "&amp;", '"': "&quot;", "'": "&apos;" }[c]!)); }
