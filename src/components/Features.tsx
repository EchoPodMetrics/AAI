import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, MessageCircle, EyeOff, Shield, Heart, Users } from "lucide-react";

const Features = () => {
  const features = [
    {
      icon: EyeOff,
      title: "Love is Blind Approach",
      description: "No selfies, no photos until you're ready to meet. Connect through personality, values, and verified identity first—just like the heart was meant to."
    },
    {
      icon: Shield,
      title: "Verified Connections Only", 
      description: "Mandatory ID verification ensures everyone is genuine and serious about finding love. No catfish, no games—just real people ready for real connection."
    },
    {
      icon: MessageCircle,
      title: "Date Planning Concierge",
      description: "Ready to meet? For just $2 each, our concierge handles everything—schedules, venues, activities. You focus on the connection, we handle the details."
    },
    {
      icon: Brain,
      title: "Soul-Deep Understanding",
      description: "Our AI goes beyond surface preferences to understand your core values, life vision, and what makes you truly compatible for lasting love."
    },
    {
      icon: Heart,
      title: "Built for Forever",
      description: "Match on life goals, family values, communication styles, and emotional maturity—the real ingredients of relationships that stand the test of time."
    },
    {
      icon: Users,
      title: "Time is Your Most Precious Gift",
      description: "History can't be changed, the future isn't promised—so make this moment count with connections that honor your time and lead to something beautiful."
    }
  ];

  return (
    <section id="features" className="py-20 bg-gradient-to-b from-background to-secondary/20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-love-red to-love-dark bg-clip-text text-transparent">
            Revolutionary Connection
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Time is your most valuable commodity. Stop wasting it on shallow connections. Every person you meet crosses your path for a reason, a season, or a lifetime—let's discover which one together, right here, right now.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-card to-secondary/5">
              <CardHeader>
                <div className="h-12 w-12 bg-gradient-to-r from-love-red to-love-dark rounded-lg flex items-center justify-center mb-4">
                  <feature.icon className="h-6 w-6 text-white" />
                </div>
                <CardTitle className="text-xl">{feature.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <CardDescription className="text-base leading-relaxed">
                  {feature.description}
                </CardDescription>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
};

export default Features;