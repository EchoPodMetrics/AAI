import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { User, Brain, MessageSquare, Eye } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";

const HowItWorks = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleStartJourney = () => {
    if (user) {
      // If user is logged in, take them to subscription page
      navigate('/subscription');
    } else {
      // If user is not logged in, take them to signup
      navigate('/signup');
    }
  };

  const steps = [
    {
      icon: User,
      step: "01",
      title: "Share Your True Self",
      description: "Complete our in-depth personality assessment. No photos needed - just your authentic thoughts, values, goals, and what makes you uniquely you."
    },
    {
      icon: Brain,
      step: "02", 
      title: "AI Finds Your Soul Matches",
      description: "Our advanced algorithms analyze personality compatibility, life goals, and values to find people who truly align with who you are inside."
    },
    {
      icon: MessageSquare,
      step: "03",
      title: "Connect Through Conversation",
      description: "Start meaningful conversations without the pressure of photos. Get to know each other's minds, hearts, and dreams through thoughtful dialogue."
    },
    {
      icon: Eye,
      step: "04",
      title: "Reveal When Ready",
      description: "When you've built a genuine connection, you can choose to share photos. But by then, you'll already know if there's real compatibility."
    }
  ];

  return (
    <section id="how-it-works" className="py-20 bg-gradient-to-b from-secondary/20 to-background">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Love is Blind Approach
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Connect heart-to-heart before face-to-face, just like the hit reality show
          </p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-16">
          {steps.map((step, index) => (
            <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-card to-accent/5">
              <CardHeader>
                <div className="flex items-center gap-4 mb-4">
                  <div className="h-12 w-12 bg-gradient-to-r from-love-red to-love-dark rounded-full flex items-center justify-center">
                    <step.icon className="h-6 w-6 text-white" />
                  </div>
                  <div className="text-sm font-semibold text-muted-foreground">
                    STEP {step.step}
                  </div>
                </div>
                <CardTitle className="text-2xl">{step.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base leading-relaxed">
                  {step.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
        
        <div className="text-center">
          <Button 
            variant="hero" 
            size="lg" 
            className="text-lg px-8 py-4"
            onClick={handleStartJourney}
          >
            Start Your Journey Today
          </Button>
        </div>
      </div>
    </section>
  );
};

export default HowItWorks;