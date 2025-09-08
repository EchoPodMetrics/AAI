import { useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProfileOptimizationHub from "@/components/ProfileOptimizationHub";
import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";

export default function ProfileOptimizationPage() {
  useEffect(() => {
    document.title = "Profile Optimization | AmorifyAI";
    
    // Meta description
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute("content", "Get AI-powered insights to optimize your dating profile for maximum engagement and authentic connections with detailed analysis and actionable suggestions.");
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
        <ProfileOptimizationHub />
      </main>

      <Footer />
      <ConciergeFloatingButton />
    </div>
  );
}