import { PersonStanding, Shirt, Ruler, Layers3, Palette, Gem, Wand2, History } from "lucide-react";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

export type ToolId = "mannequin" | "garments" | "shape" | "fabrics" | "colors" | "details" | "creative" | "layers";
export const TOOLS: { id: ToolId; label: string; icon: typeof Shirt; tip: string }[] = [
  { id: "mannequin", label: "Mannequin", icon: PersonStanding, tip: "Views, background and turntable" },
  { id: "garments", label: "Garments", icon: Shirt, tip: "Choose what you're designing" },
  { id: "shape", label: "Shape & Cut", icon: Ruler, tip: "Sleeves, neckline, length, silhouette" },
  { id: "fabrics", label: "Fabrics", icon: Layers3, tip: "Fabric library and uploads" },
  { id: "colors", label: "Colors & Patterns", icon: Palette, tip: "Swatches, palettes and prints" },
  { id: "details", label: "Details", icon: Gem, tip: "Bows, buttons, belts, pockets, trims" },
  { id: "creative", label: "Creative Tools", icon: Wand2, tip: "Surprise me and quick styling" },
  { id: "layers", label: "Layers & History", icon: History, tip: "Parts, history and saved project" },
];

export function ToolRail({ active, onChange }: { active: ToolId; onChange: (t: ToolId) => void }) {
  return (
    <TooltipProvider delayDuration={200}>
      <nav aria-label="Design tools" className="glass flex w-[76px] shrink-0 flex-col items-center gap-1 rounded-none border-y-0 border-l-0 py-3">
        {TOOLS.map((t) => (
          <Tooltip key={t.id}>
            <TooltipTrigger asChild>
              <button onClick={() => onChange(t.id)} aria-pressed={active === t.id}
                className={cn("flex w-[64px] flex-col items-center gap-1 rounded-xl px-1 py-2 text-[10px] font-semibold leading-tight transition",
                  active === t.id ? "bg-coral text-primary-foreground shadow-soft" : "text-foreground hover:bg-muted")}>
                <t.icon className="h-5 w-5" />
                <span className="text-center">{t.label}</span>
              </button>
            </TooltipTrigger>
            <TooltipContent side="right">{t.tip}</TooltipContent>
          </Tooltip>
        ))}
      </nav>
    </TooltipProvider>
  );
}
