import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  TrendingUp, 
  Eye, 
  Heart, 
  MessageCircle, 
  Camera, 
  Sparkles, 
  Target, 
  AlertTriangle, 
  CheckCircle,
  Lightbulb,
  BarChart3,
  Users
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useConciergePersonality } from "@/hooks/useConciergePersonality";

interface ProfileAnalysis {
  overall_score: number;
  completeness_score: number;
  attractiveness_score: number;
  authenticity_score: number;
  engagement_potential: number;
  areas_for_improvement: string[];
  strengths: string[];
  photo_analysis: {
    quality_score: number;
    variety_score: number;
    recommendations: string[];
  };
  bio_analysis: {
    length_score: number;
    engagement_score: number;
    authenticity_score: number;
    suggestions: string[];
  };
  interest_analysis: {
    diversity_score: number;
    conversation_starters: string[];
    missing_categories: string[];
  };
  competitive_insights: {
    percentile_ranking: number;
    comparison_metrics: any;
  };
}

interface OptimizationSuggestion {
  category: string;
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  impact_score: number;
  implementation_difficulty: 'easy' | 'medium' | 'hard';
  action_items: string[];
}

export default function ProfileOptimizationHub() {
  const [analysis, setAnalysis] = useState<ProfileAnalysis | null>(null);
  const [suggestions, setSuggestions] = useState<OptimizationSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const { user } = useAuth();
  const { activePersonality, chargeForRequest } = useConciergePersonality();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      loadProfile();
    }
  }, [user]);

  const loadProfile = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (error) throw error;
      setProfile(data);
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const runProfileAnalysis = async () => {
    if (!user || !activePersonality) {
      toast({
        title: "Authentication Required",
        description: "Please select a concierge personality first",
        variant: "destructive"
      });
      return;
    }

    // Charge for the analysis
    const charged = await chargeForRequest('profile_analysis', {
      analysis_type: 'comprehensive_optimization'
    });

    if (!charged) {
      toast({
        title: "Payment Required",
        description: "Unable to charge for profile analysis",
        variant: "destructive"
      });
      return;
    }

    setAnalyzing(true);

    try {
      const { data, error } = await supabase.functions.invoke('profile-optimization', {
        body: {
          personality_id: activePersonality.id,
          analysis_type: 'comprehensive',
          include_competitive_insights: true
        }
      });

      if (error) throw error;

      setAnalysis(data.analysis);
      setSuggestions(data.suggestions);

      toast({
        title: "Analysis Complete! 🎯",
        description: "Your profile optimization insights are ready",
      });
    } catch (error) {
      console.error('Error analyzing profile:', error);
      toast({
        title: "Analysis Error",
        description: "Failed to analyze profile. Please try again.",
        variant: "destructive"
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const implementSuggestion = async (suggestion: OptimizationSuggestion) => {
    setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('profile-optimization', {
        body: {
          personality_id: activePersonality?.id,
          action: 'implement_suggestion',
          suggestion_id: suggestion.category,
          suggestion_data: suggestion
        }
      });

      if (error) throw error;

      toast({
        title: "Suggestion Applied! ✨",
        description: `${suggestion.title} has been implemented`,
      });

      // Reload profile and analysis
      await loadProfile();
    } catch (error) {
      console.error('Error implementing suggestion:', error);
      toast({
        title: "Implementation Error",
        description: "Failed to apply suggestion",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-500";
    if (score >= 60) return "text-yellow-500";
    return "text-red-500";
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return "bg-red-100 text-red-800 border-red-200";
      case 'medium': return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case 'low': return "bg-green-100 text-green-800 border-green-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            Profile Optimization Center
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Get AI-powered insights to optimize your dating profile for maximum engagement and authentic connections
          </p>
          
          {!analysis && (
            <Button 
              onClick={runProfileAnalysis}
              disabled={analyzing || !activePersonality}
              size="lg"
              className="bg-gradient-to-r from-primary to-primary/80"
            >
              {analyzing ? (
                <>
                  <Sparkles className="w-5 h-5 mr-2 animate-spin" />
                  Analyzing Profile...
                </>
              ) : (
                <>
                  <TrendingUp className="w-5 h-5 mr-2" />
                  Analyze My Profile
                </>
              )}
            </Button>
          )}
        </div>

        {/* Analysis Results */}
        {analysis && (
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="detailed">Detailed Analysis</TabsTrigger>
              <TabsTrigger value="suggestions">Suggestions</TabsTrigger>
              <TabsTrigger value="competitive">Competitive Insights</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Overall Score</p>
                        <p className={`text-2xl font-bold ${getScoreColor(analysis.overall_score)}`}>
                          {analysis.overall_score}/100
                        </p>
                      </div>
                      <BarChart3 className="w-8 h-8 text-primary" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Completeness</p>
                        <p className={`text-2xl font-bold ${getScoreColor(analysis.completeness_score)}`}>
                          {analysis.completeness_score}%
                        </p>
                      </div>
                      <CheckCircle className="w-8 h-8 text-primary" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Attractiveness</p>
                        <p className={`text-2xl font-bold ${getScoreColor(analysis.attractiveness_score)}`}>
                          {analysis.attractiveness_score}/100
                        </p>
                      </div>
                      <Eye className="w-8 h-8 text-primary" />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Engagement</p>
                        <p className={`text-2xl font-bold ${getScoreColor(analysis.engagement_potential)}`}>
                          {analysis.engagement_potential}%
                        </p>
                      </div>
                      <MessageCircle className="w-8 h-8 text-primary" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Strengths and Areas for Improvement */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-500" />
                      Your Strengths
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {analysis.strengths.map((strength, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <div className="w-2 h-2 bg-green-500 rounded-full mt-2 flex-shrink-0" />
                          <p className="text-sm">{strength}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-yellow-500" />
                      Areas for Improvement
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {analysis.areas_for_improvement.map((area, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2 flex-shrink-0" />
                          <p className="text-sm">{area}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Detailed Analysis Tab */}
            <TabsContent value="detailed" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Photo Analysis */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Camera className="w-5 h-5" />
                      Photo Analysis
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm">Quality Score</span>
                        <span className="font-medium">{analysis.photo_analysis.quality_score}/100</span>
                      </div>
                      <Progress value={analysis.photo_analysis.quality_score} />
                    </div>
                    
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm">Variety Score</span>
                        <span className="font-medium">{analysis.photo_analysis.variety_score}/100</span>
                      </div>
                      <Progress value={analysis.photo_analysis.variety_score} />
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm font-medium">Recommendations:</p>
                      {analysis.photo_analysis.recommendations.map((rec, index) => (
                        <p key={index} className="text-xs text-muted-foreground">{rec}</p>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Bio Analysis */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Sparkles className="w-5 h-5" />
                      Bio Analysis
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm">Length Score</span>
                        <span className="font-medium">{analysis.bio_analysis.length_score}/100</span>
                      </div>
                      <Progress value={analysis.bio_analysis.length_score} />
                    </div>
                    
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm">Engagement Score</span>
                        <span className="font-medium">{analysis.bio_analysis.engagement_score}/100</span>
                      </div>
                      <Progress value={analysis.bio_analysis.engagement_score} />
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm font-medium">Suggestions:</p>
                      {analysis.bio_analysis.suggestions.map((suggestion, index) => (
                        <p key={index} className="text-xs text-muted-foreground">{suggestion}</p>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Interest Analysis */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="w-5 h-5" />
                      Interest Analysis
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm">Diversity Score</span>
                        <span className="font-medium">{analysis.interest_analysis.diversity_score}/100</span>
                      </div>
                      <Progress value={analysis.interest_analysis.diversity_score} />
                    </div>
                    
                    <div className="space-y-2">
                      <p className="text-sm font-medium">Conversation Starters:</p>
                      {analysis.interest_analysis.conversation_starters.slice(0, 3).map((starter, index) => (
                        <p key={index} className="text-xs text-muted-foreground">{starter}</p>
                      ))}
                    </div>

                    {analysis.interest_analysis.missing_categories.length > 0 && (
                      <div className="space-y-2">
                        <p className="text-sm font-medium">Missing Categories:</p>
                        <div className="flex flex-wrap gap-1">
                          {analysis.interest_analysis.missing_categories.map((category, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {category}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Suggestions Tab */}
            <TabsContent value="suggestions" className="space-y-6">
              <div className="space-y-4">
                {suggestions.map((suggestion, index) => (
                  <Card key={index}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <CardTitle className="text-lg">{suggestion.title}</CardTitle>
                            <Badge className={getPriorityColor(suggestion.priority)}>
                              {suggestion.priority} priority
                            </Badge>
                          </div>
                          <CardDescription>{suggestion.description}</CardDescription>
                        </div>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground">
                          <div className="text-center">
                            <div className="font-medium">{suggestion.impact_score}/10</div>
                            <div>Impact</div>
                          </div>
                          <div className="text-center">
                            <div className="font-medium capitalize">{suggestion.implementation_difficulty}</div>
                            <div>Difficulty</div>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <p className="text-sm font-medium mb-2">Action Items:</p>
                          <div className="space-y-1">
                            {suggestion.action_items.map((item, itemIndex) => (
                              <div key={itemIndex} className="flex items-start gap-2">
                                <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0" />
                                <p className="text-sm text-muted-foreground">{item}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                        
                        <Button 
                          onClick={() => implementSuggestion(suggestion)}
                          disabled={loading}
                          variant="outline"
                          className="w-full"
                        >
                          <Lightbulb className="w-4 h-4 mr-2" />
                          Implement This Suggestion
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* Competitive Insights Tab */}
            <TabsContent value="competitive" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Competitive Analysis
                  </CardTitle>
                  <CardDescription>
                    See how your profile compares to others in your area and age range
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="text-center space-y-2">
                    <div className="text-3xl font-bold text-primary">
                      {analysis.competitive_insights.percentile_ranking}th
                    </div>
                    <div className="text-muted-foreground">
                      Percentile - Better than {analysis.competitive_insights.percentile_ranking}% of profiles
                    </div>
                  </div>

                  <Alert>
                    <TrendingUp className="h-4 w-4" />
                    <AlertDescription>
                      Profiles with scores like yours typically receive 
                      {analysis.competitive_insights.percentile_ranking > 75 ? " 3-5x more " : 
                       analysis.competitive_insights.percentile_ranking > 50 ? " 2-3x more " : " similar "} 
                      likes and matches compared to average profiles.
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-4">
                    <p className="font-medium">Key Competitive Advantages:</p>
                    {analysis.strengths.slice(0, 3).map((strength, index) => (
                      <div key={index} className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span className="text-sm">{strength}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}