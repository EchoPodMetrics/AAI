import Header from "@/components/Header";
import Footer from "@/components/Footer";
import MessagingHub from "@/components/messaging/MessagingHub";
import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";
import { SEOHead } from "@/components/SEOHead";

export default function MessagesPageEnhanced() {
  return (
    <>
      <SEOHead
        title="Messages - Connect with Your Matches"
        description="Chat with your matches in real-time. Build meaningful connections through our secure messaging platform."
        keywords="dating messages, chat, real-time messaging, matches, conversations"
      />
      
      <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
        <Header />
        
        <main className="pt-20 pb-12 h-screen">
          <div className="container mx-auto px-4 h-[calc(100vh-8rem)]">
            <MessagingHub />
          </div>
        </main>

        <Footer />
        <ConciergeFloatingButton />
      </div>
    </>
  );
}