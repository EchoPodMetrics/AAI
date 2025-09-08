import { useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ConfidenceAffirmationsHub from "@/components/ConfidenceAffirmationsHub";
import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";

export default function ConfidenceAffirmationsPage() {
  useEffect(() => {
    document.title = "Confidence Affirmations | AmorifyAI";
    
    // Meta description
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute("content", "Receive personalized confidence-building affirmations throughout your day. Psychology-based motivation to boost your dating success on AmorifyAI.");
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
        <ConfidenceAffirmationsHub />
      </main>

      <Footer />
      <ConciergeFloatingButton />
    </div>
  );
}