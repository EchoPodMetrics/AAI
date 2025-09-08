import { useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ConciergePersonalAssistantHub from "@/components/ConciergePersonalAssistantHub";
import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";

export default function PersonalAssistantPage() {
  useEffect(() => {
    document.title = "AI Personal Assistant | AmorifyAI";
    
    // Meta description
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute("content", "Your AI-powered personal dating assistant. Get coaching, date planning, profile optimization, and relationship insights with AmorifyAI's intelligent concierge.");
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
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-4">
              AI Personal Assistant
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Your intelligent dating concierge for personalized coaching, 
              strategic planning, and relationship success.
            </p>
          </div>
          
          <ConciergePersonalAssistantHub />
        </div>
      </main>

      <Footer />
      <ConciergeFloatingButton context="personal-assistant" />
    </div>
  );
}