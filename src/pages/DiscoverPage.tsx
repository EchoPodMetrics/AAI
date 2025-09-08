import { useEffect } from "react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Heart, Sparkles, Search } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";

const DiscoverPage = () => {
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Discover Matches | AmorifyAI";
    
    // Meta description
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute("content", "Discover your perfect matches with AI-powered compatibility analysis. Find meaningful connections through our advanced matching system.");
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
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              Discover
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
              Find meaningful connections through AI-powered compatibility matching
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
            <Card className="hover:shadow-lg transition-all duration-300 cursor-pointer" onClick={() => navigate('/matches')}>
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-primary to-secondary rounded-full flex items-center justify-center mx-auto mb-4">
                  <Heart className="h-8 w-8 text-white" />
                </div>
                <CardTitle>Daily Matches</CardTitle>
                <CardDescription>
                  AI-curated matches based on deep compatibility analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" onClick={(e) => { e.stopPropagation(); navigate('/matches'); }}>
                  View Matches
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-all duration-300 cursor-pointer" onClick={() => navigate('/advanced-matching')}>
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-accent to-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="h-8 w-8 text-white" />
                </div>
                <CardTitle>Advanced Matching</CardTitle>
                <CardDescription>
                  Deep AI analysis for perfect compatibility scoring
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" onClick={(e) => { e.stopPropagation(); navigate('/advanced-matching'); }}>
                  Start Matching
                </Button>
              </CardContent>
            </Card>

            <Card className="hover:shadow-lg transition-all duration-300 cursor-pointer" onClick={() => navigate('/enhanced-matching')}>
              <CardHeader className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-secondary to-accent rounded-full flex items-center justify-center mx-auto mb-4">
                  <Search className="h-8 w-8 text-white" />
                </div>
                <CardTitle>Enhanced Discovery</CardTitle>
                <CardDescription>
                  Discover connections beyond traditional matching
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button className="w-full" onClick={(e) => { e.stopPropagation(); navigate('/enhanced-matching'); }}>
                  Explore Now
                </Button>
              </CardContent>
            </Card>
          </div>

          <div className="mt-16 text-center">
            <Card className="max-w-2xl mx-auto">
              <CardHeader>
                <CardTitle className="flex items-center justify-center gap-2">
                  <Users className="h-6 w-6" />
                  Ready to Start Discovering?
                </CardTitle>
                <CardDescription>
                  Join thousands who've found meaningful connections through our personality-first approach
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button size="lg" className="w-full" onClick={() => navigate('/signup')}>
                  Get Started Today
                </Button>
                <Button variant="outline" size="lg" className="w-full" onClick={() => navigate('/subscription')}>
                  View Plans
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
      <ConciergeFloatingButton context="discovery" />
    </div>
  );
};

export default DiscoverPage;