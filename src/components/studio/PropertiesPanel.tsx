import { RotateCcw, MousePointerClick } from "lucide-react";
import { defaultDesign, useAtelier } from "@/lib/atelier/store";
import { FABRICS, SOLIDS } from "@/lib/atelier/fabrics";
import { PARTS } from "@/lib/atelier/types";
import { patternDataUrl, PATTERNS } from "@/lib/atelier/patterns";
import { Section, Range, ColorDot } from "./ui";

export function PropertiesPanel() {
  const sel = useAtelier((s) => s.selected);
  const m = useAtelier((s) => (sel ? s.design.materials[sel] : null));
  const setMat = useAtelier((s) => s.setMaterial);
  if (!sel || !m) return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-8 text-center">
      <MousePointerClick className="h-8 w-8 text-coral" />
      <p className="font-display text-lg">Select a part</p>
      <p className="text-sm text-muted-foreground">Click the bodice, sleeves, skirt or waistline on the dress to edit it here.</p>
    </div>
  );
  const fabric = FABRICS.find((f) => f.id === m.fabricId);
  return (
    <div className="space-y-6 p-5">
      <div className="flex items-center gap-3">
        <img src={patternDataUrl(m.pattern, m.color, m.patternColor, 96)} alt="" className="h-14 w-14 rounded-2xl shadow-soft" />
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">Selected</p>
          <p className="font-display text-xl">{PARTS.find((p) => p.id === sel)?.label}</p>
          <p className="text-xs text-muted-foreground">{fabric?.name} · {PATTERNS.find((p) => p.id === m.pattern)?.label}</p>
        </div>
      </div>
      <Section title="Color"><div className="flex flex-wrap gap-2">{SOLIDS.slice(0, 10).map((c) => <ColorDot key={c} color={c} active={m.color === c} onClick={() => setMat(sel, { color: c })} />)}</div></Section>
      <Section title="Material">
        <Range label="Roughness" value={m.roughness} min={0.1} max={1} step={0.05} onChange={(v) => setMat(sel, { roughness: v })} />
        <Range label="Shininess" value={m.sheen} min={0} max={1} step={0.05} onChange={(v) => setMat(sel, { sheen: v })} />
        <Range label="Opacity" value={m.opacity} min={0.3} max={1} step={0.05} onChange={(v) => setMat(sel, { opacity: v })} format={(v) => `${Math.round(v * 100)}%`} />
        <Range label="Texture scale" value={m.patternScale} min={0.4} max={3} step={0.1} onChange={(v) => setMat(sel, { patternScale: v })} format={(v) => `${v.toFixed(1)}×`} />
      </Section>
      <button onClick={() => setMat(sel, defaultDesign().materials[sel])} className="flex w-full items-center justify-center gap-2 rounded-xl border bg-card py-2 text-sm hover:border-coral"><RotateCcw className="h-4 w-4" /> Reset this part</button>
    </div>
  );
}
