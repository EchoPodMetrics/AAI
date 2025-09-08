import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Sparkles, 
  Camera, 
  FileText, 
  Tag, 
  TrendingUp,
  CheckCircle,
  AlertCircle,
  Lightbulb
} from 'lucide-react';
import { toast } from 'sonner';

interface OptimizationSuggestion {
  category: string;
  type: 'critical' | 'improvement' | 'optional';
  title: string;
  description: string;
  impact: 'High' | 'Medium' | 'Low';
  estimatedImprovement: string;
}

interface PhotoAnalysis {
  quality: number;
  attractiveness: number;
  diversity: number;
  suggestions: string[];
}

export default function ProfileOptimizationEngine() {
  const [activeTab, setActiveTab] = useState('overview');
  const [analyzing, setAnalyzing] = useState(false);
  const [optimizationScore, setOptimizationScore] = useState(73);

  const suggestions: OptimizationSuggestion[] = [
    {
      category: "Photos",
      type: "critical",
      title: "Add a clear headshot as your main photo",
      description: "Profiles with clear face shots get 40% more matches",
      impact: "High",
      estimatedImprovement: "+40% matches"
    },
    {
      category: "Bio",
      type: "improvement", 
      title: "Include specific hobbies and interests",
      description: "Mention 2-3 specific activities you enjoy to start conversations",
      impact: "Medium",
      estimatedImprovement: "+25% messages"
    },
    {
      category: "Photos",
      type: "improvement",
      title: "Add a full-body photo",
      description: "Show your lifestyle and personality through diverse photos",
      impact: "Medium", 
      estimatedImprovement: "+15% profile views"
    },
    {
      category: "Bio",
      type: "optional",
      title: "Add a conversation starter",
      description: "End your bio with a question or interesting fact",
      impact: "Low",
      estimatedImprovement: "+10% engagement"
    }
  ];

  const photoAnalysis: PhotoAnalysis = {
    quality: 85,
    attractiveness: 78,
    diversity: 60,
    suggestions: [
      "Add more lifestyle photos showing your interests",
      "Include a group photo to show social personality", 
      "Add a photo with good natural lighting",
      "Consider a professional headshot for main photo"
    ]
  };

  const bioOptimization = {
    length: { current: 180, optimal: "150-250", status: "good" },
    keywords: { current: 3, optimal: 5, missing: ["travel", "adventure"] },
    tone: { current: "friendly", suggestions: ["Add humor", "Be more specific"] },
    callToAction: { present: false, suggestion: "Ask a question at the end" }
  };

  const runOptimization = async () => {
    setAnalyzing(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      setOptimizationScore(prev => Math.min(prev + 15, 100));
      toast.success("Profile optimization complete!");
    } catch (error) {
      toast.error("Optimization failed");
    } finally {
      setAnalyzing(false);
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'improvement': return 'bg-yellow-100 text-yellow-800';
      case 'optional': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'critical': return <AlertCircle className="h-4 w-4" />;
      case 'improvement': return <TrendingUp className="h-4 w-4" />;
      case 'optional': return <Lightbulb className="h-4 w-4" />;
      default: return <CheckCircle className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle className="flex items-center gap-2">
              <Sparkles className="h-5 w-5" />
              AI Profile Optimization
            </CardTitle>
            <Button onClick={runOptimization} disabled={analyzing}>
              {analyzing ? "Analyzing..." : "Run Full Analysis"}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="text-center">
              <div className="text-3xl font-bold text-primary mb-2">{optimizationScore}%</div>
              <div className="text-sm text-muted-foreground mb-4">Profile Optimization Score</div>
              <Progress value={optimizationScore} className="h-3" />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-lg font-semibold">{suggestions.filter(s => s.type === 'critical').length}</div>
                <div className="text-sm text-red-600">Critical Issues</div>
              </div>
              <div>
                <div className="text-lg font-semibold">{suggestions.filter(s => s.type === 'improvement').length}</div>
                <div className="text-sm text-yellow-600">Improvements</div>
              </div>
              <div>
                <div className="text-lg font-semibold">{suggestions.filter(s => s.type === 'optional').length}</div>
                <div className="text-sm text-blue-600">Enhancements</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="photos">Photos</TabsTrigger>
          <TabsTrigger value="bio">Bio</TabsTrigger>
          <TabsTrigger value="keywords">Keywords</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4">
            {suggestions.map((suggestion, index) => (
              <Card key={index} className="border-l-4 border-l-primary">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex items-center gap-2">
                      {getTypeIcon(suggestion.type)}
                      <h3 className="font-medium">{suggestion.title}</h3>
                    </div>
                    <div className="flex gap-2">
                      <Badge className={`text-xs ${getTypeColor(suggestion.type)}`}>
                        {suggestion.type}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {suggestion.impact} Impact
                      </Badge>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">{suggestion.description}</p>
                  <div className="text-xs text-green-600 font-medium">
                    Expected: {suggestion.estimatedImprovement}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="photos" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Camera className="h-5 w-5" />
                Photo Analysis
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold">{photoAnalysis.quality}%</div>
                  <div className="text-sm text-muted-foreground">Photo Quality</div>
                  <Progress value={photoAnalysis.quality} className="mt-2" />
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{photoAnalysis.attractiveness}%</div>
                  <div className="text-sm text-muted-foreground">Appeal Score</div>
                  <Progress value={photoAnalysis.attractiveness} className="mt-2" />
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{photoAnalysis.diversity}%</div>
                  <div className="text-sm text-muted-foreground">Diversity</div>
                  <Progress value={photoAnalysis.diversity} className="mt-2" />
                </div>
              </div>
              
              <div className="space-y-2">
                <h4 className="font-medium">Photo Recommendations:</h4>
                {photoAnalysis.suggestions.map((suggestion, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    {suggestion}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="bio" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Bio Optimization
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="font-medium mb-2">Length Analysis</h4>
                  <div className="text-sm">
                    <div>Current: {bioOptimization.length.current} characters</div>
                    <div>Optimal: {bioOptimization.length.optimal}</div>
                    <Badge variant="outline" className="mt-1">
                      {bioOptimization.length.status}
                    </Badge>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-2">Tone & Style</h4>
                  <div className="text-sm">
                    <div>Current tone: {bioOptimization.tone.current}</div>
                    <div className="text-muted-foreground">
                      Suggestions: {bioOptimization.tone.suggestions.join(", ")}
                    </div>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Missing Elements</h4>
                <div className="space-y-2">
                  {!bioOptimization.callToAction.present && (
                    <div className="flex items-center gap-2 text-sm text-yellow-600">
                      <AlertCircle className="h-4 w-4" />
                      {bioOptimization.callToAction.suggestion}
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="keywords" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Tag className="h-5 w-5" />
                Keyword Optimization
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h4 className="font-medium mb-2">Current Keywords: {bioOptimization.keywords.current}/{bioOptimization.keywords.optimal}</h4>
                <Progress value={(bioOptimization.keywords.current / bioOptimization.keywords.optimal) * 100} />
              </div>
              
              <div>
                <h4 className="font-medium mb-2">Suggested Keywords to Add:</h4>
                <div className="flex gap-2 flex-wrap">
                  {bioOptimization.keywords.missing.map((keyword, index) => (
                    <Badge key={index} variant="outline">
                      {keyword}
                    </Badge>
                  ))}
                </div>
              </div>
              
              <div className="text-sm text-muted-foreground">
                Adding relevant keywords can increase your profile visibility by up to 30%
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}