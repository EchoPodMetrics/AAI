import { useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SocialMediaConnector from "@/components/SocialMediaConnector";
import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";

export default function SocialMediaConnect() {
  useEffect(() => {
    document.title = "Connect Social Media | AmorifyAI";
    
    // Meta description
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute("content", "Connect your social media accounts for AI-powered profile creation and better matches on AmorifyAI.");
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
        <SocialMediaConnector />
      </main>

      <Footer />
      <ConciergeFloatingButton />
    </div>
  );
}