import { useMemo } from "react";
import * as THREE from "three";
import { torsoGeometry, torsoLine, torsoPoint } from "@/lib/atelier/geometry";
import { getWeaveBump } from "./useFabric";

/**
 * Tailor's dress form built from a measured parametric torso surface.
 * To swap in a professional scanned GLB, see src/components/studio/scene/README.md.
 */
export function DressForm() {
  const torso = useMemo(() => torsoGeometry(), []);
  const linen = useMemo(() => {
    const m = new THREE.MeshPhysicalMaterial({ color: "#e6d8c3", roughness: 0.92, sheen: 0.6, sheenColor: new THREE.Color("#fff6e8"), sheenRoughness: 0.8 });
    m.bumpMap = getWeaveBump(); m.bumpScale = 1.2; return m;
  }, []);
  const walnut = useMemo(() => new THREE.MeshPhysicalMaterial({ color: "#6b4329", roughness: 0.38, clearcoat: 0.6, clearcoatRoughness: 0.3 }), []);
  const brass = useMemo(() => new THREE.MeshStandardMaterial({ color: "#c9a26b", metalness: 1, roughness: 0.28 }), []);
  const seamMat = useMemo(() => new THREE.MeshStandardMaterial({ color: "#8c7458", roughness: 0.9 }), []);

  const seams = useMemo(() => {
    const out: THREE.BufferGeometry[] = [];
    for (const t of [0, Math.PI, 0.62, -0.62, 2.55, -2.55]) out.push(new THREE.TubeGeometry(torsoLine((s) => [0.01 + s * 0.69, t]), 80, 0.0016, 6));
    for (const y of [0.27, 0.485, 0.08]) out.push(new THREE.TubeGeometry(torsoLine((s) => [y, s * Math.PI * 2], 0.0015, 120), 160, 0.0013, 6, true));
    return out;
  }, []);

  const lathe = (pts: [number, number][]) => new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 64);
  const neckCap = useMemo(() => lathe([[0, 0.835], [0.03, 0.834], [0.05, 0.828], [0.056, 0.818], [0.054, 0.8], [0.046, 0.796], [0, 0.796]]), []);
  const knob = useMemo(() => lathe([[0, 0.865], [0.012, 0.862], [0.016, 0.852], [0.01, 0.84], [0.008, 0.834], [0, 0.834]]), []);
  const baseCap = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 96; i++) pts.push(torsoPoint(0.004, (i / 96) * Math.PI * 2, 0.002));
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 160, 0.009, 10, true);
  }, []);
  const bottom = useMemo(() => {
    const shape = new THREE.Shape();
    for (let i = 0; i <= 96; i++) { const p = torsoPoint(0.0, (i / 96) * Math.PI * 2); if (i === 0) shape.moveTo(p.x, p.z); else shape.lineTo(p.x, p.z); }
    const g = new THREE.ShapeGeometry(shape); g.rotateX(Math.PI / 2); return g;
  }, []);
  const pole = useMemo(() => lathe([[0.016, 0], [0.016, -0.42], [0.024, -0.43], [0.026, -0.47], [0.02, -0.48], [0.019, -0.86], [0.04, -0.87], [0.05, -0.9], [0, -0.905]]), []);
  const legs = useMemo(() => [0, 1, 2].map((i) => {
    const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
    const c = new THREE.CubicBezierCurve3(
      new THREE.Vector3(0, -0.88, 0),
      new THREE.Vector3(Math.sin(a) * 0.12, -0.9, Math.cos(a) * 0.12),
      new THREE.Vector3(Math.sin(a) * 0.26, -0.92, Math.cos(a) * 0.26),
      new THREE.Vector3(Math.sin(a) * 0.32, -0.925, Math.cos(a) * 0.32),
    );
    return { geo: new THREE.TubeGeometry(c, 32, 0.011, 12), foot: new THREE.Vector3(Math.sin(a) * 0.32, -0.935, Math.cos(a) * 0.32) };
  }), []);

  return (
    <group name="DressForm">
      <mesh geometry={torso} material={linen} castShadow receiveShadow name="Torso" />
      {seams.map((g, i) => <mesh key={i} geometry={g} material={seamMat} />)}
      <mesh geometry={neckCap} material={walnut} castShadow />
      <mesh geometry={knob} material={brass} castShadow />
      <mesh geometry={baseCap} material={walnut} castShadow />
      <mesh geometry={bottom} material={walnut} />
      <mesh geometry={pole} material={brass} castShadow />
      {legs.map((l, i) => (
        <group key={i}>
          <mesh geometry={l.geo} material={walnut} castShadow />
          <mesh position={l.foot} material={brass} castShadow><sphereGeometry args={[0.014, 16, 12]} /></mesh>
        </group>
      ))}
    </group>
  );
}
