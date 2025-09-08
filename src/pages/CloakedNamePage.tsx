import { useEffect } from "react";
import Header from "@/components/Header";
import { CloakedNameSelector } from "@/components/CloakedNameSelector";

function useSEO() {
  useEffect(() => {
    const title = "AmorifyAI | Choose Your Anonymous Identity";
    const description = "Select a cloaked name to protect your privacy while connecting with potential matches. Your real identity stays hidden until you decide to meet.";
    document.title = title;

    const metaDesc = document.querySelector('meta[name="description"]') || document.createElement("meta");
    metaDesc.setAttribute("name", "description");
    metaDesc.setAttribute("content", description);
    document.head.appendChild(metaDesc);

    const canonical = document.querySelector('link[rel="canonical"]') || document.createElement("link");
    canonical.setAttribute("rel", "canonical");
    canonical.setAttribute("href", `${window.location.origin}/cloaked-name`);
    document.head.appendChild(canonical);
  }, []);
}

export default function CloakedNamePage() {
  useSEO();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <Header />
      <main className="container mx-auto px-4 pt-24 pb-16">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            Choose Your Anonymous Identity
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Like "Love is Blind," we believe connection comes before appearance. 
            Choose a name that represents who you are while keeping your real identity protected.
          </p>
        </div>
        
        <CloakedNameSelector />
      </main>
    </div>
  );
}