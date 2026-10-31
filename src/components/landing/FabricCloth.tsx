import { useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { drawPattern, drawWeave } from "@/lib/atelier/patterns";
import { getWeaveBump } from "@/components/studio/scene/useFabric";

export interface ClothTimeline { drop: number; exit: number; }

const SEG_X = 120, SEG_Y = 90;
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
// damped settle: overshoots slightly then rests, like heavy silk landing
const settle = (t: number) => (t >= 1 ? 1 : 1 - Math.exp(-5.5 * t) * Math.cos(6.5 * t) * (1 - t));
const easeIn = (t: number) => t * t * t;

/** Authored cloth drape: layered fold fields + per-row lag, normals recomputed every frame. */
export function FabricCloth({ timeline }: { timeline: React.MutableRefObject<ClothTimeline> }) {
  const { viewport } = useThree();
  const W = viewport.width * 1.12, H = viewport.height * 1.15;
  const geo = useMemo(() => new THREE.PlaneGeometry(1, 1, SEG_X, SEG_Y), []);
  const base = useMemo(() => Float32Array.from(geo.attributes.position.array), [geo]);

  const material = useMemo(() => {
    const s = 1024, c = document.createElement("canvas"); c.width = c.height = s;
    const ctx = c.getContext("2d")!;
    drawPattern(ctx, s, "floralLarge", "#e7826a", "#f09a80");
    drawWeave(ctx, s, 0.035);
    const map = new THREE.CanvasTexture(c);
    map.colorSpace = THREE.SRGBColorSpace; map.wrapS = map.wrapT = THREE.RepeatWrapping; map.repeat.set(3, 2.2); map.anisotropy = 8;
    const bump = getWeaveBump().clone(); bump.repeat.set(160, 120); bump.needsUpdate = true;
    return new THREE.MeshPhysicalMaterial({
      map, bumpMap: bump, bumpScale: 0.5, roughness: 0.42, sheen: 1, sheenRoughness: 0.35,
      sheenColor: new THREE.Color("#ffe0c8"), side: THREE.DoubleSide, clearcoat: 0.08,
    });
  }, []);

  const mesh = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const { drop, exit } = timeline.current;
    const time = clock.elapsedTime;
    const pos = geo.attributes.position as THREE.BufferAttribute;
    const arr = pos.array as Float32Array;
    for (let i = 0; i < arr.length; i += 3) {
      const u = base[i], v = base[i + 1] + 0.5; // u -0.5..0.5, v 0 bottom .. 1 top
      // bottom edge leads the fall; top rows trail → unfurling
      const local = clamp01((drop - (1 - v) * 0.0 - v * 0.22) / 0.78);
      const s = settle(local);
      const motion = Math.max(0, 1 - local) ** 1.4; // energy that decays as it lands
      const gather = 0.55 + 0.45 * Math.min(1, s);
      const e = easeIn(clamp01((exit - (1 - v) * 0.25) / 0.75));

      let x = u * W * gather * (1 - 0.35 * e);
      let y = (v - 0.5) * H + (1 - s) * H * 1.35 + e * H * 1.5;
      const hang = (1 - v) ** 0.6;
      let z =
        0.16 * Math.sin(u * Math.PI * 9 + 0.6 * Math.sin(v * 3)) * (0.25 + hang) + // vertical drape folds
        0.32 * Math.sin(u * Math.PI * 2.1 + v * 1.7 + 0.4) * (0.4 + 0.6 * hang) + // big swag
        0.06 * Math.sin(u * 23 + v * 4) * hang +
        motion * 0.9 * Math.sin(u * 7 + v * 9 - time * 7) * (0.3 + hang) +
        e * 0.9 * Math.sin(u * 8 + v * 6 - time * 9) +
        0.018 * Math.sin(time * 1.3 + u * 5 + v * 3); // breeze
      z -= (1 - gather) * 0.8 * Math.abs(Math.sin(u * 30));
      x += 0.05 * Math.sin(v * 5 + time * 0.8) * hang;
      arr[i] = x; arr[i + 1] = y; arr[i + 2] = z;
    }
    pos.needsUpdate = true;
    geo.computeVertexNormals();
  });

  return <mesh ref={mesh} geometry={geo} material={material} />;
}
