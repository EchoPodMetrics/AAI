import { useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SmartNotificationSystem from "@/components/SmartNotificationSystem";
import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";

export default function NotificationSystemPage() {
  useEffect(() => {
    document.title = "Smart Notifications | AmorifyAI";
    
    // Meta description
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute("content", "Stay connected with real-time notifications for matches, likes, messages, and dating activity with smart notification management and preferences.");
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
        <SmartNotificationSystem />
      </main>

      <Footer />
      <ConciergeFloatingButton />
    </div>
  );
}