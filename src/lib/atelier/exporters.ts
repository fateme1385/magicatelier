import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { sceneRegistry } from "./registry";
import type { DesignState } from "./types";
import { buildPatternSvg } from "./sewingPattern";
import { validateDesign } from "./store";

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "design";

export function download(name: string, blob: Blob) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

export async function exportPng(d: DesignState) {
  const gl = sceneRegistry.gl; if (!gl) throw new Error("3D view not ready");
  const blob = await new Promise<Blob | null>((r) => gl.domElement.toBlob(r, "image/png"));
  if (!blob) throw new Error("Could not capture image");
  download(`${slug(d.name)}.png`, blob);
}

export async function exportGlb(d: DesignState, which: "scene" | "garment") {
  const scene = sceneRegistry.scene; if (!scene) throw new Error("3D view not ready");
  const target = which === "garment" ? scene.getObjectByName("Garment") : scene.getObjectByName("Garment")?.parent;
  if (!target) throw new Error("Nothing to export");
  const result = await new GLTFExporter().parseAsync(target, { binary: true, onlyVisible: true });
  download(`${slug(d.name)}-${which}.glb`, new Blob([result as ArrayBuffer], { type: "model/gltf-binary" }));
}

export function exportPatternSvg(d: DesignState) {
  download(`${slug(d.name)}-pattern-draft.svg`, new Blob([buildPatternSvg(d)], { type: "image/svg+xml" }));
}
export function printPattern(d: DesignState) {
  const w = window.open("", "_blank"); if (!w) throw new Error("Pop-up blocked — allow pop-ups to print");
  w.document.write(`<!doctype html><title>${slug(d.name)} pattern draft</title><style>@page{margin:8mm}body{margin:0}svg{display:block}</style>${buildPatternSvg(d)}<script>onload=()=>setTimeout(()=>print(),300)<\/script>`);
  w.document.close();
}

export function exportProject(d: DesignState) {
  download(`${slug(d.name)}.atelier.json`, new Blob([JSON.stringify({ app: "magic-atelier", design: d }, null, 2)], { type: "application/json" }));
}
export async function importProject(file: File): Promise<DesignState> {
  if (file.size > 8_000_000) throw new Error("File is too large");
  let parsed: unknown;
  try { parsed = JSON.parse(await file.text()); } catch { throw new Error("This file isn't valid JSON"); }
  const d = validateDesign((parsed as { design?: unknown })?.design ?? parsed);
  if (!d) throw new Error("This doesn't look like a Magic Atelier project");
  return d;
}
