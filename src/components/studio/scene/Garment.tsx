import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { ThreeEvent } from "@react-three/fiber";
import { useAtelier } from "@/lib/atelier/store";
import type { PartId, Detail } from "@/lib/atelier/types";
import {
  bodiceGeometry, skirtGeometry, sleeveGeometry, bandGeometry, necklineCurve, hemCurve,
  pocketGeometry, torsoPoint, WAIST_Y, skirtPoint,
} from "@/lib/atelier/geometry";
import { useFabric } from "./useFabric";

function useDispose(g: THREE.BufferGeometry | null) { useEffect(() => () => g?.dispose(), [g]); }

export function Garment() {
  const shape = useAtelier((s) => s.design.shape);
  const materials = useAtelier((s) => s.design.materials);
  const details = useAtelier((s) => s.design.details);
  const selected = useAtelier((s) => s.selected);
  const select = useAtelier((s) => s.select);

  const bodice = useMemo(() => bodiceGeometry(shape), [shape.neckline]);
  const skirt = useMemo(() => skirtGeometry(shape), [shape.skirtLength, shape.silhouette]);
  const sleeveL = useMemo(() => sleeveGeometry(shape, -1), [shape.sleeveStyle, shape.sleeveLength]);
  const sleeveR = useMemo(() => sleeveGeometry(shape, 1), [shape.sleeveStyle, shape.sleeveLength]);
  const band = useMemo(() => bandGeometry(WAIST_Y - 0.018, WAIST_Y + 0.02, 0.011), []);
  const neckPiping = useMemo(() => new THREE.TubeGeometry(necklineCurve(shape), 240, 0.0035, 8, true), [shape.neckline]);
  const hemPiping = useMemo(() => new THREE.TubeGeometry(hemCurve(shape), 300, 0.004, 8, true), [shape.skirtLength, shape.silhouette]);
  [bodice, skirt, sleeveL, sleeveR, neckPiping, hemPiping].forEach(useDispose);

  const mBodice = useFabric(materials.bodice, selected === "bodice");
  const mSleeves = useFabric(materials.sleeves, selected === "sleeves");
  const mSkirt = useFabric(materials.skirt, selected === "skirt");
  const mBand = useFabric(materials.waistband, selected === "waistband");

  const pick = (p: PartId) => (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); select(p); };
  const hover = (on: boolean) => () => { document.body.style.cursor = on ? "pointer" : ""; };
  const common = (p: PartId) => ({ onClick: pick(p), onPointerOver: hover(true), onPointerOut: hover(false), castShadow: true, receiveShadow: true });

  return (
    <group name="Garment">
      <mesh name="Bodice" geometry={bodice} material={mBodice} {...common("bodice")} />
      <mesh name="NecklinePiping" geometry={neckPiping} material={mBodice} {...common("bodice")} />
      <mesh name="Skirt" geometry={skirt} material={mSkirt} {...common("skirt")} />
      <mesh name="HemPiping" geometry={hemPiping} material={mSkirt} {...common("skirt")} />
      <mesh name="Waistband" geometry={band} material={mBand} {...common("waistband")} />
      {sleeveL && <mesh name="SleeveLeft" geometry={sleeveL} material={mSleeves} {...common("sleeves")} />}
      {sleeveR && <mesh name="SleeveRight" geometry={sleeveR} material={mSleeves} {...common("sleeves")} />}
      {details.map((d) => <DetailMesh key={d.id} d={d} />)}
    </group>
  );
}

function DetailMesh({ d }: { d: Detail }) {
  const shape = useAtelier((s) => s.design.shape);
  const selectDetail = useAtelier((s) => s.selectDetail);
  const sel = useAtelier((s) => s.selectedDetail === d.id);
  const mat = useMemo(() => new THREE.MeshPhysicalMaterial({ roughness: 0.4, sheen: 0.8, side: THREE.DoubleSide }), []);
  mat.color.set(d.color);
  mat.emissive.set(sel ? "#ff8a6a" : "#000"); mat.emissiveIntensity = sel ? 0.25 : 0;
  const onClick = (e: ThreeEvent<MouseEvent>) => { e.stopPropagation(); selectDetail(d.id); };

  const front = torsoPoint(WAIST_Y, 0, 0.016);
  const geo = useMemo(() => {
    if (d.type === "belt") return bandGeometry(WAIST_Y - 0.03, WAIST_Y + 0.03, 0.015);
    if (d.type === "trim") {
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < 300; i++) { const p = skirtPoint(shape, i / 300, 0.985, 0.006); p.y += 0.006 * Math.sin(i * 0.9); pts.push(p); }
      return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 600, 0.007, 8, true);
    }
    return null;
  }, [d.type, shape.skirtLength, shape.silhouette]);
  const pockets = useMemo(() => d.type === "pocket" ? [pocketGeometry(shape, 1), pocketGeometry(shape, -1)] : [], [d.type, shape.skirtLength, shape.silhouette]);
  const buttons = useMemo(() => {
    if (d.type !== "buttons") return [];
    const g = new THREE.LatheGeometry([[0, 0.004], [0.006, 0.0038], [0.0085, 0.002], [0.009, 0], [0, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 24);
    g.rotateX(Math.PI / 2);
    return [0.31, 0.37, 0.43, 0.5].map((y) => ({ g, p: torsoPoint(y, 0, 0.012) }));
  }, [d.type]);

  if (geo) return <mesh geometry={geo} material={mat} onClick={onClick} castShadow />;
  if (d.type === "pocket") return <>{pockets.map((g, i) => <mesh key={i} geometry={g} material={mat} onClick={onClick} castShadow />)}</>;
  if (d.type === "buttons") return <>{buttons.map((b, i) => <mesh key={i} geometry={b.g} position={b.p} material={mat} onClick={onClick} castShadow />)}</>;
  // bow
  return (
    <group position={[front.x, front.y, front.z + 0.004]} onClick={onClick}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[s * 0.034, 0.004, 0]} rotation={[0, 0, s * -0.25]} scale={[1.25, 0.75, 0.38]} material={mat} castShadow>
          <torusGeometry args={[0.024, 0.009, 16, 40]} />
        </mesh>
      ))}
      {[-1, 1].map((s) => (
        <mesh key={`t${s}`} position={[s * 0.016, -0.04, 0.002]} rotation={[0, 0, s * 0.35]} scale={[1, 1, 0.3]} material={mat} castShadow>
          <capsuleGeometry args={[0.008, 0.06, 6, 12]} />
        </mesh>
      ))}
      <mesh scale={[1, 1.15, 0.6]} material={mat} castShadow><sphereGeometry args={[0.013, 20, 16]} /></mesh>
    </group>
  );
}
