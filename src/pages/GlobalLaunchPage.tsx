import { useEffect } from "react";
import Header from "@/components/Header";
import { GlobalLaunchTracker } from "@/components/GlobalLaunchTracker";

function useSEO() {
  useEffect(() => {
    const title = "AmorifyAI | Global Launch Tracker - Complete Launch Checklist";
    const description = "Track and complete all critical items needed for global launch. Comprehensive checklist covering security, payments, testing, and legal compliance.";
    document.title = title;

    const metaDesc = document.querySelector('meta[name="description"]') || document.createElement("meta");
    metaDesc.setAttribute("name", "description");
    metaDesc.setAttribute("content", description);
    document.head.appendChild(metaDesc);

    const canonical = document.querySelector('link[rel="canonical"]') || document.createElement("link");
    canonical.setAttribute("rel", "canonical");
    canonical.setAttribute("href", `${window.location.origin}/global-launch`);
    document.head.appendChild(canonical);
  }, []);
}

export default function GlobalLaunchPage() {
  useSEO();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <Header />
      <main className="pt-24 pb-16">
        <GlobalLaunchTracker />
      </main>
    </div>
  );
}