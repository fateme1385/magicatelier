import { useRef, useState } from "react";
import { Image, Box, Shirt, Ruler, Printer, FileJson, FolderOpen, Film } from "lucide-react";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAtelier } from "@/lib/atelier/store";
import { exportPng, exportGlb, exportPatternSvg, printPattern, exportProject, importProject } from "@/lib/atelier/exporters";

export function ExportDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (o: boolean) => void }) {
  const design = useAtelier((s) => s.design);
  const load = useAtelier((s) => s.load);
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const run = (id: string, fn: () => unknown, ok: string) => async () => {
    setBusy(id);
    try { await fn(); toast.success(ok); } catch (e) { toast.error((e as Error).message); } finally { setBusy(null); }
  };
  const Row = ({ id, icon: I, title, desc, onClick, disabled, why }: { id: string; icon: typeof Image; title: string; desc: string; onClick?: () => void; disabled?: boolean; why?: string }) => (
    <button disabled={disabled || busy === id} onClick={onClick} className="flex w-full items-start gap-3 rounded-2xl border bg-card p-3 text-left transition hover:border-coral hover:shadow-soft disabled:cursor-not-allowed disabled:opacity-50">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-accent"><I className="h-5 w-5" /></span>
      <span><span className="block text-sm font-semibold">{busy === id ? "Working…" : title}</span><span className="block text-xs text-muted-foreground">{disabled ? why : desc}</span></span>
    </button>
  );
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-display text-2xl">Export & share</DialogTitle>
          <DialogDescription>Everything is generated in your browser. Nothing is uploaded.</DialogDescription>
        </DialogHeader>
        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">3D</p>
            <Row id="png" icon={Image} title="3D preview (PNG)" desc="Image of the current view" onClick={run("png", () => exportPng(design), "PNG downloaded")} />
            <Row id="scene" icon={Box} title="Full scene (GLB)" desc="Dress + dress form + stand" onClick={run("scene", () => exportGlb(design, "scene"), "Scene GLB downloaded")} />
            <Row id="garment" icon={Shirt} title="Garment only (GLB)" desc="Just the dress and its details" onClick={run("garment", () => exportGlb(design, "garment"), "Garment GLB downloaded")} />
            <Row id="video" icon={Film} title="Turntable video" disabled desc="" why="Not available yet: video encoding isn't supported in this version." />
          </div>
          <div className="space-y-2">
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">Illustrative pattern draft</p>
            <p className="rounded-xl bg-butter/50 p-2.5 text-[11px] leading-snug">A simplified parametric draft for standard measurements — <b>not</b> a professional, graded sewing pattern, and not traced from the 3D model.</p>
            <Row id="svg" icon={Ruler} title="Pattern draft (SVG)" desc="Vector pieces in real cm, labelled" onClick={run("svg", () => exportPatternSvg(design), "Pattern SVG downloaded")} />
            <Row id="pdf" icon={Printer} title="Print / save as PDF" desc="Opens print dialog — choose “Save as PDF”, 100% scale" onClick={run("pdf", () => printPattern(design), "Print view opened")} />
            <p className="pt-2 text-[11px] font-bold uppercase tracking-[0.18em] text-muted-foreground">Project</p>
            <Row id="json" icon={FileJson} title="Export project (JSON)" desc="Editable file to reopen later" onClick={run("json", () => exportProject(design), "Project file downloaded")} />
            <input ref={file} type="file" accept=".json,application/json" className="hidden" onChange={async (e) => {
              const f = e.target.files?.[0]; e.target.value = ""; if (!f) return;
              try { load(await importProject(f)); toast.success("Project imported"); onOpenChange(false); } catch (err) { toast.error((err as Error).message); }
            }} />
            <Row id="import" icon={FolderOpen} title="Import project" desc="Open a Magic Atelier .json file" onClick={() => file.current?.click()} />
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
