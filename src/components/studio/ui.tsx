import type { ReactNode } from "react";
import { Slider } from "@/components/ui/slider";
import { cn } from "@/lib/utils";

export function Section({ title, children, hint }: { title: string; children: ReactNode; hint?: string }) {
  return (
    <section className="space-y-2.5">
      <div>
        <h3 className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">{title}</h3>
        {hint && <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>}
      </div>
      {children}
    </section>
  );
}

export function Choice<T extends string>({ value, options, onChange }: { value: T; options: { v: T; label: string; disabled?: boolean }[]; onChange: (v: T) => void }) {
  return (
    <div className="grid grid-cols-2 gap-1.5" role="radiogroup">
      {options.map((o) => (
        <button key={o.v} role="radio" aria-checked={value === o.v} disabled={o.disabled} onClick={() => onChange(o.v)}
          className={cn("rounded-xl border px-3 py-2 text-sm font-medium transition",
            value === o.v ? "border-coral bg-accent text-foreground shadow-soft" : "border-border bg-card hover:border-coral/60",
            o.disabled && "cursor-not-allowed opacity-45")}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

export function Range({ label, value, min, max, step, onChange, format }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; format?: (v: number) => string }) {
  return (
    <div className="space-y-2">
      <div className="flex justify-between text-sm"><span>{label}</span><span className="tabular-nums text-muted-foreground">{format ? format(value) : value.toFixed(2)}</span></div>
      <Slider aria-label={label} value={[value]} min={min} max={max} step={step} onValueChange={([v]) => onChange(v)} />
    </div>
  );
}

export function ColorDot({ color, active, onClick, label }: { color: string; active?: boolean; onClick: () => void; label?: string }) {
  return (
    <button onClick={onClick} title={label ?? color} aria-label={`Color ${label ?? color}`}
      className={cn("h-8 w-8 rounded-full border-2 shadow-sm transition hover:scale-110", active ? "border-charcoal ring-2 ring-coral ring-offset-2 ring-offset-card" : "border-card")}
      style={{ background: color }} />
  );
}
