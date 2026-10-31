import { create } from "zustand";
import type { DesignState, PartId, PartMaterial, DressShape, Detail } from "./types";

const mat = (color: string, extra: Partial<PartMaterial> = {}): PartMaterial => ({
  color, pattern: "solid", patternColor: "#fff8ee", patternScale: 1, patternRotation: 0,
  roughness: 0.75, sheen: 0.4, opacity: 1, fabricId: "cotton", ...extra,
});

export const defaultDesign = (): DesignState => ({
  version: 1,
  name: "Untitled Sundress",
  shape: { sleeveStyle: "cap", sleeveLength: "short", neckline: "square", skirtLength: 0.55, silhouette: "aline" },
  materials: {
    bodice: mat("#e98a6f"),
    sleeves: mat("#e98a6f"),
    skirt: mat("#e98a6f", { pattern: "floralSmall", patternColor: "#fff3d6" }),
    waistband: mat("#f4d58d", { roughness: 0.4, sheen: 0.8, fabricId: "satin" }),
  },
  details: [],
});

export const STORAGE_KEY = "magic-atelier:project";

type View = "front" | "back" | "left" | "right" | null;

interface Store {
  design: DesignState;
  past: DesignState[];
  future: DesignState[];
  dirty: boolean;
  lastSaved: number | null;
  selected: PartId | null;
  selectedDetail: string | null;
  recentColors: string[];
  // view
  turntable: boolean;
  grid: boolean;
  background: string;
  view: View;
  viewNonce: number;
  preview: boolean;
  focus: boolean;
  // actions
  commit: (fn: (d: DesignState) => DesignState) => void;
  setName: (n: string) => void;
  setShape: (s: Partial<DressShape>) => void;
  setMaterial: (p: PartId, m: Partial<PartMaterial>) => void;
  addDetail: (d: Omit<Detail, "id">) => void;
  updateDetail: (id: string, d: Partial<Detail>) => void;
  removeDetail: (id: string) => void;
  undo: () => void;
  redo: () => void;
  load: (d: DesignState) => void;
  reset: () => void;
  save: () => boolean;
  restore: () => boolean;
  clearSaved: () => void;
  select: (p: PartId | null) => void;
  selectDetail: (id: string | null) => void;
  pushRecent: (c: string) => void;
  setUi: (u: Partial<Pick<Store, "turntable" | "grid" | "background" | "preview" | "focus">>) => void;
  setView: (v: View) => void;
}

const clone = <T,>(v: T): T => JSON.parse(JSON.stringify(v));

export const useAtelier = create<Store>((set, get) => ({
  design: defaultDesign(),
  past: [], future: [], dirty: false, lastSaved: null,
  selected: "skirt", selectedDetail: null, recentColors: [],
  turntable: false, grid: false, background: "#f7efe4", view: null, viewNonce: 0,
  preview: false, focus: false,
  commit: (fn) => {
    const cur = get().design;
    const next = fn(clone(cur));
    set({ design: next, past: [...get().past, cur].slice(-80), future: [], dirty: true });
  },
  setName: (n) => get().commit((d) => ({ ...d, name: n })),
  setShape: (s) => get().commit((d) => ({ ...d, shape: { ...d.shape, ...s } })),
  setMaterial: (p, m) => get().commit((d) => ({ ...d, materials: { ...d.materials, [p]: { ...d.materials[p], ...m } } })),
  addDetail: (det) => {
    const id = `${det.type}-${Date.now().toString(36)}`;
    get().commit((d) => ({ ...d, details: [...d.details, { ...det, id }] }));
    set({ selectedDetail: id });
  },
  updateDetail: (id, p) => get().commit((d) => ({ ...d, details: d.details.map((x) => (x.id === id ? { ...x, ...p } : x)) })),
  removeDetail: (id) => { get().commit((d) => ({ ...d, details: d.details.filter((x) => x.id !== id) })); set({ selectedDetail: null }); },
  undo: () => {
    const { past, design, future } = get();
    if (!past.length) return;
    set({ design: past[past.length - 1], past: past.slice(0, -1), future: [design, ...future], dirty: true });
  },
  redo: () => {
    const { past, design, future } = get();
    if (!future.length) return;
    set({ design: future[0], future: future.slice(1), past: [...past, design], dirty: true });
  },
  load: (d) => set({ design: d, past: [], future: [], dirty: false }),
  reset: () => get().commit(() => defaultDesign()),
  save: () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ savedAt: Date.now(), design: get().design }));
      set({ dirty: false, lastSaved: Date.now() });
      return true;
    } catch { return false; }
  },
  restore: () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return false;
      const parsed = JSON.parse(raw);
      const d = validateDesign(parsed.design);
      if (!d) return false;
      set({ design: d, past: [], future: [], dirty: false, lastSaved: parsed.savedAt ?? null });
      return true;
    } catch { return false; }
  },
  clearSaved: () => { localStorage.removeItem(STORAGE_KEY); set({ lastSaved: null, dirty: true }); },
  select: (p) => set({ selected: p, selectedDetail: null }),
  selectDetail: (id) => set({ selectedDetail: id }),
  pushRecent: (c) => set({ recentColors: [c, ...get().recentColors.filter((x) => x !== c)].slice(0, 8) }),
  setUi: (u) => set(u),
  setView: (v) => set({ view: v, viewNonce: get().viewNonce + 1 }),
}));

const HEX = /^#[0-9a-f]{6}$/i;
export function validateDesign(raw: unknown): DesignState | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as DesignState;
  if (r.version !== 1 || typeof r.name !== "string" || !r.shape || !r.materials) return null;
  const base = defaultDesign();
  for (const p of ["bodice", "sleeves", "skirt", "waistband"] as const) {
    const m = r.materials[p];
    if (!m || !HEX.test(m.color) || !HEX.test(m.patternColor)) return null;
  }
  const s = r.shape;
  if (!["none", "cap", "puff", "fitted"].includes(s.sleeveStyle)) return null;
  if (!["round", "vneck", "square", "boat"].includes(s.neckline)) return null;
  if (!["aline", "pencil", "full"].includes(s.silhouette)) return null;
  if (typeof s.skirtLength !== "number" || s.skirtLength < 0 || s.skirtLength > 1) return null;
  return { ...base, ...r, name: r.name.slice(0, 80), details: Array.isArray(r.details) ? r.details : [] };
}
