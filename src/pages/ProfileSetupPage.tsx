import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { User, Bot, ArrowRight, Check, Star } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useEffect } from "react";

const setupOptions = [
  {
    id: "free",
    title: "Do It Yourself",
    description: "Create your dating profile manually with our guided setup",
    price: "Free",
    icon: <User className="w-8 h-8" />,
    features: [
      "Step-by-step profile builder",
      "Photo upload & management",
      "Basic matching preferences",
      "Profile optimization tips",
      "Community guidelines"
    ],
    buttonText: "Start Free Setup",
    buttonVariant: "outline" as const,
    popular: false
  },
  {
    id: "ai",
    title: "AI Concierge Assisted",
    description: "Let our AI concierge guide you through profile creation",
    price: "$50",
    subPrice: "one-time fee",
    icon: <Bot className="w-8 h-8" />,
    features: [
      "AI-powered profile optimization",
      "Personalized content suggestions",
      "Photo selection guidance",
      "Advanced matching setup",
      "Priority profile review",
      "24/7 AI support during setup"
    ],
    buttonText: "Get AI Assistance",
    buttonVariant: "hero" as const,
    popular: true
  }
];

export default function ProfileSetupPage() {
  const navigate = useNavigate();

  useEffect(() => {
    document.title = "Profile Setup Options | AmorifyAI";
    
    const meta = document.querySelector('meta[name="description"]') || document.createElement("meta");
    meta.setAttribute("name", "description");
    meta.setAttribute("content", "Choose how to create your perfect dating profile. Free manual setup or AI-assisted profile optimization for better matches.");
    document.head.appendChild(meta);
    
    let link = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!link) {
      link = document.createElement("link");
      link.setAttribute("rel", "canonical");
      document.head.appendChild(link);
    }
    link.setAttribute("href", window.location.href);
  }, []);

  const handleOptionSelect = (optionId: string) => {
    // Navigate to profile assistance page to handle the specific setup flow
    navigate('/profile-assistance');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
      <Header />
      
      <main className="pt-20 pb-12">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Let's Create Your
              <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"> Perfect Profile</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
              Choose how you'd like to set up your dating profile. Whether you prefer hands-on control or AI-powered assistance, we've got you covered.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            {setupOptions.map((option) => (
              <Card 
                key={option.id}
                className={`relative transition-all duration-300 hover:shadow-xl hover:-translate-y-1 ${
                  option.popular ? 'border-primary shadow-primary/20 ring-2 ring-primary/20' : ''
                }`}
              >
                {option.popular && (
                  <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-primary to-secondary">
                    <Star className="w-3 h-3 mr-1" />
                    Recommended
                  </Badge>
                )}
                
                <CardHeader className="text-center pb-6">
                  <div className={`flex justify-center mb-4 ${option.popular ? 'text-primary' : 'text-foreground'}`}>
                    {option.icon}
                  </div>
                  <CardTitle className="text-2xl font-bold mb-2 text-foreground">{option.title}</CardTitle>
                  <CardDescription className="text-base text-foreground/80">{option.description}</CardDescription>
                  
                  <div className="mt-6">
                    <div className="text-4xl font-bold text-primary mb-1">
                      {option.price}
                    </div>
                    {option.subPrice && (
                      <div className="text-sm text-muted-foreground">
                        {option.subPrice}
                      </div>
                    )}
                  </div>
                </CardHeader>

                <CardContent className="space-y-6">
                    <ul className="space-y-3">
                    {option.features.map((feature, index) => (
                      <li key={index} className="flex items-start gap-3 text-sm">
                        <Check className="w-4 h-4 text-primary mt-0.5 flex-shrink-0" />
                        <span className="text-foreground">{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <Button 
                    variant={option.buttonVariant}
                    size="lg"
                    className="w-full group"
                    onClick={() => handleOptionSelect(option.id)}
                  >
                    {option.buttonText}
                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="text-center mt-12">
            <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
              Don't worry - you can always upgrade or change your setup preference later. 
              Our goal is to help you find meaningful connections with the approach that works best for you.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}