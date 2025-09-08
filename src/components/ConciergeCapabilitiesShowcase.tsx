import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Heart, Brain, Target, Users, MessageCircle, Calendar, 
  TrendingUp, Shield, Phone, Video, Clock, Star,
  AlertCircle, BookOpen, Lightbulb, Zap, CheckCircle
} from "lucide-react";

interface ServiceCategory {
  id: string;
  title: string;
  icon: React.ReactNode;
  description: string;
  services: {
    name: string;
    description: string;
    tier: string;
    urgent?: boolean;
    examples: string[];
  }[];
}

const serviceCategories: ServiceCategory[] = [
  {
    id: "counseling",
    title: "Relationship Counseling",
    icon: <Heart className="w-6 h-6" />,
    description: "Professional-level emotional support and therapy",
    services: [
      {
        name: "Dating Anxiety Support",
        description: "Overcome nervousness, build confidence, manage rejection fear",
        tier: "Essential+",
        examples: [
          "Pre-date confidence building sessions",
          "Rejection resilience strategies", 
          "Social anxiety management techniques"
        ]
      },
      {
        name: "Attachment Style Guidance",
        description: "Understand your attachment patterns and improve relationships",
        tier: "Premium+",
        examples: [
          "Anxious attachment healing strategies",
          "Avoidant attachment awareness work",
          "Secure attachment development"
        ]
      },
      {
        name: "Heartbreak Recovery",
        description: "Process emotions, rebuild self-worth, prepare for new love",
        tier: "Essential+",
        urgent: true,
        examples: [
          "Grief processing support",
          "Self-worth rebuilding exercises",
          "Moving forward strategies"
        ]
      },
      {
        name: "Crisis Intervention",
        description: "24/7 emotional support during relationship emergencies",
        tier: "Elite+",
        urgent: true,
        examples: [
          "Breakup emergency support",
          "Cheating discovery counseling",
          "Family relationship crises"
        ]
      }
    ]
  },
  {
    id: "strategy",
    title: "Dating Strategy & Coaching",
    icon: <Target className="w-6 h-6" />,
    description: "Advanced tactics and strategic guidance",
    services: [
      {
        name: "Profile Optimization",
        description: "Craft compelling profiles that attract your ideal matches",
        tier: "Essential+",
        examples: [
          "Personality-first profile writing",
          "Interest alignment strategies",
          "Authenticity coaching"
        ]
      },
      {
        name: "Conversation Mastery",
        description: "Learn to create deep connections through meaningful dialogue",
        tier: "Premium+",
        examples: [
          "Opening message strategies",
          "Deep conversation techniques",
          "Conflict de-escalation skills"
        ]
      },
      {
        name: "Date Planning Assistance",
        description: "Custom date ideas tailored to personalities and preferences",
        tier: "Premium+",
        examples: [
          "Personality-matched activities",
          "Creative date brainstorming",
          "Budget-friendly romantic ideas"
        ]
      },
      {
        name: "Real-Time Date Coaching",
        description: "Live text support during actual dates",
        tier: "Platinum",
        urgent: true,
        examples: [
          "Mid-date conversation prompts",
          "Awkward moment navigation",
          "Chemistry building suggestions"
        ]
      }
    ]
  },
  {
    id: "life-coaching",
    title: "Life & Personal Development",
    icon: <TrendingUp className="w-6 h-6" />,
    description: "Holistic life coaching beyond dating",
    services: [
      {
        name: "Career Impact on Dating",
        description: "Balance professional growth with relationship goals",
        tier: "Elite+",
        examples: [
          "Work-life balance strategies",
          "Career change relationship impact",
          "Success mindset development"
        ]
      },
      {
        name: "Financial Planning for Relationships",
        description: "Money management strategies for couples and dating",
        tier: "Platinum",
        examples: [
          "Dating budget planning",
          "Financial compatibility assessment",
          "Long-term financial goal alignment"
        ]
      },
      {
        name: "Family Dynamics Advice",
        description: "Navigate family relationships affecting your dating life",
        tier: "Elite+",
        examples: [
          "Introducing partners to family",
          "Family approval strategies",
          "Boundary setting with relatives"
        ]
      },
      {
        name: "Long-term Life Strategy",
        description: "5-10 year planning for love, career, and personal fulfillment",
        tier: "Platinum",
        examples: [
          "Life vision development",
          "Goal alignment with partners",
          "Legacy planning together"
        ]
      }
    ]
  },
  {
    id: "communication",
    title: "Communication & Conflict Resolution",
    icon: <MessageCircle className="w-6 h-6" />,
    description: "Master healthy relationship communication",
    services: [
      {
        name: "Difficult Conversations",
        description: "Navigate challenging topics with grace and understanding",
        tier: "Premium+",
        examples: [
          "Relationship status discussions",
          "Future planning conversations",
          "Past relationship transparency"
        ]
      },
      {
        name: "Conflict Resolution",
        description: "Turn disagreements into deeper understanding",
        tier: "Premium+",
        examples: [
          "Active listening techniques",
          "Compromise strategies",
          "Emotional regulation during fights"
        ]
      },
      {
        name: "Boundary Setting",
        description: "Establish healthy limits while maintaining connection",
        tier: "Elite+",
        examples: [
          "Personal space needs",
          "Time management boundaries",
          "Emotional availability limits"
        ]
      },
      {
        name: "Emotional Intelligence Training",
        description: "Develop deeper empathy and emotional awareness",
        tier: "Elite+",
        examples: [
          "Emotion recognition skills",
          "Empathy development exercises",
          "Emotional regulation techniques"
        ]
      }
    ]
  }
];

const tierColors = {
  "Pay-As-You-Go": "bg-gray-100 text-gray-800",
  "Essential+": "bg-blue-100 text-blue-800",
  "Premium+": "bg-purple-100 text-purple-800", 
  "Elite+": "bg-amber-100 text-amber-800",
  "Platinum": "bg-rose-100 text-rose-800"
};

export default function ConciergeCapabilitiesShowcase() {
  const [selectedCategory, setSelectedCategory] = useState("counseling");

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Brain className="w-8 h-8 text-primary" />
          <h1 className="text-4xl font-bold gradient-text">Your Complete Support System</h1>
        </div>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          More than dating advice - we're your counselor, life coach, therapist, and strategic advisor all in one. 
          Drawing from vast psychology research and human behavior studies to support every aspect of your relationship journey.
        </p>
      </div>

      {/* Knowledge Base Section */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="w-5 h-5" />
            Powered by Comprehensive Knowledge
          </CardTitle>
          <CardDescription>
            Our AI draws from the entire internet's knowledge base on relationships and human psychology
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-4 gap-4">
            <div className="text-center p-4 rounded-lg bg-white/50">
              <Lightbulb className="w-8 h-8 text-blue-600 mx-auto mb-2" />
              <h3 className="font-semibold">Psychology Research</h3>
              <p className="text-sm text-muted-foreground">Latest findings in relationship science</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-white/50">
              <Users className="w-8 h-8 text-green-600 mx-auto mb-2" />
              <h3 className="font-semibold">Dating Platform Data</h3>
              <p className="text-sm text-muted-foreground">Years of behavioral insights</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-white/50">
              <Brain className="w-8 h-8 text-purple-600 mx-auto mb-2" />
              <h3 className="font-semibold">Therapy Techniques</h3>
              <p className="text-sm text-muted-foreground">Professional counseling methods</p>
            </div>
            <div className="text-center p-4 rounded-lg bg-white/50">
              <TrendingUp className="w-8 h-8 text-orange-600 mx-auto mb-2" />
              <h3 className="font-semibold">Life Coaching Strategies</h3>
              <p className="text-sm text-muted-foreground">Holistic personal development</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Access Urgent Services */}
      <Card className="border-red-200 bg-red-50">
        <CardHeader>
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600" />
            <CardTitle className="text-red-900">Crisis Support Available 24/7</CardTitle>
          </div>
          <CardDescription className="text-red-700">
            Immediate emotional support when you need it most
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 gap-4">
            <Button variant="destructive" className="justify-start h-auto p-4">
              <div className="text-left">
                <div className="flex items-center gap-2 mb-1">
                  <Phone className="w-4 h-4" />
                  <span className="font-semibold">Heartbreak Emergency Support</span>
                </div>
                <p className="text-xs opacity-90">Immediate comfort during relationship crisis</p>
              </div>
            </Button>
            <Button variant="destructive" className="justify-start h-auto p-4">
              <div className="text-left">
                <div className="flex items-center gap-2 mb-1">
                  <MessageCircle className="w-4 h-4" />
                  <span className="font-semibold">Dating Crisis Intervention</span>
                </div>
                <p className="text-xs opacity-90">Real-time support during dating emergencies</p>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Service Categories */}
      <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
        <TabsList className="grid w-full grid-cols-4">
          {serviceCategories.map((category) => (
            <TabsTrigger 
              key={category.id} 
              value={category.id}
              className="flex items-center gap-2"
            >
              {category.icon}
              <span className="hidden sm:inline">{category.title.split(' ')[0]}</span>
            </TabsTrigger>
          ))}
        </TabsList>

        {serviceCategories.map((category) => (
          <TabsContent key={category.id} value={category.id} className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold flex items-center justify-center gap-2">
                {category.icon}
                {category.title}
              </h2>
              <p className="text-muted-foreground">{category.description}</p>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              {category.services.map((service, index) => (
                <Card key={index} className={service.urgent ? "border-red-200" : ""}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg flex items-center gap-2">
                        {service.name}
                        {service.urgent && <Zap className="w-4 h-4 text-red-500" />}
                      </CardTitle>
                      <Badge className={tierColors[service.tier as keyof typeof tierColors]}>
                        {service.tier}
                      </Badge>
                    </div>
                    <CardDescription>{service.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <h4 className="text-sm font-semibold mb-2 flex items-center gap-1">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        What we help with:
                      </h4>
                      <ul className="text-sm space-y-1">
                        {service.examples.map((example, i) => (
                          <li key={i} className="text-muted-foreground flex items-start gap-2">
                            <span className="text-primary mt-1">•</span>
                            {example}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <Button 
                      size="sm" 
                      variant={service.urgent ? "destructive" : "default"}
                      className="w-full"
                    >
                      {service.urgent ? "Get Immediate Help" : "Start Session"}
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        ))}
      </Tabs>

      {/* Subscription Tiers Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Star className="w-5 h-5" />
            Choose Your Support Level
          </CardTitle>
          <CardDescription>
            From pay-as-you-go assessment to unlimited life coaching
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-5 gap-4">
            {[
              { 
                name: "Pay-As-You-Go", 
                price: "$1/request", 
                features: ["Basic guidance", "Assessment period", "Any personality type"],
                description: "Perfect for trying out our service"
              },
              { 
                name: "Essential", 
                price: "$29/month", 
                features: ["50 requests/month", "Dating anxiety support", "Profile optimization"],
                description: "Regular guidance for casual daters"
              },
              { 
                name: "Premium", 
                price: "$79/month", 
                features: ["150 requests/month", "Advanced strategy", "Conflict resolution"],
                description: "Strategic support for active daters"
              },
              { 
                name: "Elite", 
                price: "$149/month", 
                features: ["Unlimited requests", "Life coaching", "24/7 availability"],
                description: "Complete relationship counseling"
              },
              { 
                name: "Platinum", 
                price: "$299/month", 
                features: ["Everything +", "Video consultations", "Real-time date coaching"],
                description: "Ultimate life transformation"
              }
            ].map((tier, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-all">
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm">{tier.name}</CardTitle>
                  <p className="text-lg font-bold text-primary">{tier.price}</p>
                  <p className="text-xs text-muted-foreground">{tier.description}</p>
                </CardHeader>
                <CardContent className="space-y-2">
                  {tier.features.map((feature, i) => (
                    <div key={i} className="flex items-center gap-2 text-xs">
                      <CheckCircle className="w-3 h-3 text-green-600 flex-shrink-0" />
                      <span>{feature}</span>
                    </div>
                  ))}
                  <Button size="sm" variant="outline" className="w-full mt-3">
                    Choose Plan
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}