import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Heart, Shield, Users, Globe, MessageCircle, Sparkles } from "lucide-react";

const FeaturesPride = () => {
  const features = [
    {
      icon: Heart,
      title: "Inclusive Matching",
      description: "Connect across all gender identities, sexual orientations, and relationship styles. Our AI understands the spectrum of love and attraction."
    },
    {
      icon: Shield,
      title: "Safe Space Guaranteed",
      description: "Zero tolerance for discrimination. Advanced moderation and reporting tools ensure a respectful environment for everyone."
    },
    {
      icon: Users,
      title: "Community Focused",
      description: "Join groups, attend virtual events, and connect with others who share your interests, values, and experiences."
    },
    {
      icon: Globe,
      title: "Global LGBTQ+ Network",
      description: "Connect with people worldwide who understand your journey and celebrate diversity in all its beautiful forms."
    },
    {
      icon: MessageCircle,
      title: "Authentic Conversations",
      description: "Share your pronouns, identity, and story in a space designed for openness and genuine connections."
    },
    {
      icon: Sparkles,
      title: "Celebration of Identity",
      description: "Express your full self with pride flags, identity badges, and customizable profiles that honor who you are."
    }
  ];

  return (
    <section id="features" className="py-20 bg-gradient-to-b from-background to-secondary/20">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-pride-red via-pride-yellow via-pride-green to-pride-purple bg-clip-text text-transparent">
            Built for Every Love Story
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            A life connections platform that celebrates diversity, inclusivity, and the beautiful spectrum of human connection
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-all duration-300 bg-gradient-to-br from-card to-secondary/5">
              <CardHeader>
                <div className="h-12 w-12 bg-gradient-to-r from-pride-red via-pride-green to-pride-purple rounded-lg flex items-center justify-center mb-4">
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

export default FeaturesPride;