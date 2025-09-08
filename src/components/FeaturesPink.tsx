import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Brain, MessageCircle, Target, Shield, Zap, Users } from "lucide-react";

const FeaturesPink = () => {
  const features = [
    {
      icon: Brain,
      title: "AI Personality Analysis",
      description: "Deep learning algorithms analyze your communication style, interests, and values to create a comprehensive personality profile."
    },
    {
      icon: Target,
      title: "Smart Matching",
      description: "Our AI considers 200+ compatibility factors to find matches with the highest potential for long-term happiness."
    },
    {
      icon: MessageCircle,
      title: "Conversation Coach",
      description: "Get real-time suggestions on how to start conversations and keep them engaging based on your match's personality."
    },
    {
      icon: Shield,
      title: "Privacy Protected",
      description: "Your data is encrypted and secure. We never share personal information and you control what's visible."
    },
    {
      icon: Zap,
      title: "Instant Chemistry Score",
      description: "See compatibility percentages and chemistry predictions before you even start chatting."
    },
    {
      icon: Users,
      title: "Relationship Insights",
      description: "Ongoing AI analysis provides insights into your relationship patterns and suggestions for improvement."
    }
  ];

  return (
    <section id="features" className="py-20 bg-gradient-to-b from-background to-secondary/20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-pink-500 to-purple-600 bg-clip-text text-transparent">
            Powered by Advanced AI
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Experience the future of life connections with artificial intelligence that understands human connection
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-card to-secondary/5">
              <CardHeader>
                <div className="h-12 w-12 bg-gradient-to-r from-pink-500 to-purple-600 rounded-lg flex items-center justify-center mb-4">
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

export default FeaturesPink;