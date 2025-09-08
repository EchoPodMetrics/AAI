import { useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import VoiceConversationInterface from "@/components/VoiceConversationInterface";
import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";

export default function VoiceConversationPage() {
  useEffect(() => {
    document.title = "Voice Conversation | AmorifyAI";
    
    // Meta description
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute("content", "Have natural voice conversations with your AI dating concierge. Get personalized advice, coaching, and support through spoken dialogue on AmorifyAI.");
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
      
      <main className="pt-20 pb-8">
        <div className="container mx-auto px-4">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold mb-4">Voice Conversation</h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Have natural spoken conversations with your AI concierge for personalized dating advice and support
            </p>
          </div>
          
          <VoiceConversationInterface />
        </div>
      </main>

      <Footer />
      <ConciergeFloatingButton />
    </div>
  );
}