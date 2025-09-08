import { useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SocialMediaAnalysisHub from "@/components/SocialMediaAnalysisHub";
import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";

export default function SocialMediaAnalysisPage() {
  useEffect(() => {
    document.title = "Social Media Intelligence | AmorifyAI";
    
    // Meta description
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute("content", "Connect your social media platforms to get AI-powered insights, personality analysis, and optimize your dating profile with authentic social data and compatibility factors.");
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
        <SocialMediaAnalysisHub />
      </main>

      <Footer />
      <ConciergeFloatingButton />
    </div>
  );
}