import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Circle, Lightbulb, Camera, MessageSquare, Shield, Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface OptimizationTip {
  id: string;
  category: "bio" | "photos" | "verification" | "interests";
  title: string;
  description: string;
  impact: "low" | "medium" | "high";
  completed: boolean;
  priority: number;
}

export default function ProfileOptimizationTips() {
  const [tips, setTips] = useState<OptimizationTip[]>([]);
  const [overallScore, setOverallScore] = useState(72);
  const { toast } = useToast();

  useEffect(() => {
    // Initialize optimization tips
    const initialTips: OptimizationTip[] = [
      {
        id: "1",
        category: "photos",
        title: "Add a clear headshot as your first photo",
        description: "Your main photo should show your face clearly with good lighting and a genuine smile.",
        impact: "high",
        completed: false,
        priority: 1
      },
      {
        id: "2",
        category: "bio",
        title: "Include specific interests and hobbies",
        description: "Replace generic phrases with specific activities you enjoy to spark conversations.",
        impact: "medium",
        completed: true,
        priority: 2
      },
      {
        id: "3",
        category: "photos",
        title: "Show yourself in different settings",
        description: "Add photos that demonstrate your lifestyle - outdoor activities, social events, etc.",
        impact: "medium",
        completed: false,
        priority: 3
      },
      {
        id: "4",
        category: "verification",
        title: "Complete photo verification",
        description: "Verified profiles get 3x more matches and build trust with potential connections.",
        impact: "high",
        completed: false,
        priority: 1
      },
      {
        id: "5",
        category: "bio",
        title: "Add a conversation starter",
        description: "End your bio with a question or interesting fact to make it easy for others to message you.",
        impact: "medium",
        completed: false,
        priority: 4
      },
      {
        id: "6",
        category: "interests",
        title: "Add more diverse interests",
        description: "Include interests from different categories to appeal to a wider range of people.",
        impact: "low",
        completed: true,
        priority: 5
      }
    ];

    setTips(initialTips);
  }, []);

  const toggleTipCompletion = (tipId: string) => {
    setTips(prev => 
      prev.map(tip => 
        tip.id === tipId 
          ? { ...tip, completed: !tip.completed }
          : tip
      )
    );

    const tip = tips.find(t => t.id === tipId);
    if (tip && !tip.completed) {
      const scoreIncrease = tip.impact === "high" ? 8 : tip.impact === "medium" ? 5 : 2;
      setOverallScore(prev => Math.min(100, prev + scoreIncrease));
      
      toast({
        title: "Great progress! 🎉",
        description: `You've improved your profile score by ${scoreIncrease} points!`,
      });
    } else if (tip && tip.completed) {
      const scoreDecrease = tip.impact === "high" ? 8 : tip.impact === "medium" ? 5 : 2;
      setOverallScore(prev => Math.max(0, prev - scoreDecrease));
    }
  };

  const getCategoryIcon = (category: OptimizationTip["category"]) => {
    switch (category) {
      case "photos": return Camera;
      case "bio": return MessageSquare;
      case "verification": return Shield;
      case "interests": return Star;
      default: return Lightbulb;
    }
  };

  const getImpactColor = (impact: OptimizationTip["impact"]) => {
    switch (impact) {
      case "high": return "destructive";
      case "medium": return "secondary";
      case "low": return "outline";
      default: return "outline";
    }
  };

  const completedTips = tips.filter(tip => tip.completed).length;
  const totalTips = tips.length;
  const completionRate = Math.round((completedTips / totalTips) * 100);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Profile Optimization Score
            <Badge variant="secondary" className="text-lg px-3 py-1">
              {overallScore}%
            </Badge>
          </CardTitle>
          <CardDescription>
            Complete optimization tips to improve your profile's attractiveness
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Progress value={overallScore} className="h-3 mb-4" />
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>{completedTips} of {totalTips} tips completed ({completionRate}%)</span>
            <span>Target: 90%+</span>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4">
        {tips
          .sort((a, b) => {
            // Sort by completion status (incomplete first), then by priority
            if (a.completed !== b.completed) {
              return a.completed ? 1 : -1;
            }
            return a.priority - b.priority;
          })
          .map((tip) => {
            const Icon = getCategoryIcon(tip.category);
            return (
              <Card 
                key={tip.id} 
                className={`transition-all duration-200 ${
                  tip.completed ? 'opacity-70 bg-muted/20' : 'hover:shadow-md'
                }`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleTipCompletion(tip.id)}
                      className="p-0 h-auto min-w-[24px] hover:bg-transparent"
                    >
                      {tip.completed ? (
                        <CheckCircle className="h-6 w-6 text-green-600" />
                      ) : (
                        <Circle className="h-6 w-6 text-muted-foreground hover:text-primary" />
                      )}
                    </Button>
                    
                    <div className="flex-1 space-y-2">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          <Icon className="h-4 w-4 text-primary" />
                          <h4 className={`font-medium ${tip.completed ? 'line-through text-muted-foreground' : ''}`}>
                            {tip.title}
                          </h4>
                        </div>
                        <Badge variant={getImpactColor(tip.impact)}>
                          {tip.impact} impact
                        </Badge>
                      </div>
                      
                      <p className={`text-sm ${tip.completed ? 'text-muted-foreground' : 'text-foreground'}`}>
                        {tip.description}
                      </p>
                      
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="capitalize">
                          {tip.category}
                        </Badge>
                        {tip.priority <= 2 && !tip.completed && (
                          <Badge variant="destructive">
                            High Priority
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
      </div>
    </div>
  );
}