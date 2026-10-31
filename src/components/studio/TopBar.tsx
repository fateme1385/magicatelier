import { Undo2, Redo2, Save, Download, Eye, Focus, Scissors, Check, Circle } from "lucide-react";
import { useAtelier } from "@/lib/atelier/store";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

export function TopBar({ onExport }: { onExport: () => void }) {
  const s = useAtelier();
  const save = () => (s.save() ? toast.success("Project saved in this browser") : toast.error("Couldn't save — storage may be full"));
  const btn = "inline-flex h-10 items-center gap-2 rounded-xl px-3 text-sm font-semibold transition hover:bg-muted disabled:cursor-not-allowed disabled:opacity-35";
  return (
    <header className="glass relative z-30 flex h-16 shrink-0 items-center gap-3 rounded-none border-x-0 border-t-0 px-4">
      <span className="flex items-center gap-2 pr-2 font-display text-base font-semibold tracking-[0.22em]">
        <span className="grid h-8 w-8 place-items-center rounded-full bg-coral text-primary-foreground"><Scissors className="h-4 w-4" /></span>
        <span className="hidden lg:inline">MAGIC ATELIER</span>
      </span>
      <input aria-label="Project name" defaultValue={s.design.name} key={s.design.name}
        onBlur={(e) => e.target.value.trim() && e.target.value !== s.design.name && s.setName(e.target.value.trim().slice(0, 80))}
        onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
        className="w-48 rounded-lg bg-transparent px-2 py-1 font-display text-lg hover:bg-muted focus:bg-card" />
      <span className={cn("flex items-center gap-1 text-xs font-medium", s.dirty ? "text-muted-foreground" : "text-mint-foreground")} aria-live="polite">
        {s.dirty ? <><Circle className="h-2.5 w-2.5 fill-butter text-butter" /> Unsaved changes</> : <><Check className="h-3.5 w-3.5 text-[color:var(--mint)]" style={{ color: "oklch(0.55 0.1 165)" }} /> Saved</>}
      </span>
      <div className="mx-auto flex items-center gap-1">
        <button className={btn} onClick={s.undo} disabled={!s.past.length} title="Undo (Ctrl/Cmd+Z)"><Undo2 className="h-4 w-4" /> Undo</button>
        <button className={btn} onClick={s.redo} disabled={!s.future.length} title="Redo (Ctrl/Cmd+Shift+Z)"><Redo2 className="h-4 w-4" /> Redo</button>
        <button className={cn(btn, "border border-border bg-card")} onClick={save} title="Save (Ctrl/Cmd+S)"><Save className="h-4 w-4" /> Save</button>
      </div>
      <button className={cn(btn, s.preview && "bg-accent")} aria-pressed={s.preview} onClick={() => s.setUi({ preview: !s.preview })} title="Preview mode: hide panels"><Eye className="h-4 w-4" /> Preview</button>
      <button className={cn(btn, s.focus && "bg-accent")} aria-pressed={s.focus} onClick={() => s.setUi({ focus: !s.focus })} title="Focus mode: hide side panels"><Focus className="h-4 w-4" /> Focus</button>
      <button className="btn-coral inline-flex h-10 items-center gap-2 rounded-xl px-4 text-sm font-semibold transition" onClick={onExport}><Download className="h-4 w-4" /> Export</button>
    </header>
  );
}
