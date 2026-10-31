export interface Fabric {
  id: string; name: string; family: "Natural" | "Luxe" | "Sheer" | "Textured";
  roughness: number; sheen: number; opacity: number; swatch: string; note: string;
}
export const FABRICS: Fabric[] = [
  { id: "cotton", name: "Cotton Poplin", family: "Natural", roughness: 0.8, sheen: 0.3, opacity: 1, swatch: "#f3e7d6", note: "Crisp, matte, everyday" },
  { id: "linen", name: "Washed Linen", family: "Natural", roughness: 0.95, sheen: 0.15, opacity: 1, swatch: "#d9cdb5", note: "Dry hand, relaxed" },
  { id: "satin", name: "Silk Satin", family: "Luxe", roughness: 0.3, sheen: 0.95, opacity: 1, swatch: "#f2c9b8", note: "Liquid sheen" },
  { id: "velvet", name: "Velvet", family: "Luxe", roughness: 0.9, sheen: 1, opacity: 1, swatch: "#7a2f3b", note: "Deep pile glow" },
  { id: "chiffon", name: "Chiffon", family: "Sheer", roughness: 0.6, sheen: 0.5, opacity: 0.72, swatch: "#dfe9f5", note: "Light and airy" },
  { id: "organza", name: "Organza", family: "Sheer", roughness: 0.35, sheen: 0.8, opacity: 0.55, swatch: "#f7f1e3", note: "Crisp transparency" },
  { id: "denim", name: "Denim", family: "Textured", roughness: 0.95, sheen: 0.1, opacity: 1, swatch: "#4b6a8f", note: "Sturdy twill" },
  { id: "tweed", name: "Bouclé Tweed", family: "Textured", roughness: 1, sheen: 0.2, opacity: 1, swatch: "#c9b2a6", note: "Nubby, tailored" },
];

export const PALETTES: { name: string; colors: string[] }[] = [
  { name: "Riviera", colors: ["#e98a6f", "#f4d58d", "#a8dcc4", "#9cc7e8", "#fbf3e6"] },
  { name: "Orchard", colors: ["#c8553d", "#f28f3b", "#ffd5c2", "#588b8b", "#2d3047"] },
  { name: "Pastel Atelier", colors: ["#f6c6c7", "#fbe7a1", "#c9e4de", "#c6def1", "#dbcdf0"] },
  { name: "Evening", colors: ["#1f2233", "#7a2f3b", "#b08d57", "#e9e1d4", "#3d5a6c"] },
];
export const SOLIDS = ["#fbf3e6", "#f2e1c9", "#e98a6f", "#d9534f", "#f4d58d", "#a8dcc4", "#5aa58a", "#9cc7e8", "#3d6fa8", "#c7b8e8", "#7a2f3b", "#2b2b2e"];
