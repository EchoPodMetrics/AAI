import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, MapPin, Sparkles, Heart, Coffee, Camera } from 'lucide-react';
import { toast } from 'sonner';

interface DateIdea {
  title: string;
  description: string;
  category: string;
  duration: string;
  budget: 'Low' | 'Medium' | 'High';
  location: string;
  tips: string[];
  icon: React.ReactNode;
}

export default function DatePlanningAssistant() {
  const [preferences, setPreferences] = useState({
    budget: '',
    duration: '',
    vibe: '',
    location: '',
    interests: [] as string[]
  });
  const [dateIdeas, setDateIdeas] = useState<DateIdea[]>([]);
  const [loading, setLoading] = useState(false);

  const generateDateIdeas = async () => {
    setLoading(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const ideas: DateIdea[] = [
        {
          title: "Sunset Picnic in the Park",
          description: "A romantic outdoor picnic with homemade treats and beautiful scenery",
          category: "Romantic",
          duration: "2-3 hours",
          budget: "Low",
          location: "Local park or scenic spot",
          tips: ["Bring a cozy blanket", "Pack finger foods", "Don't forget bug spray"],
          icon: <Heart className="h-4 w-4" />
        },
        {
          title: "Coffee Cupping Experience",
          description: "Learn about different coffee beans and brewing methods together",
          category: "Educational",
          duration: "1-2 hours",
          budget: "Medium",
          location: "Local specialty coffee shop",
          tips: ["Ask about their tasting notes", "Try something new", "Perfect for conversation"],
          icon: <Coffee className="h-4 w-4" />
        },
        {
          title: "Photography Walk",
          description: "Explore the city while taking photos of interesting spots",
          category: "Creative",
          duration: "2-4 hours",
          budget: "Low",
          location: "Downtown or artistic district",
          tips: ["Bring a camera or use phones", "Look for unique angles", "Share your perspectives"],
          icon: <Camera className="h-4 w-4" />
        }
      ];
      
      setDateIdeas(ideas);
      toast.success("Generated personalized date ideas!");
    } catch (error) {
      toast.error("Failed to generate date ideas");
    } finally {
      setLoading(false);
    }
  };

  const getBudgetColor = (budget: string) => {
    switch (budget) {
      case 'Low': return 'bg-green-100 text-green-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'High': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5" />
            AI Date Planning Assistant
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="budget">Budget Range</Label>
              <Select onValueChange={(value) => setPreferences(prev => ({ ...prev, budget: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select budget" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low ($0-$30)</SelectItem>
                  <SelectItem value="medium">Medium ($30-$80)</SelectItem>
                  <SelectItem value="high">High ($80+)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="duration">Duration</Label>
              <Select onValueChange={(value) => setPreferences(prev => ({ ...prev, duration: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select duration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="short">1-2 hours</SelectItem>
                  <SelectItem value="medium">2-4 hours</SelectItem>
                  <SelectItem value="long">4+ hours</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="vibe">Date Vibe</Label>
              <Select onValueChange={(value) => setPreferences(prev => ({ ...prev, vibe: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select vibe" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="romantic">Romantic</SelectItem>
                  <SelectItem value="fun">Fun & Playful</SelectItem>
                  <SelectItem value="adventurous">Adventurous</SelectItem>
                  <SelectItem value="relaxed">Relaxed & Casual</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="location">Location Type</Label>
              <Select onValueChange={(value) => setPreferences(prev => ({ ...prev, location: value }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="indoor">Indoor</SelectItem>
                  <SelectItem value="outdoor">Outdoor</SelectItem>
                  <SelectItem value="mixed">Mixed</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button 
            onClick={generateDateIdeas} 
            disabled={loading}
            className="w-full"
          >
            {loading ? "Generating Ideas..." : "Generate Date Ideas"}
          </Button>

          {dateIdeas.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-medium">Your Personalized Date Ideas:</h3>
              {dateIdeas.map((idea, index) => (
                <Card key={index} className="border-l-4 border-l-primary">
                  <CardContent className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          {idea.icon}
                          <h4 className="font-medium">{idea.title}</h4>
                        </div>
                        <Badge className={`text-xs ${getBudgetColor(idea.budget)}`}>
                          {idea.budget} Budget
                        </Badge>
                      </div>
                      
                      <p className="text-sm text-muted-foreground">{idea.description}</p>
                      
                      <div className="flex flex-wrap gap-2 text-xs text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {idea.duration}
                        </div>
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {idea.location}
                        </div>
                      </div>
                      
                      <div>
                        <p className="text-xs font-medium mb-1">Pro Tips:</p>
                        <ul className="text-xs text-muted-foreground space-y-1">
                          {idea.tips.map((tip, tipIndex) => (
                            <li key={tipIndex}>• {tip}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}