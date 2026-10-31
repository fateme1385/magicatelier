/**
 * Local demo command interpreter (NOT a real AI model).
 * Converts plain-language requests into whitelisted, validated editor actions.
 * A future AI backend should return the same `EditorAction[]` shape.
 */
import type { DesignState, PartId, PatternId, DressShape, DetailType } from "./types";
import { FABRICS } from "./fabrics";

export type EditorAction =
  | { type: "setColor"; part: PartId; color: string; label: string }
  | { type: "setPattern"; part: PartId; pattern: PatternId; label: string }
  | { type: "setFabric"; part: PartId; fabricId: string; label: string }
  | { type: "setShape"; patch: Partial<DressShape>; label: string }
  | { type: "addDetail"; detail: DetailType; label: string };

export const COLOR_WORDS: Record<string, string> = {
  coral: "#e98a6f", peach: "#f6b49a", red: "#d9534f", pink: "#f2a7b8", rose: "#e3879e", butter: "#f4d58d",
  yellow: "#f2cf5b", mint: "#a8dcc4", green: "#5aa58a", sage: "#a5b89a", sky: "#9cc7e8", blue: "#3d6fa8",
  navy: "#1f3256", lavender: "#c7b8e8", lilac: "#c9a9dd", cream: "#fbf3e6", ivory: "#f8f1e2", white: "#fbfaf6",
  black: "#2b2b2e", charcoal: "#3a3a3d", burgundy: "#7a2f3b", terracotta: "#c8553d", gold: "#c9a26b", teal: "#2f7f7a", orange: "#f28f3b",
};
const PART_WORDS: [RegExp, PartId][] = [
  [/skirt|hem/, "skirt"], [/sleeve/, "sleeves"], [/bodice|top|torso|chest/, "bodice"], [/waist|band/, "waistband"],
];
const PATTERN_WORDS: [RegExp, PatternId][] = [
  [/polka|dot/, "dots"], [/stripe/, "stripes"], [/gingham|check/, "gingham"], [/plaid|tartan/, "plaid"],
  [/big flor|large flor|bloom/, "floralLarge"], [/flor|flower/, "floralSmall"], [/geometr/, "geometric"], [/abstract/, "abstract"], [/plain|solid/, "solid"],
];

export const SUGGESTIONS = [
  "Make the skirt coral",
  "Add polka dots to the skirt",
  "Give it puff sleeves",
  "Make the dress maxi length",
  "Use silk satin for the bodice",
  "Add a bow",
];

export interface Proposal { actions: EditorAction[]; reply: string; }

export function interpret(text: string, ctx: { selected: PartId | null; design: DesignState }): Proposal {
  const t = text.toLowerCase();
  const actions: EditorAction[] = [];
  const parts = PART_WORDS.filter(([r]) => r.test(t)).map(([, p]) => p);
  const wholeDress = /dress|whole|everything|all/.test(t) && !parts.length;
  const targets: PartId[] = parts.length ? parts : wholeDress ? ["bodice", "sleeves", "skirt"] : ctx.selected ? [ctx.selected] : ["skirt"];

  const colorWord = Object.keys(COLOR_WORDS).find((c) => new RegExp(`\\b${c}\\b`).test(t));
  const pattern = PATTERN_WORDS.find(([r]) => r.test(t))?.[1];
  const fabric = FABRICS.find((f) => t.includes(f.id) || t.includes(f.name.toLowerCase()) || t.includes(f.name.split(" ")[1]?.toLowerCase() ?? "§"));

  if (pattern) targets.forEach((p) => actions.push({ type: "setPattern", part: p, pattern, label: `${pattern === "solid" ? "Remove pattern from" : "Apply " + pattern + " to"} ${p}` }));
  if (colorWord && !pattern) targets.forEach((p) => actions.push({ type: "setColor", part: p, color: COLOR_WORDS[colorWord], label: `Color ${p} ${colorWord}` }));
  if (colorWord && pattern) targets.forEach((p) => actions.push({ type: "setColor", part: p, color: COLOR_WORDS[colorWord], label: `Background ${colorWord} on ${p}` }));
  if (fabric) targets.forEach((p) => actions.push({ type: "setFabric", part: p, fabricId: fabric.id, label: `Use ${fabric.name} on ${p}` }));

  const shape: Partial<DressShape> = {};
  if (/puff/.test(t)) shape.sleeveStyle = "puff";
  else if (/sleeveless|no sleeve|remove sleeve/.test(t)) shape.sleeveStyle = "none";
  else if (/cap sleeve/.test(t)) shape.sleeveStyle = "cap";
  else if (/fitted sleeve/.test(t)) shape.sleeveStyle = "fitted";
  if (/long sleeve/.test(t)) { shape.sleeveLength = "long"; if (ctx.design.shape.sleeveStyle === "none" || ctx.design.shape.sleeveStyle === "cap") shape.sleeveStyle = "fitted"; }
  if (/elbow/.test(t)) shape.sleeveLength = "elbow";
  if (/short sleeve/.test(t)) shape.sleeveLength = "short";
  if (/v-?neck/.test(t)) shape.neckline = "vneck";
  if (/square neck/.test(t)) shape.neckline = "square";
  if (/round neck|crew/.test(t)) shape.neckline = "round";
  if (/boat/.test(t)) shape.neckline = "boat";
  if (/\bmini\b/.test(t)) shape.skirtLength = 0.1;
  if (/\bmidi\b|knee/.test(t)) shape.skirtLength = 0.5;
  if (/\bmaxi\b|floor|gown/.test(t)) shape.skirtLength = 1;
  if (/longer/.test(t) && !/sleeve/.test(t)) shape.skirtLength = Math.min(1, ctx.design.shape.skirtLength + 0.2);
  if (/shorter/.test(t) && !/sleeve/.test(t)) shape.skirtLength = Math.max(0, ctx.design.shape.skirtLength - 0.2);
  if (/a-?line/.test(t)) shape.silhouette = "aline";
  if (/pencil|slim|fitted skirt/.test(t)) shape.silhouette = "pencil";
  if (/full|ball|twirl|volume/.test(t)) shape.silhouette = "full";
  if (Object.keys(shape).length) actions.push({ type: "setShape", patch: shape, label: Object.entries(shape).map(([k, v]) => `${k}: ${typeof v === "number" ? Math.round(v * 100) + "%" : v}`).join(", ") });

  const det = ([["bow", /\bbow\b/], ["buttons", /button/], ["belt", /belt/], ["pocket", /pocket/], ["trim", /trim|ruffle/]] as [DetailType, RegExp][]).find(([, r]) => r.test(t));
  if (det && /add|give|put|with/.test(t)) actions.push({ type: "addDetail", detail: det[0], label: `Add ${det[0]}` });

  if (!actions.length) return { actions, reply: "I couldn't map that to an edit yet. Try a color (\"make the bodice mint\"), a pattern (\"gingham skirt\"), a fabric, sleeves, neckline, length or a detail like a bow." };
  return { actions, reply: `I can make ${actions.length === 1 ? "this change" : `these ${actions.length} changes`}. Review and apply:` };
}

export function applyActions(d: DesignState, actions: EditorAction[]): DesignState {
  const next: DesignState = JSON.parse(JSON.stringify(d));
  for (const a of actions) {
    if (a.type === "setColor") next.materials[a.part].color = a.color;
    if (a.type === "setPattern") next.materials[a.part].pattern = a.pattern;
    if (a.type === "setFabric") {
      const f = FABRICS.find((x) => x.id === a.fabricId); if (!f) continue;
      Object.assign(next.materials[a.part], { fabricId: f.id, roughness: f.roughness, sheen: f.sheen, opacity: f.opacity });
    }
    if (a.type === "setShape") next.shape = { ...next.shape, ...a.patch };
    if (a.type === "addDetail") next.details.push({ id: `${a.detail}-${Date.now().toString(36)}-${next.details.length}`, type: a.detail, color: a.detail === "buttons" ? "#f8f1e2" : "#f4d58d" });
  }
  return next;
}
