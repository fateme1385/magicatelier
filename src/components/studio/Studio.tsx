import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { TopBar } from "./TopBar";
import { ToolRail, TOOLS, type ToolId } from "./ToolRail";
import { ToolPanel } from "./ToolPanels";
import { PropertiesPanel } from "./PropertiesPanel";
import { AICompanion } from "./AICompanion";
import { ExportDialog } from "./ExportDialog";
import { StudioScene } from "./scene/StudioScene";
import { useAtelier } from "@/lib/atelier/store";
import type { PartId } from "@/lib/atelier/types";

export function Studio() {
  const [tool, setTool] = useState<ToolId>("colors");
  const [exportOpen, setExportOpen] = useState(false);
  const [seed, setSeed] = useState<string | null>(null);
  const preview = useAtelier((s) => s.preview);
  const focus = useAtelier((s) => s.focus);

  useEffect(() => {
    if (useAtelier.getState().restore()) toast("Welcome back — your saved design was restored");
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      const typing = (e.target as HTMLElement)?.matches?.("input[type=text], input:not([type]), textarea");
      if (mod && e.key.toLowerCase() === "s") { e.preventDefault(); useAtelier.getState().save() && toast.success("Project saved in this browser"); }
      else if (mod && e.key.toLowerCase() === "z" && !typing) { e.preventDefault(); e.shiftKey ? useAtelier.getState().redo() : useAtelier.getState().undo(); }
      else if (mod && e.key.toLowerCase() === "y" && !typing) { e.preventDefault(); useAtelier.getState().redo(); }
      else if (e.key === "Escape" && useAtelier.getState().preview) useAtelier.getState().setUi({ preview: false });
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);
  const onAsk = useCallback((p: PartId) => setSeed(`Make the ${p === "waistband" ? "waist" : p} `), []);
  const clearSeed = useCallback(() => setSeed(null), []);
  const hidePanels = preview || focus;

  return (
    <div className="studio-bg flex h-screen flex-col overflow-hidden animate-in fade-in duration-700">
      {!preview && <TopBar onExport={() => setExportOpen(true)} />}
      <div className="flex min-h-0 flex-1">
        {!preview && <ToolRail active={tool} onChange={(t) => { setTool(t); if (focus) useAtelier.getState().setUi({ focus: false }); }} />}
        {!hidePanels && (
          <aside aria-label={TOOLS.find((t) => t.id === tool)?.label} className="glass hidden w-[300px] shrink-0 overflow-y-auto rounded-none border-y-0 border-l-0 md:block">
            <h2 className="px-5 pt-5 font-display text-2xl">{TOOLS.find((t) => t.id === tool)?.label}</h2>
            <ToolPanel tool={tool} />
          </aside>
        )}
        <main className="relative min-w-0 flex-1" aria-label="3D design workspace">
          <StudioScene onAsk={onAsk} />
          {preview && <button onClick={() => useAtelier.getState().setUi({ preview: false })} className="absolute left-4 top-4 z-20 rounded-full glass px-4 py-2 text-sm font-semibold">Exit preview (Esc)</button>}
          {!preview && <AICompanion seed={seed} onSeedUsed={clearSeed} />}
        </main>
        {!hidePanels && (
          <aside aria-label="Properties" className="glass hidden w-[290px] shrink-0 overflow-y-auto rounded-none border-y-0 border-r-0 lg:block">
            <PropertiesPanel />
          </aside>
        )}
      </div>
      <ExportDialog open={exportOpen} onOpenChange={setExportOpen} />
    </div>
  );
}
