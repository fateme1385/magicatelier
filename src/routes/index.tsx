import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Toaster } from "@/components/ui/sonner";
import { Landing } from "@/components/landing/Landing";
import { Studio } from "@/components/studio/Studio";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Magic Atelier — Your Imagination, Tailored" },
      { name: "description", content: "Design dresses on a 3D tailor's dress form: fabrics, prints, silhouettes, and printable pattern drafts." },
      { property: "og:title", content: "Magic Atelier — 3D Fashion Design Studio" },
      { property: "og:description", content: "A playful interactive 3D atelier for designing clothing. No design experience needed." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [stage, setStage] = useState<"landing" | "studio">(() =>
    typeof window !== "undefined" && new URLSearchParams(window.location.search).has("studio") ? "studio" : "landing");
  return (
    <>
      {stage === "landing" ? <Landing onEnter={() => setStage("studio")} /> : <Studio />}
      <Toaster position="top-center" />
    </>
  );
}
