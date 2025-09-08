import { useEffect } from "react";
import Header from "@/components/Header";
import { SafetyModerationPolicy } from "@/components/SafetyModerationPolicy";

function useSEO() {
  useEffect(() => {
    const title = "AmorifyAI | Safety & Community Guidelines - Safe Dating Environment";
    const description = "Learn about AmorifyAI's safety measures, community guidelines, and moderation policies. We prioritize user safety with 24/7 monitoring and zero tolerance for inappropriate behavior.";
    document.title = title;

    const metaDesc = document.querySelector('meta[name="description"]') || document.createElement("meta");
    metaDesc.setAttribute("name", "description");
    metaDesc.setAttribute("content", description);
    document.head.appendChild(metaDesc);

    const canonical = document.querySelector('link[rel="canonical"]') || document.createElement("link");
    canonical.setAttribute("rel", "canonical");
    canonical.setAttribute("href", `${window.location.origin}/safety`);
    document.head.appendChild(canonical);
  }, []);
}

export default function SafetyPage() {
  useSEO();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <Header />
      <main className="container mx-auto px-4 pt-24 pb-16">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            Safety & Community Guidelines
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Your safety is our top priority. Learn about our community standards and 
            the measures we take to ensure a safe, respectful dating environment.
          </p>
        </div>
        
        <SafetyModerationPolicy />
      </main>
    </div>
  );
}