import { useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AppLinkingHub from "@/components/AppLinkingHub";
import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";

export default function AppLinkingPage() {
  useEffect(() => {
    document.title = "Connect Your Apps | AmorifyAI";
    
    // Meta description
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute("content", "Connect your favorite apps and platforms to AmorifyAI for enhanced profile creation and better compatibility matching.");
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
        <AppLinkingHub />
      </main>

      <Footer />
      <ConciergeFloatingButton />
    </div>
  );
}