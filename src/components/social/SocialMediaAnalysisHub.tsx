import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Instagram, 
  Twitter, 
  Facebook, 
  Linkedin, 
  Camera, 
  Heart, 
  MessageCircle,
  Share,
  TrendingUp,
  Eye,
  Users,
  Calendar,
  Award,
  AlertTriangle,
  CheckCircle,
  Link,
  RefreshCw
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

interface SocialProfile {
  platform: string;
  username: string;
  connected: boolean;
  last_updated: string;
  analysis_data: {
    profile_strength: number;
    content_quality: number;
    engagement_rate: number;
    red_flags: string[];
    green_flags: string[];
    personality_traits: string[];
    lifestyle_indicators: string[];
    dating_compatibility_score: number;
  };
}

interface ContentAnalysis {
  platform: string;
  recent_posts: Array<{
    type: string;
    engagement: number;
    sentiment: 'positive' | 'neutral' | 'negative';
    themes: string[];
    dating_relevance: number;
  }>;
  content_themes: string[];
  posting_frequency: string;
  audience_demographics: any;
}

interface CompatibilityInsights {
  overall_score: number;
  personality_match: number;
  lifestyle_compatibility: number;
  shared_interests: string[];
  potential_concerns: string[];
  conversation_starters: string[];
  date_suggestions: string[];
}

const platformIcons = {
  instagram: <Instagram className="w-5 h-5" />,
  twitter: <Twitter className="w-5 h-5" />,
  facebook: <Facebook className="w-5 h-5" />,
  linkedin: <Linkedin className="w-5 h-5" />
};

export default function SocialMediaAnalysisHub() {
  const [profiles, setProfiles] = useState<SocialProfile[]>([]);
  const [contentAnalysis, setContentAnalysis] = useState<ContentAnalysis[]>([]);
  const [compatibility, setCompatibility] = useState<CompatibilityInsights | null>(null);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<string>('');
  
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchConnectedProfiles();
    }
  }, [user]);

  const fetchConnectedProfiles = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('user_social_connections')
        .select('*')
        .eq('user_id', user.id);

      if (error) throw error;

      // Transform the data to match our interface
      const transformedProfiles: SocialProfile[] = data?.map(connection => ({
        platform: connection.platform,
        username: connection.platform_user_id || 'Connected',
        connected: connection.status === 'active',
        last_updated: connection.updated_at,
        analysis_data: connection.connection_data?.analysis || {
          profile_strength: 0,
          content_quality: 0,
          engagement_rate: 0,
          red_flags: [],
          green_flags: [],
          personality_traits: [],
          lifestyle_indicators: [],
          dating_compatibility_score: 0
        }
      })) || [];

      setProfiles(transformedProfiles);
    } catch (error) {
      console.error('Error fetching social profiles:', error);
      toast({
        title: "Connection Error",
        description: "Failed to load social media connections",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const connectPlatform = async (platform: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('analyze-social-media', {
        body: {
          action: 'connect_platform',
          platform,
          user_id: user?.id
        }
      });

      if (error) throw error;

      toast({
        title: "Connection Initiated",
        description: `Connecting to ${platform}. Please complete the authorization process.`,
      });

      // Redirect to platform auth URL if provided
      if (data.auth_url) {
        window.open(data.auth_url, '_blank');
      }
    } catch (error) {
      console.error('Error connecting platform:', error);
      toast({
        title: "Connection Failed",
        description: `Failed to connect to ${platform}`,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const analyzeProfile = async (platform: string) => {
    if (!user) return;

    setAnalyzing(true);
    try {
      const { data, error } = await supabase.functions.invoke('analyze-social-media', {
        body: {
          action: 'analyze_profile',
          platform,
          user_id: user.id
        }
      });

      if (error) throw error;

      // Update the profile with new analysis data
      setProfiles(prev => prev.map(profile => 
        profile.platform === platform 
          ? { ...profile, analysis_data: data.analysis }
          : profile
      ));

      setContentAnalysis(prev => {
        const filtered = prev.filter(analysis => analysis.platform !== platform);
        return [...filtered, data.content_analysis];
      });

      toast({
        title: "Analysis Complete! 📊",
        description: `Successfully analyzed ${platform} profile`,
      });
    } catch (error) {
      console.error('Error analyzing profile:', error);
      toast({
        title: "Analysis Failed",
        description: `Failed to analyze ${platform} profile`,
        variant: "destructive"
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const generateCompatibilityInsights = async (targetUserId: string) => {
    if (!user) return;

    setAnalyzing(true);
    try {
      const { data, error } = await supabase.functions.invoke('analyze-social-media', {
        body: {
          action: 'compatibility_analysis',
          user_id: user.id,
          target_user_id: targetUserId
        }
      });

      if (error) throw error;

      setCompatibility(data.compatibility_insights);
      
      toast({
        title: "Compatibility Analysis Ready! 💕",
        description: "Generated insights for better connections",
      });
    } catch (error) {
      console.error('Error generating compatibility insights:', error);
      toast({
        title: "Analysis Failed",
        description: "Failed to generate compatibility insights",
        variant: "destructive"
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getPlatformIcon = (platform: string) => {
    return platformIcons[platform as keyof typeof platformIcons] || <Share className="w-5 h-5" />;
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            Social Media Intelligence
          </h1>
          <p className="text-muted-foreground">
            Connect your social profiles for deep personality insights and compatibility analysis
          </p>
        </div>

        <Tabs defaultValue="connections" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="connections">Connected Profiles</TabsTrigger>
            <TabsTrigger value="analysis">Content Analysis</TabsTrigger>
            <TabsTrigger value="compatibility">Compatibility</TabsTrigger>
          </TabsList>

          {/* Connections Tab */}
          <TabsContent value="connections" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {['instagram', 'twitter', 'facebook', 'linkedin'].map((platform) => {
                const profile = profiles.find(p => p.platform === platform);
                
                return (
                  <Card key={platform}>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          {getPlatformIcon(platform)}
                          <span className="capitalize">{platform}</span>
                        </div>
                        {profile?.connected ? (
                          <Badge variant="secondary" className="text-green-600">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Connected
                          </Badge>
                        ) : (
                          <Badge variant="outline">Not Connected</Badge>
                        )}
                      </CardTitle>
                    </CardHeader>
                    
                    <CardContent className="space-y-4">
                      {profile?.connected ? (
                        <div className="space-y-3">
                          <div className="grid grid-cols-3 gap-4 text-sm">
                            <div className="text-center">
                              <div className={`font-bold ${getScoreColor(profile.analysis_data.profile_strength)}`}>
                                {profile.analysis_data.profile_strength}/100
                              </div>
                              <div className="text-muted-foreground">Profile</div>
                            </div>
                            <div className="text-center">
                              <div className={`font-bold ${getScoreColor(profile.analysis_data.content_quality)}`}>
                                {profile.analysis_data.content_quality}/100
                              </div>
                              <div className="text-muted-foreground">Content</div>
                            </div>
                            <div className="text-center">
                              <div className={`font-bold ${getScoreColor(profile.analysis_data.engagement_rate)}`}>
                                {profile.analysis_data.engagement_rate}%
                              </div>
                              <div className="text-muted-foreground">Engagement</div>
                            </div>
                          </div>

                          {profile.analysis_data.personality_traits.length > 0 && (
                            <div>
                              <p className="text-sm font-medium mb-2">Personality Traits</p>
                              <div className="flex flex-wrap gap-1">
                                {profile.analysis_data.personality_traits.slice(0, 3).map((trait, index) => (
                                  <Badge key={index} variant="outline" className="text-xs">
                                    {trait}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="flex gap-2">
                            <Button 
                              size="sm" 
                              onClick={() => analyzeProfile(platform)}
                              disabled={analyzing}
                            >
                              <RefreshCw className="w-3 h-3 mr-1" />
                              Re-analyze
                            </Button>
                          </div>
                        </div>
                      ) : (
                        <div className="text-center space-y-3">
                          <p className="text-sm text-muted-foreground">
                            Connect your {platform} account for AI insights
                          </p>
                          <Button 
                            onClick={() => connectPlatform(platform)}
                            disabled={loading}
                            className="w-full"
                          >
                            <Link className="w-4 h-4 mr-2" />
                            Connect {platform}
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          {/* Analysis Tab */}
          <TabsContent value="analysis" className="space-y-4">
            {contentAnalysis.length > 0 ? (
              contentAnalysis.map((analysis, index) => (
                <Card key={index}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      {getPlatformIcon(analysis.platform)}
                      <span className="capitalize">{analysis.platform} Content Analysis</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm font-medium mb-2">Content Themes</p>
                        <div className="flex flex-wrap gap-1">
                          {analysis.content_themes.map((theme, i) => (
                            <Badge key={i} variant="secondary" className="text-xs">
                              {theme}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium mb-2">Posting Frequency</p>
                        <Badge variant="outline">{analysis.posting_frequency}</Badge>
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium mb-2">Recent Posts</p>
                        <p className="text-sm text-muted-foreground">
                          {analysis.recent_posts.length} analyzed
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium mb-2">Post Engagement</p>
                        <div className="space-y-2">
                          {analysis.recent_posts.slice(0, 3).map((post, i) => (
                            <div key={i} className="flex justify-between items-center">
                              <span className="text-xs capitalize">{post.type}</span>
                              <div className="flex items-center gap-2">
                                <Badge 
                                  variant="outline" 
                                  className={`text-xs ${
                                    post.sentiment === 'positive' ? 'text-green-600' :
                                    post.sentiment === 'negative' ? 'text-red-600' : 
                                    'text-gray-600'
                                  }`}
                                >
                                  {post.sentiment}
                                </Badge>
                                <span className="text-xs">{post.engagement}% engagement</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <p className="text-sm font-medium mb-2">Dating Relevance</p>
                        <div className="space-y-1">
                          {analysis.recent_posts.slice(0, 3).map((post, i) => (
                            <div key={i} className="flex justify-between items-center">
                              <span className="text-xs capitalize">{post.type}</span>
                              <Progress 
                                value={post.dating_relevance} 
                                className="w-16 h-2"
                              />
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <Camera className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="font-medium mb-2">No Content Analysis Available</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Connect your social media accounts and run analysis to see insights here
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Compatibility Tab */}
          <TabsContent value="compatibility" className="space-y-4">
            {compatibility ? (
              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Heart className="w-5 h-5" />
                      Compatibility Overview
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="text-center">
                        <div className={`text-3xl font-bold ${getScoreColor(compatibility.overall_score)}`}>
                          {compatibility.overall_score}%
                        </div>
                        <p className="text-sm text-muted-foreground">Overall Match</p>
                      </div>
                      <div className="text-center">
                        <div className={`text-3xl font-bold ${getScoreColor(compatibility.personality_match)}`}>
                          {compatibility.personality_match}%
                        </div>
                        <p className="text-sm text-muted-foreground">Personality</p>
                      </div>
                      <div className="text-center">
                        <div className={`text-3xl font-bold ${getScoreColor(compatibility.lifestyle_compatibility)}`}>
                          {compatibility.lifestyle_compatibility}%
                        </div>
                        <p className="text-sm text-muted-foreground">Lifestyle</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-green-600">
                        <CheckCircle className="w-5 h-5" />
                        Shared Interests
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {compatibility.shared_interests.map((interest, index) => (
                          <Badge key={index} variant="secondary" className="text-green-700">
                            {interest}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-yellow-600">
                        <AlertTriangle className="w-5 h-5" />
                        Potential Concerns
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-1">
                        {compatibility.potential_concerns.map((concern, index) => (
                          <p key={index} className="text-sm">• {concern}</p>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <MessageCircle className="w-5 h-5" />
                        Conversation Starters
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {compatibility.conversation_starters.map((starter, index) => (
                          <div key={index} className="p-2 bg-muted rounded text-sm">
                            {starter}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Calendar className="w-5 h-5" />
                        Date Suggestions
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-1">
                        {compatibility.date_suggestions.map((suggestion, index) => (
                          <p key={index} className="text-sm">• {suggestion}</p>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <Users className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="font-medium mb-2">No Compatibility Analysis</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Generate compatibility insights with potential matches based on social media analysis
                  </p>
                  <Button onClick={() => {/* Add match selection logic */}} disabled>
                    Analyze Compatibility
                  </Button>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}