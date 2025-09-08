import { useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MessagingHub from "@/components/messaging/MessagingHub";
import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";

export default function MessagesPage() {
  useEffect(() => {
    document.title = "Messages | AmorifyAI";
    
    // Meta description
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute("content", "Connect with your matches through intelligent messaging. AI-powered conversation assistance for meaningful connections.");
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
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-4xl md:text-5xl font-bold mb-8 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent text-center">
            Messages
          </h1>
          
          <MessagingHub />
        </div>
      </main>

      <Footer />
      <ConciergeFloatingButton />
    </div>
  );
}