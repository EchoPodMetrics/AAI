import { useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import DatePlanningHub from "@/components/DatePlanningHub";
import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";

export default function DatePlanningPage() {
  useEffect(() => {
    document.title = "AI Date Planning | AmorifyAI";
    
    // Meta description
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute("content", "Get personalized date plans with AI-powered venue recommendations, booking assistance, timeline planning, and conversation starters for perfect dates.");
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
        <DatePlanningHub />
      </main>

      <Footer />
      <ConciergeFloatingButton />
    </div>
  );
}