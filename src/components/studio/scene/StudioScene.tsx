import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, OrbitControls, Html } from "@react-three/drei";
import { useEffect, useRef } from "react";
import * as THREE from "three";
import type { OrbitControls as OC } from "three-stdlib";
import { Sparkles } from "lucide-react";
import { DressForm } from "./DressForm";
import { Garment } from "./Garment";
import { useAtelier } from "@/lib/atelier/store";
import { sceneRegistry } from "@/lib/atelier/registry";
import { torsoPoint, WAIST_Y } from "@/lib/atelier/geometry";
import type { PartId } from "@/lib/atelier/types";

const TARGET = new THREE.Vector3(0, 0.12, 0);
const DIST = 2.3;
const VIEWS = {
  front: new THREE.Vector3(0, 0.35, DIST),
  back: new THREE.Vector3(0, 0.35, -DIST),
  left: new THREE.Vector3(-DIST, 0.35, 0),
  right: new THREE.Vector3(DIST, 0.35, 0),
};

function Rig() {
  const controls = useRef<OC>(null);
  const { camera, gl, scene, invalidate } = useThree();
  const view = useAtelier((s) => s.view);
  const nonce = useAtelier((s) => s.viewNonce);
  const turntable = useAtelier((s) => s.turntable);
  const goal = useRef<THREE.Vector3 | null>(null);
  useEffect(() => { sceneRegistry.gl = gl; sceneRegistry.scene = scene; sceneRegistry.invalidate = invalidate; }, [gl, scene, invalidate]);
  useEffect(() => { if (view) goal.current = VIEWS[view].clone(); }, [view, nonce]);
  useFrame((_, dt) => {
    const c = controls.current; if (!c) return;
    if (goal.current) {
      camera.position.lerp(goal.current, 1 - Math.exp(-8 * Math.min(dt, 0.05)));
      c.target.lerp(TARGET, 0.2);
      if (camera.position.distanceTo(goal.current) < 0.01) goal.current = null;
    }
    c.update();
  });
  return (
    <OrbitControls ref={controls as never} makeDefault target={TARGET} enablePan={false} enableDamping
      minDistance={0.9} maxDistance={4} minPolarAngle={0.35} maxPolarAngle={Math.PI / 1.9}
      autoRotate={turntable} autoRotateSpeed={1.4} onStart={() => (goal.current = null)} />
  );
}

const ANCHORS: Record<PartId, () => THREE.Vector3> = {
  bodice: () => torsoPoint(0.5, 0.3, 0.05),
  skirt: () => torsoPoint(0.05, 0.45, 0.16),
  sleeves: () => new THREE.Vector3(0.26, 0.6, 0.05),
  waistband: () => torsoPoint(WAIST_Y, -0.4, 0.05),
};

function Sparkle({ onAsk }: { onAsk: (p: PartId) => void }) {
  const sel = useAtelier((s) => s.selected);
  const preview = useAtelier((s) => s.preview);
  if (!sel || preview) return null;
  return (
    <Html position={ANCHORS[sel]()} center zIndexRange={[20, 0]}>
      <button onClick={() => onAsk(sel)} aria-label={`Ask the design companion about the ${sel}`}
        className="flex items-center gap-1 whitespace-nowrap rounded-full glass px-2.5 py-1 text-xs font-semibold text-foreground transition hover:scale-105">
        <Sparkles className="h-3.5 w-3.5 text-coral" /> Ask
      </button>
    </Html>
  );
}

export function StudioScene({ onAsk }: { onAsk: (p: PartId) => void }) {
  const bg = useAtelier((s) => s.background);
  const grid = useAtelier((s) => s.grid);
  const select = useAtelier((s) => s.select);
  return (
    <Canvas shadows dpr={[1, 2]} camera={{ position: VIEWS.front.toArray(), fov: 32 }}
      gl={{ preserveDrawingBuffer: true, antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.05 }}
      onPointerMissed={() => select(null)}
      onCreated={({ gl }) => gl.domElement.parentElement?.parentElement?.setAttribute("data-scene-ready", "true")}>
      <color attach="background" args={[bg]} />
      <fog attach="fog" args={[bg, 4, 9]} />
      <hemisphereLight args={["#fff6ea", "#e8cdb8", 0.55]} />
      <directionalLight position={[2.2, 3.2, 2.4]} intensity={2.1} color="#fff1e0" castShadow shadow-mapSize={[2048, 2048]} shadow-bias={-0.0004} shadow-normalBias={0.02}
        shadow-camera-left={-1.2} shadow-camera-right={1.2} shadow-camera-top={1.5} shadow-camera-bottom={-1.2} />
      <directionalLight position={[-2.5, 1.5, -1.5]} intensity={0.9} color="#cfe3ff" />
      <spotLight position={[0, 2.5, -2.5]} intensity={6} angle={0.5} penumbra={1} color="#ffd9c7" />
      <Environment resolution={256}>
        <Lightformer intensity={1.6} position={[0, 4, 1]} scale={[6, 6, 1]} rotation-x={Math.PI / 2} />
        <Lightformer intensity={1.1} color="#ffe2cf" position={[-4, 1, 1]} rotation-y={Math.PI / 2} scale={[8, 2, 1]} />
        <Lightformer intensity={0.9} color="#d6f0e6" position={[4, 1, -1]} rotation-y={-Math.PI / 2} scale={[8, 2, 1]} />
      </Environment>
      <group position={[0, 0, 0]}>
        <DressForm />
        <Garment />
      </group>
      <mesh rotation-x={-Math.PI / 2} position={[0, -0.94, 0]} receiveShadow>
        <circleGeometry args={[6, 64]} />
        <meshStandardMaterial color={bg} roughness={1} />
      </mesh>
      <ContactShadows position={[0, -0.935, 0]} opacity={0.45} scale={3} blur={2.4} far={1.2} />
      {grid && <gridHelper args={[4, 40, "#d9a38f", "#e7d6c6"]} position={[0, -0.93, 0]} />}
      <Sparkle onAsk={onAsk} />
      <Rig />
    </Canvas>
  );
}
