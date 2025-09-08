import { useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TrendingContentHub from "@/components/TrendingContentHub";
import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";

export default function TrendingPage() {
  useEffect(() => {
    document.title = "Trending Now | AmorifyAI";
    
    // Meta description
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute("content", "Discover the hottest dating trends, products, and lifestyle recommendations curated by your AI concierge. Stay ahead with real-time trending content.");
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
      
      <main className="pt-20 pb-12">
        <div className="container mx-auto px-4 max-w-7xl">
          <TrendingContentHub />
        </div>
      </main>

      <Footer />
      <ConciergeFloatingButton context="trending" />
    </div>
  );
}