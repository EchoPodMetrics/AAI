import { useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProfileAssistanceSelector from "@/components/ProfileAssistanceSelector";
import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";

const ProfileAssistancePage = () => {
  useEffect(() => {
    document.title = "Profile Setup Assistance | AmorifyAI";
    
    // Meta description
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute("content", "Choose how to create your perfect dating profile with AI assistance, concierge guidance, or manual setup.");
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
          <h1 className="text-4xl font-bold text-center mb-8">Profile Assistance</h1>
          <ProfileAssistanceSelector />
        </div>
      </main>

      <Footer />
      <ConciergeFloatingButton />
    </div>
  );
};

export default ProfileAssistancePage;