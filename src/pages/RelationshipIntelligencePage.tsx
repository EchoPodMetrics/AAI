import { useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import RelationshipIntelligenceHub from "@/components/RelationshipIntelligenceHub";
import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";

export default function RelationshipIntelligencePage() {
  useEffect(() => {
    document.title = "Relationship Intelligence | AmorifyAI";
    
    // Meta description
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute("content", "AI-powered relationship guidance based on psychology research. Learn meaningful questions, identify red flags, and build healthy connections on AmorifyAI.");
    document.head.appendChild(meta);
    
    // Canonical
    let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      document.head.appendChild(link);
    }
    link.setAttribute("href", window.location.href);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
      <Header />
      
      <main className="pt-20">
        <RelationshipIntelligenceHub />
      </main>

      <Footer />
      <ConciergeFloatingButton />
    </div>
  );
}