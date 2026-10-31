import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { PartMaterial } from "@/lib/atelier/types";
import { drawPattern, drawWeave } from "@/lib/atelier/patterns";

let weaveBump: THREE.CanvasTexture | null = null;
export function getWeaveBump() {
  if (weaveBump) return weaveBump;
  const s = 128, c = document.createElement("canvas"); c.width = c.height = s;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#808080"; ctx.fillRect(0, 0, s, s);
  for (let y = 0; y < s; y += 4) for (let x = 0; x < s; x += 4) {
    const over = ((x + y) / 4) % 2 === 0;
    ctx.fillStyle = over ? "#a8a8a8" : "#606060"; ctx.fillRect(x, y, 4, 2);
    ctx.fillStyle = over ? "#5a5a5a" : "#b0b0b0"; ctx.fillRect(x, y + 2, 2, 2);
  }
  weaveBump = new THREE.CanvasTexture(c);
  weaveBump.wrapS = weaveBump.wrapT = THREE.RepeatWrapping;
  weaveBump.repeat.set(40, 40);
  return weaveBump;
}

/** Physically based fabric material driven by editor state. */
export function useFabric(m: PartMaterial, selected: boolean) {
  const material = useMemo(() => new THREE.MeshPhysicalMaterial({ side: THREE.DoubleSide }), []);

  const map = useMemo(() => {
    const s = 512, c = document.createElement("canvas"); c.width = c.height = s;
    const ctx = c.getContext("2d")!;
    drawPattern(ctx, s, m.pattern, m.color, m.patternColor);
    drawWeave(ctx, s, 0.04);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8;
    return t;
  }, [m.pattern, m.color, m.patternColor]);

  const upload = useMemo(() => {
    if (!m.textureUrl) return null;
    const t = new THREE.TextureLoader().load(m.textureUrl);
    t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }, [m.textureUrl]);

  useEffect(() => () => map.dispose(), [map]);
  useEffect(() => () => upload?.dispose(), [upload]);

  const tex = upload ?? map;
  const rep = 1 / (0.14 * m.patternScale);
  tex.repeat.set(rep, rep);
  tex.center.set(0.5, 0.5);
  tex.rotation = (m.patternRotation * Math.PI) / 180;
  const bump = getWeaveBump();

  material.map = tex;
  material.color.set("#ffffff");
  material.roughness = m.roughness;
  material.sheen = m.sheen;
  material.sheenRoughness = 1 - m.sheen * 0.6;
  material.sheenColor.set(m.patternColor).lerp(new THREE.Color("#ffffff"), 0.5);
  material.bumpMap = bump;
  material.bumpScale = 0.6;
  material.opacity = m.opacity;
  material.transparent = m.opacity < 1;
  material.depthWrite = m.opacity >= 1;
  material.emissive.set(selected ? "#ff8a6a" : "#000000");
  material.emissiveIntensity = selected ? 0.12 : 0;
  material.needsUpdate = true;
  return material;
}
