import { useRef, useState } from "react";
import { RotateCcw, Upload, Search, Trash2, Shuffle, Copy, Lock } from "lucide-react";
import { toast } from "sonner";
import { useAtelier } from "@/lib/atelier/store";
import { FABRICS, PALETTES, SOLIDS } from "@/lib/atelier/fabrics";
import { PATTERNS, patternDataUrl } from "@/lib/atelier/patterns";
import { PARTS, type DetailType, type PatternId } from "@/lib/atelier/types";
import { Section, Choice, Range, ColorDot } from "./ui";
import type { ToolId } from "./ToolRail";
import { cn } from "@/lib/utils";

export function ToolPanel({ tool }: { tool: ToolId }) {
  const P = { mannequin: Mannequin, garments: Garments, shape: Shape, fabrics: Fabrics, colors: Colors, details: Details, creative: Creative, layers: Layers }[tool];
  return <div className="space-y-6 p-5"><P /></div>;
}
function NeedsPart() {
  const sel = useAtelier((s) => s.selected);
  if (sel) return <p className="rounded-xl bg-muted px-3 py-2 text-xs">Editing: <b className="capitalize">{sel === "waistband" ? "waistline" : sel}</b></p>;
  return <p className="rounded-xl bg-butter/50 px-3 py-2 text-xs">Click a part of the dress (or pick one under Layers) to apply changes.</p>;
}

function Mannequin() {
  const s = useAtelier();
  const v = (x: "front" | "back" | "left" | "right") => <button onClick={() => s.setView(x)} className="rounded-xl border bg-card px-3 py-2 text-sm font-medium capitalize hover:border-coral">{x}</button>;
  return (<>
    <Section title="Camera views" hint="Drag to orbit, scroll to zoom.">
      <div className="grid grid-cols-2 gap-1.5">{v("front")}{v("back")}{v("left")}{v("right")}</div>
      <button onClick={() => s.setView("front")} className="flex w-full items-center justify-center gap-2 rounded-xl border bg-card py-2 text-sm hover:border-coral"><RotateCcw className="h-4 w-4" /> Reset camera</button>
    </Section>
    <Section title="Display">
      <Toggle label="Turntable rotation" on={s.turntable} set={(v) => s.setUi({ turntable: v })} />
      <Toggle label="Floor grid" on={s.grid} set={(v) => s.setUi({ grid: v })} />
    </Section>
    <Section title="Backdrop">
      <div className="flex flex-wrap gap-2">{["#f7efe4", "#fbf3e6", "#f4e3d7", "#e3f1ea", "#e4eef7", "#efe8f6", "#2d2a2e"].map((c) => <ColorDot key={c} color={c} active={s.background === c} onClick={() => s.setUi({ background: c })} />)}</div>
    </Section>
  </>);
}
function Toggle({ label, on, set }: { label: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-center justify-between rounded-xl border bg-card px-3 py-2.5 text-sm">
      {label}
      <button role="switch" aria-checked={on} onClick={() => set(!on)} className={cn("relative h-6 w-11 rounded-full transition", on ? "bg-coral" : "bg-muted")}>
        <span className={cn("absolute top-0.5 h-5 w-5 rounded-full bg-card shadow transition", on ? "left-5.5" : "left-0.5")} style={{ left: on ? 22 : 2 }} />
      </button>
    </label>
  );
}

function Garments() {
  const items = [["Dress", true], ["Top", false], ["Skirt only", false], ["Trousers", false], ["Jacket", false]] as const;
  return (
    <Section title="Garment" hint="The dress is fully editable. Other garments are planned.">
      <div className="space-y-1.5">{items.map(([n, ok]) => (
        <div key={n} className={cn("flex items-center justify-between rounded-xl border px-3 py-3 text-sm", ok ? "border-coral bg-accent font-semibold" : "bg-card opacity-60")}>
          {n}{ok ? <span className="rounded-full bg-coral px-2 py-0.5 text-[10px] text-primary-foreground">ACTIVE</span> : <span className="flex items-center gap-1 text-[10px] uppercase"><Lock className="h-3 w-3" />Coming soon</span>}
        </div>))}</div>
    </Section>
  );
}

function Shape() {
  const sh = useAtelier((s) => s.design.shape);
  const set = useAtelier((s) => s.setShape);
  const len = sh.skirtLength < 0.25 ? "Mini" : sh.skirtLength < 0.6 ? "Knee / Midi" : sh.skirtLength < 0.85 ? "Tea" : "Maxi";
  return (<>
    <Section title="Sleeve style"><Choice value={sh.sleeveStyle} onChange={(v) => set({ sleeveStyle: v })} options={[{ v: "none", label: "Sleeveless" }, { v: "cap", label: "Cap" }, { v: "puff", label: "Puff" }, { v: "fitted", label: "Fitted" }]} /></Section>
    <Section title="Sleeve length" hint={sh.sleeveStyle === "cap" || sh.sleeveStyle === "none" ? "Choose Puff or Fitted to change length." : undefined}>
      <Choice value={sh.sleeveLength} onChange={(v) => set({ sleeveLength: v })} options={(["short", "elbow", "long"] as const).map((v) => ({ v, label: v[0].toUpperCase() + v.slice(1), disabled: sh.sleeveStyle === "cap" || sh.sleeveStyle === "none" }))} />
    </Section>
    <Section title="Neckline"><Choice value={sh.neckline} onChange={(v) => set({ neckline: v })} options={[{ v: "round", label: "Round" }, { v: "vneck", label: "V-neck" }, { v: "square", label: "Square" }, { v: "boat", label: "Boat" }]} /></Section>
    <Section title="Skirt length"><Range label={len} value={sh.skirtLength} min={0} max={1} step={0.05} onChange={(v) => set({ skirtLength: v })} format={(v) => `${Math.round(v * 100)}%`} /></Section>
    <Section title="Silhouette"><Choice value={sh.silhouette} onChange={(v) => set({ silhouette: v })} options={[{ v: "aline", label: "A-line" }, { v: "pencil", label: "Pencil" }, { v: "full", label: "Full / Circle" }]} /></Section>
  </>);
}

function Fabrics() {
  const [q, setQ] = useState(""); const [fam, setFam] = useState<string>("All");
  const sel = useAtelier((s) => s.selected); const m = useAtelier((s) => (sel ? s.design.materials[sel] : null));
  const setMat = useAtelier((s) => s.setMaterial);
  const file = useRef<HTMLInputElement>(null);
  const [upload, setUpload] = useState<string | null>(null);
  const list = FABRICS.filter((f) => (fam === "All" || f.family === fam) && f.name.toLowerCase().includes(q.toLowerCase()));
  const onFile = (f?: File) => {
    if (!f) return;
    if (!f.type.startsWith("image/")) return toast.error("Please choose an image file");
    if (f.size > 4_000_000) return toast.error("Image must be under 4 MB");
    const r = new FileReader(); r.onload = () => setUpload(r.result as string); r.readAsDataURL(f);
  };
  return (<>
    <NeedsPart />
    <Section title="Fabric library">
      <div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search fabrics" aria-label="Search fabrics" className="w-full rounded-xl border bg-card py-2 pl-9 pr-3 text-sm" /></div>
      <div className="flex flex-wrap gap-1">{["All", "Natural", "Luxe", "Sheer", "Textured"].map((f) => <button key={f} onClick={() => setFam(f)} className={cn("rounded-full border px-2.5 py-1 text-xs", fam === f ? "border-coral bg-accent font-semibold" : "bg-card")}>{f}</button>)}</div>
      <div className="grid grid-cols-2 gap-2">
        {list.map((f) => (
          <button key={f.id} disabled={!sel} onClick={() => sel && setMat(sel, { fabricId: f.id, roughness: f.roughness, sheen: f.sheen, opacity: f.opacity })}
            className={cn("overflow-hidden rounded-xl border bg-card text-left transition hover:-translate-y-0.5 hover:shadow-soft disabled:opacity-50", m?.fabricId === f.id && "border-coral ring-2 ring-coral/40")}>
            <div className="h-14" style={{ background: `linear-gradient(135deg, ${f.swatch}, color-mix(in oklab, ${f.swatch} 70%, white) ${f.sheen * 60}%, ${f.swatch})`, opacity: 0.4 + f.opacity * 0.6 }} />
            <div className="p-2"><p className="text-xs font-semibold">{f.name}</p><p className="text-[10px] text-muted-foreground">{f.note}</p></div>
          </button>))}
        {!list.length && <p className="col-span-2 text-xs text-muted-foreground">No fabrics match “{q}”.</p>}
      </div>
    </Section>
    <Section title="Upload fabric photo" hint="Used as a surface texture only — it can't simulate real drape or weight.">
      <input ref={file} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
      <button onClick={() => file.current?.click()} className="flex w-full items-center justify-center gap-2 rounded-xl border-2 border-dashed py-3 text-sm hover:border-coral"><Upload className="h-4 w-4" /> Choose image</button>
      {upload && <div className="space-y-2"><img src={upload} alt="Uploaded fabric preview" className="h-24 w-full rounded-xl object-cover" />
        <button disabled={!sel} onClick={() => sel && setMat(sel, { textureUrl: upload })} className="btn-coral w-full rounded-xl py-2 text-sm font-semibold disabled:opacity-50">Apply to {sel ?? "selected part"}</button></div>}
      {m?.textureUrl && <button onClick={() => sel && setMat(sel, { textureUrl: undefined })} className="w-full rounded-xl border bg-card py-2 text-xs">Remove uploaded texture</button>}
    </Section>
  </>);
}

function Colors() {
  const sel = useAtelier((s) => s.selected); const m = useAtelier((s) => (sel ? s.design.materials[sel] : null));
  const setMat = useAtelier((s) => s.setMaterial); const recent = useAtelier((s) => s.recentColors); const push = useAtelier((s) => s.pushRecent);
  const [hoverPat, setHoverPat] = useState<PatternId | null>(null);
  const color = (c: string) => { if (!sel) return; setMat(sel, { color: c }); push(c); };
  if (!m || !sel) return <NeedsPart />;
  const shown = hoverPat ?? m.pattern;
  return (<>
    <NeedsPart />
    <Section title="Solid colors"><div className="flex flex-wrap gap-2">{SOLIDS.map((c) => <ColorDot key={c} color={c} active={m.color === c} onClick={() => color(c)} />)}</div></Section>
    <Section title="Curated palettes">{PALETTES.map((p) => (
      <div key={p.name} className="flex items-center justify-between"><span className="text-xs font-medium">{p.name}</span>
        <div className="flex gap-1">{p.colors.map((c) => <button key={c} onClick={() => color(c)} aria-label={`${p.name} ${c}`} className="h-6 w-6 rounded-md border border-card shadow-sm hover:scale-110" style={{ background: c }} />)}</div></div>))}
    </Section>
    <Section title="Custom color">
      <label className="flex items-center gap-3 rounded-xl border bg-card px-3 py-2 text-sm"><input type="color" value={m.color} onChange={(e) => color(e.target.value)} className="h-8 w-10 cursor-pointer rounded" aria-label="Custom color" /> <span className="font-mono text-xs">{m.color}</span></label>
      {recent.length > 0 && <div className="flex flex-wrap gap-1.5"><span className="w-full text-[10px] uppercase text-muted-foreground">Recent</span>{recent.map((c) => <ColorDot key={c} color={c} onClick={() => color(c)} />)}</div>}
    </Section>
    <Section title="Print" hint="Hover a print to preview, click to apply to the 3D garment.">
      <div className="overflow-hidden rounded-2xl border"><img src={patternDataUrl(shown, m.color, m.patternColor, 240)} alt={`${shown} preview`} className="h-24 w-full object-cover" /></div>
      <div className="grid grid-cols-3 gap-2">{PATTERNS.map((p) => (
        <button key={p.id} onMouseEnter={() => setHoverPat(p.id)} onMouseLeave={() => setHoverPat(null)} onFocus={() => setHoverPat(p.id)} onBlur={() => setHoverPat(null)} onClick={() => setMat(sel, { pattern: p.id })}
          className={cn("overflow-hidden rounded-xl border bg-card text-[10px] font-semibold transition hover:-translate-y-0.5", m.pattern === p.id && "border-coral ring-2 ring-coral/40")}>
          <img src={patternDataUrl(p.id, m.color, m.patternColor, 72)} alt="" className="h-12 w-full object-cover" /><span className="block py-1">{p.label}</span>
        </button>))}</div>
      <label className="flex items-center justify-between rounded-xl border bg-card px-3 py-2 text-sm">Print color <input type="color" value={m.patternColor} onChange={(e) => setMat(sel, { patternColor: e.target.value })} className="h-7 w-10" aria-label="Print color" /></label>
      <Range label="Print scale" value={m.patternScale} min={0.4} max={3} step={0.1} onChange={(v) => setMat(sel, { patternScale: v })} format={(v) => `${v.toFixed(1)}×`} />
      <Range label="Print rotation" value={m.patternRotation} min={0} max={180} step={5} onChange={(v) => setMat(sel, { patternRotation: v })} format={(v) => `${v}°`} />
    </Section>
  </>);
}

const DETAILS: { t: DetailType; label: string; where: string }[] = [
  { t: "bow", label: "Bow", where: "Front waist" }, { t: "buttons", label: "Buttons", where: "Centre front bodice" },
  { t: "belt", label: "Belt", where: "Over the waistline" }, { t: "pocket", label: "Pockets", where: "Skirt hips" }, { t: "trim", label: "Hem trim", where: "Along the hem" },
];
function Details() {
  const s = useAtelier();
  const cur = s.design.details.find((d) => d.id === s.selectedDetail);
  return (<>
    <Section title="Add a detail">
      <div className="grid grid-cols-2 gap-2">{DETAILS.map((d) => (
        <button key={d.t} onClick={() => s.addDetail({ type: d.t, color: d.t === "buttons" ? "#f8f1e2" : "#f4d58d" })} className="rounded-xl border bg-card p-3 text-left hover:border-coral">
          <p className="text-sm font-semibold">{d.label}</p><p className="text-[10px] text-muted-foreground">{d.where}</p></button>))}</div>
    </Section>
    <Section title="On this dress">
      {!s.design.details.length && <p className="text-xs text-muted-foreground">No details yet — add one above.</p>}
      {s.design.details.map((d) => (
        <button key={d.id} onClick={() => s.selectDetail(d.id)} className={cn("flex w-full items-center gap-2 rounded-xl border bg-card px-3 py-2 text-sm capitalize", s.selectedDetail === d.id && "border-coral")}>
          <span className="h-4 w-4 rounded-full border" style={{ background: d.color }} />{d.type}</button>))}
    </Section>
    {cur && <Section title={`Edit ${cur.type}`}>
      <div className="flex flex-wrap gap-2">{SOLIDS.map((c) => <ColorDot key={c} color={c} active={cur.color === c} onClick={() => s.updateDetail(cur.id, { color: c })} />)}</div>
      <button onClick={() => s.removeDetail(cur.id)} className="flex w-full items-center justify-center gap-2 rounded-xl border border-destructive/40 bg-card py-2 text-sm text-destructive"><Trash2 className="h-4 w-4" /> Remove</button>
    </Section>}
  </>);
}

function Creative() {
  const s = useAtelier();
  const surprise = () => {
    const pal = PALETTES[Math.floor(Math.random() * PALETTES.length)].colors;
    const pats: PatternId[] = ["dots", "floralSmall", "gingham", "stripes", "floralLarge", "geometric", "solid"];
    const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
    s.commit((d) => {
      const top = pick(pal), bottom = pick(pal);
      d.materials.bodice = { ...d.materials.bodice, color: top, pattern: "solid" };
      d.materials.sleeves = { ...d.materials.sleeves, color: top, pattern: "solid" };
      d.materials.skirt = { ...d.materials.skirt, color: bottom, pattern: pick(pats), patternColor: pick(pal.filter((c) => c !== bottom)) };
      d.materials.waistband = { ...d.materials.waistband, color: pick(pal) };
      d.shape = { ...d.shape, sleeveStyle: pick(["none", "cap", "puff", "fitted"] as const), neckline: pick(["round", "vneck", "square", "boat"] as const), silhouette: pick(["aline", "full", "pencil"] as const), skirtLength: Math.round(Math.random() * 10) / 10 };
      return d;
    });
  };
  const matchAll = () => { const sel = s.selected; if (!sel) return toast("Select a part first"); const m = s.design.materials[sel]; s.commit((d) => { (["bodice", "sleeves", "skirt"] as const).forEach((p) => (d.materials[p] = { ...m })); return d; }); };
  return (<>
    <Section title="Inspiration"><button onClick={surprise} className="btn-coral flex w-full items-center justify-center gap-2 rounded-xl py-3 text-sm font-semibold"><Shuffle className="h-4 w-4" /> Surprise me</button></Section>
    <Section title="Quick styling"><button onClick={matchAll} className="flex w-full items-center justify-center gap-2 rounded-xl border bg-card py-2.5 text-sm"><Copy className="h-4 w-4" /> Copy selected fabric to whole dress</button>
      <button onClick={s.reset} className="flex w-full items-center justify-center gap-2 rounded-xl border bg-card py-2.5 text-sm"><RotateCcw className="h-4 w-4" /> Start from default dress</button></Section>
  </>);
}

function Layers() {
  const s = useAtelier();
  return (<>
    <Section title="Garment parts">{PARTS.map((p) => (
      <button key={p.id} onClick={() => s.select(p.id)} className={cn("flex w-full items-center gap-3 rounded-xl border bg-card px-3 py-2.5 text-sm", s.selected === p.id && "border-coral bg-accent font-semibold")}>
        <img src={patternDataUrl(s.design.materials[p.id].pattern, s.design.materials[p.id].color, s.design.materials[p.id].patternColor, 40)} alt="" className="h-6 w-6 rounded-md" />{p.label}</button>))}
    </Section>
    <Section title="History"><p className="text-sm">{s.past.length} step{s.past.length === 1 ? "" : "s"} to undo · {s.future.length} to redo</p></Section>
    <Section title="Saved in this browser">
      <p className="text-xs text-muted-foreground">{s.lastSaved ? `Last saved ${new Date(s.lastSaved).toLocaleTimeString()}` : "Not saved yet"}</p>
      <div className="grid grid-cols-2 gap-2">
        <button onClick={() => (s.restore() ? toast.success("Saved project restored") : toast.error("No saved project found"))} className="rounded-xl border bg-card py-2 text-sm">Restore</button>
        <button onClick={() => { s.clearSaved(); toast("Saved copy cleared"); }} className="rounded-xl border bg-card py-2 text-sm text-destructive">Clear saved</button>
      </div>
    </Section>
  </>);
}
