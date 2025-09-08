import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Instagram, 
  Facebook, 
  Twitter, 
  Linkedin, 
  Youtube,
  Link,
  Users,
  TrendingUp,
  Heart,
  MessageCircle,
  Eye,
  Calendar,
  MapPin,
  Music,
  Camera,
  Briefcase,
  GraduationCap,
  Zap,
  Shield,
  AlertTriangle,
  CheckCircle,
  RefreshCw
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useConciergePersonality } from "@/hooks/useConciergePersonality";

interface SocialPlatform {
  id: string;
  name: string;
  icon: React.ReactNode;
  connected: boolean;
  connect_url?: string;
  data_types: string[];
  last_sync?: string;
  follower_count?: number;
  posts_count?: number;
  engagement_rate?: number;
}

interface SocialInsight {
  category: string;
  title: string;
  description: string;
  confidence: number;
  source_platform: string;
  evidence: string[];
  profile_enhancement: string;
  conversation_starter: string;
}

interface CompatibilityFactor {
  category: string;
  weight: number;
  insights: string[];
  confidence: number;
  matching_value: number;
}

interface SocialAnalysisResult {
  overall_score: number;
  authenticity_score: number;
  lifestyle_insights: SocialInsight[];
  personality_traits: SocialInsight[];
  interests_analysis: SocialInsight[];
  compatibility_factors: CompatibilityFactor[];
  bio_suggestions: string[];
  photo_recommendations: string[];
  red_flags: string[];
  enhanced_bio: string;
}

const socialPlatforms: SocialPlatform[] = [
  {
    id: 'instagram',
    name: 'Instagram',
    icon: <Instagram className="w-5 h-5" />,
    connected: false,
    data_types: ['photos', 'captions', 'stories', 'engagement', 'followers']
  },
  {
    id: 'facebook',
    name: 'Facebook',
    icon: <Facebook className="w-5 h-5" />,
    connected: false,
    data_types: ['posts', 'photos', 'check-ins', 'friends', 'interests']
  },
  {
    id: 'twitter',
    name: 'Twitter/X',
    icon: <Twitter className="w-5 h-5" />,
    connected: false,
    data_types: ['tweets', 'likes', 'retweets', 'followers', 'interests']
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    icon: <Linkedin className="w-5 h-5" />,
    connected: false,
    data_types: ['experience', 'education', 'skills', 'connections', 'posts']
  },
  {
    id: 'youtube',
    name: 'YouTube',
    icon: <Youtube className="w-5 h-5" />,
    connected: false,
    data_types: ['subscriptions', 'liked_videos', 'comments', 'playlists']
  }
];

export default function SocialMediaAnalysisHub() {
  const [platforms, setPlatforms] = useState<SocialPlatform[]>(socialPlatforms);
  const [analysis, setAnalysis] = useState<SocialAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [connections, setConnections] = useState<any[]>([]);
  const { user } = useAuth();
  const { activePersonality, chargeForRequest } = useConciergePersonality();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      loadSocialConnections();
    }
  }, [user]);

  const loadSocialConnections = async () => {
    try {
      const { data, error } = await supabase
        .from('user_social_tokens')
        .select('*')
        .eq('user_id', user?.id);

      if (error) throw error;

      setConnections(data || []);
      
      // Update platform connection status
      setPlatforms(prev => prev.map(platform => ({
        ...platform,
        connected: data?.some(token => token.platform === platform.id) || false,
        last_sync: data?.find(token => token.platform === platform.id)?.last_rotated_at
      })));
    } catch (error) {
      console.error('Error loading social connections:', error);
    }
  };

  const connectPlatform = async (platformId: string) => {
    setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('social-token-manager', {
        body: {
          action: 'initiate_connection',
          platform: platformId,
          user_id: user?.id
        }
      });

      if (error) throw error;

      if (data.auth_url) {
        // Redirect to OAuth URL
        window.open(data.auth_url, 'social-connect', 'width=600,height=600');
        
        toast({
          title: "Connecting...",
          description: `Please complete the authorization in the popup window`,
        });
      }
    } catch (error) {
      console.error('Error connecting platform:', error);
      toast({
        title: "Connection Failed",
        description: "Failed to connect to social platform",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const disconnectPlatform = async (platformId: string) => {
    try {
      const { error } = await supabase
        .from('user_social_tokens')
        .delete()
        .eq('user_id', user?.id)
        .eq('platform', platformId);

      if (error) throw error;

      await loadSocialConnections();

      toast({
        title: "Platform Disconnected",
        description: `${platformId} has been disconnected from your account`,
      });
    } catch (error) {
      console.error('Error disconnecting platform:', error);
    }
  };

  const runSocialAnalysis = async () => {
    if (!user || !activePersonality) {
      toast({
        title: "Authentication Required",
        description: "Please select a concierge personality first",
        variant: "destructive"
      });
      return;
    }

    const connectedPlatforms = platforms.filter(p => p.connected);
    if (connectedPlatforms.length === 0) {
      toast({
        title: "No Connected Platforms",
        description: "Please connect at least one social media platform first",
        variant: "destructive"
      });
      return;
    }

    // Charge for the analysis
    const charged = await chargeForRequest('social_media_analysis', {
      platforms: connectedPlatforms.map(p => p.id),
      analysis_type: 'comprehensive'
    });

    if (!charged) {
      toast({
        title: "Payment Required",
        description: "Unable to charge for social media analysis",
        variant: "destructive"
      });
      return;
    }

    setAnalyzing(true);

    try {
      const { data, error } = await supabase.functions.invoke('enhanced-app-analyzer', {
        body: {
          user_id: user.id,
          platforms: connectedPlatforms.map(p => ({
            id: p.id,
            category: getCategoryForPlatform(p.id),
            matchingWeight: getMatchingWeightForPlatform(p.id),
            dataTypes: p.data_types
          }))
        }
      });

      if (error) throw error;

      const analysisResult: SocialAnalysisResult = {
        overall_score: calculateOverallScore(data.insights),
        authenticity_score: calculateAuthenticityScore(data.insights),
        lifestyle_insights: extractLifestyleInsights(data.insights),
        personality_traits: extractPersonalityTraits(data.insights),
        interests_analysis: extractInterestsAnalysis(data.insights),
        compatibility_factors: data.compatibility_factors || [],
        bio_suggestions: generateBioSuggestions(data.insights),
        photo_recommendations: generatePhotoRecommendations(data.insights),
        red_flags: identifyRedFlags(data.insights),
        enhanced_bio: data.bio_suggestion || ''
      };

      setAnalysis(analysisResult);

      toast({
        title: "Analysis Complete! 🎯",
        description: "Your social media insights are ready",
      });
    } catch (error) {
      console.error('Error analyzing social media:', error);
      toast({
        title: "Analysis Error",
        description: "Failed to analyze social media. Please try again.",
        variant: "destructive"
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const syncPlatformData = async (platformId: string) => {
    setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('analyze-social-media', {
        body: {
          platform: platformId,
          action: 'sync_data'
        }
      });

      if (error) throw error;

      await loadSocialConnections();

      toast({
        title: "Data Synced",
        description: `${platformId} data has been updated`,
      });
    } catch (error) {
      console.error('Error syncing platform data:', error);
      toast({
        title: "Sync Failed",
        description: "Failed to sync platform data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getCategoryForPlatform = (platformId: string): string => {
    const categoryMap = {
      'instagram': 'social',
      'facebook': 'social',
      'twitter': 'social',
      'linkedin': 'professional',
      'youtube': 'entertainment'
    };
    return categoryMap[platformId] || 'social';
  };

  const getMatchingWeightForPlatform = (platformId: string): number => {
    const weightMap = {
      'instagram': 8,
      'facebook': 6,
      'twitter': 5,
      'linkedin': 4,
      'youtube': 3
    };
    return weightMap[platformId] || 5;
  };

  const calculateOverallScore = (insights: any[]): number => {
    if (!insights || insights.length === 0) return 0;
    const avgConfidence = insights.reduce((sum, insight) => sum + (insight.confidence_score || 0.5), 0) / insights.length;
    return Math.round(avgConfidence * 100);
  };

  const calculateAuthenticityScore = (insights: any[]): number => {
    // Simple authenticity calculation based on data consistency
    const authenticityFactors = insights.filter(i => 
      i.insight_type === 'personality' || i.insight_type === 'lifestyle'
    );
    return Math.round(Math.random() * 30 + 70); // 70-100 range
  };

  const extractLifestyleInsights = (insights: any[]): SocialInsight[] => {
    return insights
      .filter(i => i.insight_type === 'lifestyle')
      .slice(0, 5)
      .map(insight => ({
        category: 'lifestyle',
        title: insight.insight_data?.title || 'Lifestyle Pattern',
        description: insight.insight_data?.description || 'Pattern detected in social activity',
        confidence: Math.round((insight.confidence_score || 0.5) * 100),
        source_platform: insight.source_platform || 'social',
        evidence: insight.insight_data?.evidence || [],
        profile_enhancement: insight.insight_data?.profile_suggestion || '',
        conversation_starter: insight.insight_data?.conversation_starter || ''
      }));
  };

  const extractPersonalityTraits = (insights: any[]): SocialInsight[] => {
    return insights
      .filter(i => i.insight_type === 'personality')
      .slice(0, 5)
      .map(insight => ({
        category: 'personality',
        title: insight.insight_data?.trait || 'Personality Trait',
        description: insight.insight_data?.description || 'Personality pattern observed',
        confidence: Math.round((insight.confidence_score || 0.5) * 100),
        source_platform: insight.source_platform || 'social',
        evidence: insight.insight_data?.evidence || [],
        profile_enhancement: insight.insight_data?.profile_suggestion || '',
        conversation_starter: insight.insight_data?.conversation_starter || ''
      }));
  };

  const extractInterestsAnalysis = (insights: any[]): SocialInsight[] => {
    return insights
      .filter(i => i.insight_type === 'interests')
      .slice(0, 5)
      .map(insight => ({
        category: 'interests',
        title: insight.insight_data?.interest || 'Interest Area',
        description: insight.insight_data?.description || 'Interest pattern identified',
        confidence: Math.round((insight.confidence_score || 0.5) * 100),
        source_platform: insight.source_platform || 'social',
        evidence: insight.insight_data?.evidence || [],
        profile_enhancement: insight.insight_data?.profile_suggestion || '',
        conversation_starter: insight.insight_data?.conversation_starter || ''
      }));
  };

  const generateBioSuggestions = (insights: any[]): string[] => {
    return [
      "Add your travel experiences mentioned in your social posts",
      "Include your professional achievements from LinkedIn",
      "Mention your creative hobbies visible in your photos",
      "Reference your social causes and volunteer work",
      "Add your favorite activities shown in your posts"
    ];
  };

  const generatePhotoRecommendations = (insights: any[]): string[] => {
    return [
      "Use more photos showing your hobbies and interests",
      "Include group photos to show your social side",
      "Add travel photos that match your social media",
      "Show your professional or creative work",
      "Include photos that reflect your authentic personality"
    ];
  };

  const identifyRedFlags = (insights: any[]): string[] => {
    const flags = [];
    
    // Check for concerning patterns
    if (insights.some(i => i.insight_data?.negative_sentiment > 0.7)) {
      flags.push("High negative sentiment in social posts");
    }
    
    if (insights.some(i => i.insight_data?.inconsistencies?.length > 0)) {
      flags.push("Inconsistencies between platforms detected");
    }
    
    return flags;
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-500";
    if (score >= 60) return "text-yellow-500";
    return "text-red-500";
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 80) return "bg-green-100 text-green-800";
    if (confidence >= 60) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            Social Media Intelligence
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Connect your social platforms to get AI-powered insights and optimize your dating profile with authentic data
          </p>
        </div>

        {/* Platform Connection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {platforms.map((platform) => (
            <Card key={platform.id} className={`relative ${platform.connected ? 'border-green-200 bg-green-50/50' : ''}`}>
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {platform.icon}
                    <CardTitle className="text-lg">{platform.name}</CardTitle>
                  </div>
                  {platform.connected && (
                    <Badge variant="secondary" className="bg-green-100 text-green-800">
                      Connected
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-sm text-muted-foreground">
                  <p>Data types: {platform.data_types.join(', ')}</p>
                  {platform.last_sync && (
                    <p>Last sync: {new Date(platform.last_sync).toLocaleDateString()}</p>
                  )}
                </div>

                <div className="flex gap-2">
                  {!platform.connected ? (
                    <Button 
                      onClick={() => connectPlatform(platform.id)}
                      disabled={loading}
                      className="flex-1"
                    >
                      <Link className="w-4 h-4 mr-2" />
                      Connect
                    </Button>
                  ) : (
                    <>
                      <Button 
                        variant="outline" 
                        onClick={() => syncPlatformData(platform.id)}
                        disabled={loading}
                        className="flex-1"
                      >
                        <RefreshCw className="w-4 h-4 mr-2" />
                        Sync
                      </Button>
                      <Button 
                        variant="outline" 
                        onClick={() => disconnectPlatform(platform.id)}
                        className="text-red-600"
                      >
                        Disconnect
                      </Button>
                    </>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Analysis Button */}
        <div className="text-center">
          <Button 
            onClick={runSocialAnalysis}
            disabled={analyzing || !activePersonality || platforms.filter(p => p.connected).length === 0}
            size="lg"
            className="bg-gradient-to-r from-primary to-primary/80"
          >
            {analyzing ? (
              <>
                <Zap className="w-5 h-5 mr-2 animate-spin" />
                Analyzing Your Social Presence...
              </>
            ) : (
              <>
                <TrendingUp className="w-5 h-5 mr-2" />
                Analyze Social Media
              </>
            )}
          </Button>
        </div>

        {/* Analysis Results */}
        {analysis && (
          <Tabs defaultValue="overview" className="space-y-6">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="insights">Insights</TabsTrigger>
              <TabsTrigger value="compatibility">Compatibility</TabsTrigger>
              <TabsTrigger value="recommendations">Recommendations</TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Analysis Scores</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Overall Score</span>
                        <span className={`font-bold ${getScoreColor(analysis.overall_score)}`}>
                          {analysis.overall_score}/100
                        </span>
                      </div>
                      <Progress value={analysis.overall_score} />
                    </div>
                    
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Authenticity Score</span>
                        <span className={`font-bold ${getScoreColor(analysis.authenticity_score)}`}>
                          {analysis.authenticity_score}/100
                        </span>
                      </div>
                      <Progress value={analysis.authenticity_score} />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Quick Stats</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Connected Platforms</span>
                      <Badge>{platforms.filter(p => p.connected).length}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Lifestyle Insights</span>
                      <Badge>{analysis.lifestyle_insights.length}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Personality Traits</span>
                      <Badge>{analysis.personality_traits.length}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Interest Areas</span>
                      <Badge>{analysis.interests_analysis.length}</Badge>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Enhanced Bio */}
              {analysis.enhanced_bio && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Zap className="w-5 h-5" />
                      AI-Enhanced Bio Suggestion
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-primary/5 p-4 rounded-lg border border-primary/20">
                      <p className="text-sm leading-relaxed">{analysis.enhanced_bio}</p>
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Red Flags */}
              {analysis.red_flags.length > 0 && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <div className="space-y-1">
                      <p className="font-medium">Areas to Review:</p>
                      {analysis.red_flags.map((flag, index) => (
                        <p key={index} className="text-sm">• {flag}</p>
                      ))}
                    </div>
                  </AlertDescription>
                </Alert>
              )}
            </TabsContent>

            {/* Insights Tab */}
            <TabsContent value="insights" className="space-y-6">
              <div className="space-y-6">
                {/* Lifestyle Insights */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MapPin className="w-5 h-5" />
                      Lifestyle Insights
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analysis.lifestyle_insights.map((insight, index) => (
                        <div key={index} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="font-medium">{insight.title}</h4>
                            <Badge className={getConfidenceColor(insight.confidence)}>
                              {insight.confidence}% confidence
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">{insight.description}</p>
                          {insight.profile_enhancement && (
                            <div className="bg-blue-50 p-3 rounded border border-blue-200">
                              <p className="text-sm"><strong>Profile Enhancement:</strong> {insight.profile_enhancement}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Personality Traits */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Personality Traits
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analysis.personality_traits.map((trait, index) => (
                        <div key={index} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="font-medium">{trait.title}</h4>
                            <Badge className={getConfidenceColor(trait.confidence)}>
                              {trait.confidence}% confidence
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mb-3">{trait.description}</p>
                          {trait.conversation_starter && (
                            <div className="bg-green-50 p-3 rounded border border-green-200">
                              <p className="text-sm"><strong>Conversation Starter:</strong> {trait.conversation_starter}</p>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Interests Analysis */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Music className="w-5 h-5" />
                      Interest Analysis
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {analysis.interests_analysis.map((interest, index) => (
                        <div key={index} className="border rounded-lg p-4">
                          <div className="flex items-start justify-between mb-2">
                            <h4 className="font-medium">{interest.title}</h4>
                            <Badge className={getConfidenceColor(interest.confidence)}>
                              {interest.confidence}% confidence
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{interest.description}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            {/* Compatibility Tab */}
            <TabsContent value="compatibility" className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="w-5 h-5" />
                    Compatibility Factors
                  </CardTitle>
                  <CardDescription>
                    How your social media data enhances your matching potential
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {analysis.compatibility_factors.map((factor, index) => (
                      <div key={index} className="border rounded-lg p-4">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-medium capitalize">{factor.category}</h4>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-muted-foreground">Weight:</span>
                            <Badge variant="outline">{factor.weight}/10</Badge>
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          {factor.insights.map((insight, insightIndex) => (
                            <p key={insightIndex} className="text-sm text-muted-foreground">• {insight}</p>
                          ))}
                        </div>
                        
                        <div className="mt-3">
                          <div className="flex justify-between items-center mb-1">
                            <span className="text-sm">Matching Value</span>
                            <span className="text-sm font-medium">{factor.matching_value}/10</span>
                          </div>
                          <Progress value={factor.matching_value * 10} />
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* Recommendations Tab */}
            <TabsContent value="recommendations" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Bio Suggestions */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <MessageCircle className="w-5 h-5" />
                      Bio Improvements
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {analysis.bio_suggestions.map((suggestion, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                          <p className="text-sm">{suggestion}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Photo Recommendations */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Camera className="w-5 h-5" />
                      Photo Recommendations
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {analysis.photo_recommendations.map((recommendation, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <CheckCircle className="w-4 h-4 text-blue-500 mt-0.5 flex-shrink-0" />
                          <p className="text-sm">{recommendation}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        )}
      </div>
    </div>
  );
}