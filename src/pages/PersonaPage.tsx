import { useEffect, useState } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import UniversalPersonalitySelector from "@/components/UniversalPersonalitySelector";
import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";

const PersonaPage = () => {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = "AI Persona Selection | AmorifyAI";
    
    // Meta description
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute("content", "Choose your perfect AI dating companion from our collection of unique personalities. Find the coach that matches your style.");
    document.head.appendChild(meta);
    
    // Canonical
    let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      document.head.appendChild(link);
    }
    link.setAttribute("href", window.location.href);

    // Check session
    const checkSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);
      setLoading(false);
    };
    
    checkSession();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
        <Header />
        <main className="pt-20">
          <div className="container mx-auto px-4 py-8">
            <div className="flex justify-center items-center min-h-[400px]">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }


  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
      <Header />
      
      <main className="pt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Persona
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Choose your perfect AI dating companion from our collection of unique personalities. 
              {!session ? (
                <>
                  <br />
                  <span className="text-sm text-muted-foreground/80 mt-2 block">
                    💡 Sign in to save your selections and start your personalized journey!
                  </span>
                </>
              ) : (
                "Save your selections and start your personalized journey!"
              )}
            </p>
          </div>

          <UniversalPersonalitySelector mode="full" serviceType="both" />
        </div>
      </main>

      <Footer />
      <ConciergeFloatingButton />
    </div>
  );
};

export default PersonaPage;