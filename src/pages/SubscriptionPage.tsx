import { useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SubscriptionPlans from "@/components/SubscriptionPlans";
import UniversalPersonalitySelector from "@/components/UniversalPersonalitySelector";
import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ConciergePayAsYouGo from "@/components/ConciergePayAsYouGo";
import VisualPreferencesGuide from "@/components/VisualPreferencesGuide";
import Features from "@/components/Features";
import HowItWorks from "@/components/HowItWorks";
import { useSearchParams } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, Brain, Shield, Users, Sparkles, ArrowRight } from "lucide-react";

export default function SubscriptionPage() {
  const [searchParams] = useSearchParams();
  const source = searchParams.get('source');
  const isFromPA = source === 'pa';
  
  useEffect(() => {
    // Add console logs for env vars
    console.info('[AmorifyAI] SUPABASE_URL set?', !!import.meta.env.VITE_SUPABASE_URL);
    console.info('[AmorifyAI] ANON_KEY set?', !!import.meta.env.VITE_SUPABASE_ANON_KEY);
    
    document.title = "Subscription Plans | AmorifyAI";
    
    // Meta description
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute("content", "Choose the perfect subscription plan for your AI-powered dating journey. From free to premium plans with advanced features.");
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
      
      <main className="pt-20 container mx-auto px-4">
        {/* Header Section */}
        {!isFromPA && (
          <div className="text-center mb-8">
        <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
           Subscription
         </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Discover how AI-powered connections are revolutionizing love and relationships
            </p>
          </div>
        )}
        
        {isFromPA && (
          <div className="text-center mb-8">
            <h1 className="text-3xl md:text-4xl font-bold mb-4">
              Subscription -
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"> AI Personal Assistant Plans</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Upgrade to unlimited AI assistance with premium personalities and priority support
            </p>
          </div>
        )}
        
        <Tabs defaultValue="subscription" className="w-full">
          <TabsList className="grid w-full grid-cols-4 max-w-4xl mx-auto mb-8">
            <TabsTrigger value="about" className="text-sm">
              What It's About
            </TabsTrigger>
            <TabsTrigger value="personas" className="text-sm">
              Meet AI Personas
            </TabsTrigger>
            <TabsTrigger value="features" className="text-sm">
              How It Works
            </TabsTrigger>
            <TabsTrigger value="subscription" className="text-sm">
              {isFromPA ? 'AI Plans' : 'Get Started'}
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="about">
            <div className="space-y-12">
              {/* Revolutionary Intro */}
              <div className="text-center">
                <div className="bg-gradient-to-r from-primary/20 via-accent/20 to-primary/20 p-8 rounded-2xl border border-primary/30 mb-8">
                  <h2 className="text-3xl md:text-4xl font-bold mb-4 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                    AmorifyAI Has Cracked The Code So You Don't Have To
                  </h2>
                  <p className="text-lg md:text-xl font-semibold">
                    Love & Connection Is About To Change Globally - All You Have To Do Is Take Part
                  </p>
                </div>
              </div>

              {/* Core Philosophy */}
              <div className="grid md:grid-cols-2 gap-8">
                <Card className="border-destructive/20 bg-destructive/5">
                  <CardHeader>
                    <CardTitle className="text-destructive flex items-center gap-2">
                      <Shield className="h-5 w-5" />
                      Traditional Dating Apps
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-muted-foreground">
                      <li>• Focus on physical appearance first</li>
                      <li>• Superficial swiping mechanisms</li>
                      <li>• No guidance on communication</li>
                      <li>• High ghosting and rejection rates</li>
                      <li>• Encourages endless scrolling</li>
                    </ul>
                  </CardContent>
                </Card>
                
                <Card className="border-primary/20 bg-primary/5">
                  <CardHeader>
                    <CardTitle className="text-primary flex items-center gap-2">
                      <Heart className="h-5 w-5" />
                      AmorifyAI Approach
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2 text-foreground">
                      <li>• Personality and compatibility first</li>
                      <li>• AI-powered relationship coaching</li>
                      <li>• Communication skill development</li>
                      <li>• Meaningful conversation guidance</li>
                      <li>• Focus on quality over quantity</li>
                    </ul>
                  </CardContent>
                </Card>
              </div>

              {/* AI Concierge Benefits */}
              <div className="bg-gradient-to-r from-primary/10 to-accent/10 p-8 rounded-2xl">
                <h3 className="text-2xl font-bold mb-6 text-center flex items-center justify-center gap-2">
                  <Brain className="h-6 w-6" />
                  Your AI Concierge: Beyond Surface-Level Matching
                </h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <Sparkles className="h-5 w-5 text-primary mt-1" />
                      <div>
                        <h4 className="font-semibold">Deep Understanding</h4>
                        <p className="text-sm text-muted-foreground">Your AI learns your patterns, needs, and communication style</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Users className="h-5 w-5 text-primary mt-1" />
                      <div>
                        <h4 className="font-semibold">Concierge-to-Concierge Intelligence</h4>
                        <p className="text-sm text-muted-foreground">AI companions share insights for perfect compatibility</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-start gap-3">
                      <Shield className="h-5 w-5 text-primary mt-1" />
                      <div>
                        <h4 className="font-semibold">Eliminates Guesswork</h4>
                        <p className="text-sm text-muted-foreground">No more getting socks when you wanted flowers</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-3">
                      <Heart className="h-5 w-5 text-primary mt-1" />
                      <div>
                        <h4 className="font-semibold">Conflict Resolution</h4>
                        <p className="text-sm text-muted-foreground">Navigate disagreements with AI guidance</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="personas">
            <UniversalPersonalitySelector 
              mode="full" 
              serviceType={isFromPA ? "personal_assistant" : "both"} 
            />
          </TabsContent>

          <TabsContent value="features">
            <div className="space-y-8">
              <Features />
              <HowItWorks />
            </div>
          </TabsContent>
          
          <TabsContent value="subscription">
            <div className="grid gap-6">
              <SubscriptionPlans />
              <ConciergePayAsYouGo />
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <Footer />
      <ConciergeFloatingButton />
    </div>
  );
}