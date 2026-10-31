import { Canvas } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ArrowRight, Scissors } from "lucide-react";
import { FabricCloth, type ClothTimeline } from "./FabricCloth";

function hasWebGL() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; }
}

export function Landing({ onEnter }: { onEnter: () => void }) {
  const timeline = useRef<ClothTimeline>({ drop: 0, exit: 0 });
  const [webgl, setWebgl] = useState(true);
  const [ready, setReady] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const label = useRef<HTMLDivElement>(null);
  const tween = useRef<gsap.core.Tween | null>(null);

  const reveal = () => {
    setReady(true);
    if (label.current) gsap.fromTo(label.current.children, { y: 28, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.09, duration: 0.8, ease: "power3.out" });
  };

  useEffect(() => {
    setWebgl(hasWebGL());
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { timeline.current.drop = 1; reveal(); return; }
    tween.current = gsap.to(timeline.current, { drop: 1.35, duration: 3.2, delay: 0.25, ease: "power1.inOut", onComplete: reveal });
    const early = setTimeout(reveal, 2300);
    return () => { tween.current?.kill(); clearTimeout(early); };
  }, []);

  const skip = () => { tween.current?.kill(); timeline.current.drop = 1.35; reveal(); };
  const start = () => {
    if (leaving) return;
    setLeaving(true);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return onEnter();
    if (label.current) gsap.to(label.current, { opacity: 0, y: -30, duration: 0.45, ease: "power2.in" });
    gsap.to(timeline.current, { exit: 1, duration: 1.1, ease: "power2.in", onComplete: onEnter });
  };

  return (
    <main className="relative h-screen w-full overflow-hidden bg-cream">
      {webgl ? (
        <div className="absolute inset-0" aria-hidden>
          <Canvas dpr={[1, 2]} camera={{ position: [0, 0, 6], fov: 38 }} gl={{ antialias: true, toneMapping: 4 }}>
            <color attach="background" args={["#f8f0e4"]} />
            <ambientLight intensity={0.35} />
            <directionalLight position={[-4, 5, 4]} intensity={2.4} color="#fff2e0" />
            <directionalLight position={[5, -2, 3]} intensity={0.6} color="#bfe0ff" />
            <Environment resolution={128}>
              <Lightformer intensity={1.4} position={[0, 3, 4]} scale={[8, 3, 1]} />
              <Lightformer intensity={0.7} color="#ffd7c4" position={[-5, 0, 2]} rotation-y={Math.PI / 2} scale={[6, 6, 1]} />
            </Environment>
            <FabricCloth timeline={timeline} />
          </Canvas>
        </div>
      ) : (
        <div className="absolute inset-0 bg-[repeating-linear-gradient(90deg,var(--coral)_0px,color-mix(in_oklab,var(--coral)_70%,white)_40px,var(--coral)_90px)]" aria-hidden />
      )}

      <header className="absolute inset-x-0 top-0 z-10 flex items-center justify-between px-8 py-6">
        <span className="flex items-center gap-2 font-display text-lg font-semibold tracking-[0.3em] text-charcoal">
          <Scissors className="h-4 w-4" /> MAGIC ATELIER
        </span>
        {!ready && <button onClick={skip} className="rounded-full glass px-4 py-2 text-sm font-medium">Skip intro</button>}
      </header>

      <div className="relative z-10 flex h-full items-center justify-center px-6">
        <div ref={label} className={`relative max-w-xl rounded-[2rem] bg-card/92 px-10 py-12 text-center shadow-float backdrop-blur-sm ${ready ? "" : "pointer-events-none opacity-0"}`}>
          <div className="pointer-events-none absolute inset-3 rounded-[1.6rem] border-2 border-dashed border-coral/50" aria-hidden />
          <p className="text-xs font-semibold uppercase tracking-[0.4em] text-coral">Magic Atelier · Digital couture</p>
          <h1 className="mt-5 font-display text-5xl font-medium leading-[1.05] text-charcoal md:text-6xl">
            Your Imagination, <em className="text-coral">Tailored.</em>
          </h1>
          <p className="mx-auto mt-5 max-w-md text-base leading-relaxed text-muted-foreground">
            Discover a playful new way to design fashion. Explore fabrics, experiment with silhouettes, and bring your ideas to life in an interactive 3D atelier.
          </p>
          <div>
            <button onClick={start} className="btn-coral mt-8 inline-flex items-center gap-2 rounded-full px-8 py-4 text-base font-semibold transition">
              Get Started <ArrowRight className="h-4 w-4" />
            </button>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">No design experience needed.</p>
        </div>
      </div>
    </main>
  );
}
