import { useEffect } from "react";
import Header from "@/components/Header";
import { LaunchReadinessChecker } from "@/components/LaunchReadinessChecker";

function useSEO() {
  useEffect(() => {
    const title = "AmorifyAI | Launch Readiness - Prepare for Love";
    const description = "Check your profile completeness and verification status. Ensure you're ready to start finding meaningful connections on AmorifyAI.";
    document.title = title;

    const metaDesc = document.querySelector('meta[name="description"]') || document.createElement("meta");
    metaDesc.setAttribute("name", "description");
    metaDesc.setAttribute("content", description);
    document.head.appendChild(metaDesc);

    const canonical = document.querySelector('link[rel="canonical"]') || document.createElement("link");
    canonical.setAttribute("rel", "canonical");
    canonical.setAttribute("href", `${window.location.origin}/launch-readiness`);
    document.head.appendChild(canonical);
  }, []);
}

export default function LaunchReadinessPage() {
  useSEO();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <Header />
      <main className="container mx-auto px-4 pt-24 pb-16">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            Launch Readiness Check
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Make sure you're fully prepared to start your journey. Complete all essential steps 
            to maximize your chances of finding meaningful connections.
          </p>
        </div>
        
        <LaunchReadinessChecker />
      </main>
    </div>
  );
}