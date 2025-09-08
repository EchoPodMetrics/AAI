import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Heart, Users, Rainbow, Bot } from "lucide-react";
import { useNavigate } from "react-router-dom";
import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";
import Header from "@/components/Header";

const LandingSelector = () => {
  const navigate = useNavigate();

  const options = [
    {
      id: "women",
      title: "Women Looking for Men",
      subtitle: "Smart AI matching designed for meaningful connections",
      icon: Heart,
      gradient: "from-pink-500 to-purple-600",
      bgGradient: "from-pink-50 to-purple-50",
      path: "/women"
    },
    {
      id: "men", 
      title: "Men Looking for Women",
      subtitle: "Personality-first life connections beyond superficial swiping",
      icon: Users,
      gradient: "from-red-600 to-gray-900",
      bgGradient: "from-red-50 to-gray-50", 
      path: "/men"
    },
    {
      id: "pride",
      title: "LGBTQ+ Community Looking For Each Other",
      subtitle: "Inclusive space celebrating all forms of love and identity",
      icon: Rainbow,
      gradient: "from-red-500 via-yellow-500 via-green-500 to-purple-500",
      bgGradient: "from-red-50 via-yellow-50 via-green-50 to-purple-50",
      path: "/pride"
    },
    {
      id: "assistant",
      title: "AI Personal Assistant For Life",
      subtitle: "Let AI handle every aspect of your daily life - from scheduling to shopping",
      icon: Bot,
      gradient: "from-teal-500 to-emerald-600",
      bgGradient: "from-teal-50 to-emerald-50",
      path: "/personal-assistant"
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-secondary/20 flex items-center justify-center p-4 pt-20">
      <Header />
      <div className="max-w-6xl mx-auto text-center">
        <div className="mb-12">
          <div className="flex items-center justify-center gap-2 mb-6">
            <Heart className="h-8 w-8 text-primary" />
            <span className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
              AmorifyAI
            </span>
          </div>
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Choose Your Life Connections Experience
          </h1>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
            Find meaningful connections with AI-powered matching designed for your unique preferences and identity
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {options.map((option) => (
            <Card 
              key={option.id}
              className={`p-8 border-0 shadow-xl hover:shadow-2xl transition-all duration-300 cursor-pointer transform hover:scale-105 bg-gradient-to-br ${option.bgGradient}`}
              onClick={() => navigate('/subscription')}
            >
              <div className={`h-16 w-16 bg-gradient-to-r ${option.gradient} rounded-full flex items-center justify-center mx-auto mb-6`}>
                <option.icon className="h-8 w-8 text-white" />
              </div>
              
              <h3 className="text-2xl font-bold mb-3">{option.title}</h3>
              <p className="text-muted-foreground mb-6 leading-relaxed">
                {option.subtitle}
              </p>
              
              <Button 
                variant="hero"
                className="w-full font-semibold"
                size="lg"
                onClick={(e) => {
                  e.stopPropagation();
                  navigate('/subscription');
                }}
              >
                Get Started
              </Button>
            </Card>
          ))}
        </div>

        {/* Premium Relationship Support Options */}
        <div className="mt-16">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold mb-3">Premium Relationship Support</h2>
            <p className="text-lg text-muted-foreground">Advanced AI guidance with professional counselor and legal support connections</p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <Card className="p-8 border-2 border-primary/30 shadow-2xl hover:shadow-3xl transition-all duration-300 cursor-pointer transform hover:scale-105 bg-gradient-to-br from-primary/10 to-accent/10">
              <div className="h-16 w-16 bg-gradient-to-r from-primary to-accent rounded-full flex items-center justify-center mx-auto mb-6">
                <Heart className="h-8 w-8 text-white" />
              </div>
              
              <h3 className="text-2xl font-bold mb-3 text-center">For After You Commit</h3>
              <p className="text-muted-foreground mb-6 leading-relaxed text-center">
                Navigate the complexities of committed relationships with advanced AI guidance and access to professional counselors when needed
              </p>
              
              <div className="mb-6 text-sm text-muted-foreground text-center">
                <p>• Advanced relationship AI coaching</p>
                <p>• Professional counselor connections (10% finder fee applies)</p>
                <p>• Commitment milestone guidance</p>
                <p>• Long-term relationship planning</p>
              </div>
              
              <Button 
                variant="hero"
                className="w-full font-semibold"
                size="lg"
                onClick={() => navigate('/subscription')}
              >
                Premium Support
              </Button>
            </Card>

            <Card className="p-8 border-2 border-destructive/30 shadow-2xl hover:shadow-3xl transition-all duration-300 cursor-pointer transform hover:scale-105 bg-gradient-to-br from-destructive/10 to-orange-500/10">
              <div className="h-16 w-16 bg-gradient-to-r from-destructive to-orange-500 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="h-8 w-8 text-white" />
              </div>
              
              <h3 className="text-2xl font-bold mb-3 text-center">For When The Storm Hits</h3>
              <p className="text-muted-foreground mb-6 leading-relaxed text-center">
                Crisis support and intervention with AI guidance plus immediate access to professional counselors and legal support when relationships face serious challenges
              </p>
              
              <div className="mb-6 text-sm text-muted-foreground text-center">
                <p>• Crisis intervention AI support</p>
                <p>• Emergency counselor connections (10% finder fee applies)</p>
                <p>• Legal support AI guidance (10% finder fee applies)</p>
                <p>• Conflict resolution strategies</p>
              </div>
              
              <Button 
                variant="destructive"
                className="w-full font-semibold"
                size="lg"
                onClick={() => navigate('/subscription')}
              >
                Crisis Support
              </Button>
            </Card>
          </div>
        </div>
        
        <div className="mt-12 space-y-4">
          <div className="text-sm text-muted-foreground">
            All experiences include the same personality-first matching technology
          </div>
          
          <div className="max-w-4xl mx-auto p-6 bg-card/50 backdrop-blur-sm rounded-lg border">
            <h3 className="text-lg font-semibold mb-4 text-foreground">Age Requirements by Region</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
              <div className="space-y-2">
                <h4 className="font-medium text-foreground">North America</h4>
                <p className="text-muted-foreground">United States: 18+</p>
                <p className="text-muted-foreground">Canada: 18+ (19+ in some provinces)</p>
                <p className="text-muted-foreground">Mexico: 18+</p>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium text-foreground">Europe</h4>
                <p className="text-muted-foreground">Most EU Countries: 18+</p>
                <p className="text-muted-foreground">UK: 18+</p>
                <p className="text-muted-foreground">Switzerland: 18+</p>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium text-foreground">Asia Pacific</h4>
                <p className="text-muted-foreground">Australia: 18+</p>
                <p className="text-muted-foreground">Japan: 18+</p>
                <p className="text-muted-foreground">South Korea: 19+</p>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium text-foreground">South America</h4>
                <p className="text-muted-foreground">Brazil: 18+</p>
                <p className="text-muted-foreground">Argentina: 18+</p>
                <p className="text-muted-foreground">Chile: 18+</p>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium text-foreground">Middle East & Africa</h4>
                <p className="text-muted-foreground">UAE: 21+</p>
                <p className="text-muted-foreground">South Africa: 18+</p>
                <p className="text-muted-foreground">Israel: 18+</p>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium text-foreground">Other Regions</h4>
                <p className="text-muted-foreground">India: 18+</p>
                <p className="text-muted-foreground">Singapore: 18+</p>
                <p className="text-muted-foreground">New Zealand: 18+</p>
              </div>
            </div>
            
            <div className="mt-4 p-3 bg-yellow-500/10 border border-yellow-500/20 rounded-md">
              <p className="text-xs text-yellow-700 dark:text-yellow-300">
                <strong>Important:</strong> Age verification is required for all users. Minimum age requirements may vary by local jurisdiction. 
                Users must comply with their local laws and our terms of service.
              </p>
            </div>
          </div>
        </div>
      </div>
      
      <ConciergeFloatingButton context="landing" />
    </div>
  );
};

export default LandingSelector;