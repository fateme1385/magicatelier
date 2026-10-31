export type PartId = "bodice" | "sleeves" | "skirt" | "waistband";
export const PARTS: { id: PartId; label: string }[] = [
  { id: "bodice", label: "Bodice" },
  { id: "sleeves", label: "Sleeves" },
  { id: "skirt", label: "Skirt" },
  { id: "waistband", label: "Waistline" },
];

export type PatternId =
  | "solid" | "dots" | "stripes" | "gingham" | "plaid"
  | "floralSmall" | "floralLarge" | "geometric" | "abstract";

export interface PartMaterial {
  color: string;
  pattern: PatternId;
  patternColor: string;
  patternScale: number; // 0.5 - 3
  patternRotation: number; // degrees
  roughness: number;
  sheen: number; // shininess 0-1
  opacity: number;
  fabricId: string;
  textureUrl?: string; // uploaded image data URL
}

export type SleeveStyle = "none" | "cap" | "puff" | "fitted";
export type SleeveLength = "short" | "elbow" | "long";
export type Neckline = "round" | "vneck" | "square" | "boat";
export type Silhouette = "aline" | "pencil" | "full";

export interface DressShape {
  sleeveStyle: SleeveStyle;
  sleeveLength: SleeveLength;
  neckline: Neckline;
  skirtLength: number; // 0 (mini) .. 1 (maxi)
  silhouette: Silhouette;
}

export type DetailType = "bow" | "buttons" | "belt" | "pocket" | "trim";
export interface Detail { id: string; type: DetailType; color: string; }

export interface DesignState {
  version: 1;
  name: string;
  shape: DressShape;
  materials: Record<PartId, PartMaterial>;
  details: Detail[];
}
