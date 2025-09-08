import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { CheckCircle, AlertCircle, Instagram, Linkedin, Twitter, Music, Heart, Shield } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

interface SocialPlatform {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  description: string;
  dataTypes: string[];
  connected: boolean;
  permissions: string[];
}

const socialPlatforms: SocialPlatform[] = [
  {
    id: 'instagram',
    name: 'Instagram',
    icon: <Instagram className="w-5 h-5" />,
    color: 'from-pink-500 to-purple-600',
    description: 'Analyze your photos, interests, and lifestyle',
    dataTypes: ['Photos', 'Interests', 'Lifestyle', 'Visual Preferences'],
    connected: false,
    permissions: ['basic_info', 'user_media']
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    icon: <Linkedin className="w-5 h-5" />,
    color: 'from-blue-600 to-blue-700',
    description: 'Extract professional info and personality traits',
    dataTypes: ['Career', 'Education', 'Skills', 'Professional Network'],
    connected: false,
    permissions: ['r_liteprofile', 'r_emailaddress']
  },
  {
    id: 'twitter',
    name: 'Twitter/X',
    icon: <Twitter className="w-5 h-5" />,
    color: 'from-sky-400 to-sky-600',
    description: 'Understand your personality and communication style',
    dataTypes: ['Personality', 'Interests', 'Communication Style', 'Values'],
    connected: false,
    permissions: ['tweet.read', 'users.read']
  },
  {
    id: 'spotify',
    name: 'Spotify',
    icon: <Music className="w-5 h-5" />,
    color: 'from-green-500 to-green-600',
    description: 'Music taste reveals personality and lifestyle',
    dataTypes: ['Music Preferences', 'Personality Traits', 'Lifestyle'],
    connected: false,
    permissions: ['user-read-recently-played', 'user-top-read']
  }
];

export default function SocialMediaConnector() {
  const [platforms, setPlatforms] = useState(socialPlatforms);
  const [loading, setLoading] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [insights, setInsights] = useState<any[]>([]);
  const [showInsights, setShowInsights] = useState(false);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      loadConnectedPlatforms();
    }
  }, [user]);

  const loadConnectedPlatforms = async () => {
    if (!user) return;

    try {
      // Use the secure function to get non-sensitive token status
      const { data, error } = await supabase
        .rpc('get_user_social_token_status');

      if (error) throw error;

      const connectedPlatforms = (data || [])
        .filter(token => token.has_access_token)
        .map(token => token.platform);
        
      setPlatforms(platforms.map(platform => ({
        ...platform,
        connected: connectedPlatforms.includes(platform.id)
      })));
    } catch (error) {
      console.error('Error loading connections:', error);
    }
  };

  const connectPlatform = async (platformId: string) => {
    setLoading(true);
    try {
      // In a real implementation, this would redirect to OAuth flow
      // For demo purposes, we'll simulate a connection
      
      // Simulate OAuth redirect
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const { error } = await supabase
        .from('user_social_connections')
        .insert({
          user_id: user?.id,
          platform: platformId,
          platform_username: `demo_${platformId}_user`,
          profile_data: {
            connected_at: new Date().toISOString(),
            demo_data: true
          },
          permissions_granted: platforms.find(p => p.id === platformId)?.permissions || [],
          is_active: true
        });

      if (error) throw error;

      setPlatforms(platforms.map(platform => 
        platform.id === platformId 
          ? { ...platform, connected: true }
          : platform
      ));

      toast({
        title: "Connected!",
        description: `Successfully connected ${platformId}`,
      });
    } catch (error) {
      console.error('Error connecting platform:', error);
      toast({
        title: "Connection Failed",
        description: "Failed to connect platform",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const startAIAnalysis = async () => {
    const connectedPlatforms = platforms.filter(p => p.connected);
    if (connectedPlatforms.length === 0) {
      toast({
        title: "No Platforms Connected",
        description: "Please connect at least one social media platform",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    setAnalysisStep(1);

    try {
      // Simulate AI analysis steps
      for (let step = 1; step <= 4; step++) {
        setAnalysisStep(step);
        await new Promise(resolve => setTimeout(resolve, 3000));
      }

      // Generate AI insights
      const { data, error } = await supabase.functions.invoke('analyze-social-media', {
        body: {
          user_id: user?.id,
          platforms: connectedPlatforms.map(p => p.id)
        }
      });

      if (error) throw error;

      setInsights(data.insights || []);
      setShowInsights(true);
      
      toast({
        title: "Analysis Complete!",
        description: "Your AI-generated profile insights are ready",
      });
    } catch (error) {
      console.error('Error analyzing social media:', error);
      toast({
        title: "Analysis Failed",
        description: "Failed to analyze social media data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
      setAnalysisStep(0);
    }
  };

  const analysisSteps = [
    "Connecting to platforms...",
    "Analyzing photos and content...",
    "Extracting personality traits...",
    "Generating profile suggestions..."
  ];

  if (showInsights) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Card className="border-primary/20 bg-gradient-to-br from-background via-background/95 to-primary/5">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl flex items-center justify-center gap-2">
              <Heart className="w-6 h-6 text-primary" />
              Your AI-Generated Profile Insights
            </CardTitle>
            <CardDescription>Review and confirm these AI-generated insights about you</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4">
              {insights.map((insight, index) => (
                <Card key={index} className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="font-semibold capitalize">{insight.insight_type.replace('_', ' ')}</h3>
                      <p className="text-sm text-muted-foreground mt-1">{insight.description}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {insight.data.map((item: string, i: number) => (
                          <Badge key={i} variant="secondary">{item}</Badge>
                        ))}
                      </div>
                    </div>
                    <div className="flex gap-2 ml-4">
                      <Button size="sm" variant="outline">
                        <CheckCircle className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="outline">
                        <AlertCircle className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
            
            <div className="flex justify-center gap-4 mt-6">
              <Button variant="outline" onClick={() => setShowInsights(false)}>
                Back to Connections
              </Button>
              <Button 
                onClick={() => navigate('/profile-setup')}
                className="bg-gradient-to-r from-primary to-primary/80"
              >
                Apply to Profile
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (analysisStep > 0) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Card className="border-primary/20 bg-gradient-to-br from-background via-background/95 to-primary/5">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Analyzing Your Social Media</CardTitle>
            <CardDescription>Our AI is creating your perfect dating profile...</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="text-center">
                <div className="text-4xl mb-4">🤖✨</div>
                <h3 className="text-lg font-semibold">{analysisSteps[analysisStep - 1]}</h3>
              </div>
              
              <Progress value={(analysisStep / 4) * 100} className="w-full" />
              
              <div className="text-center text-sm text-muted-foreground">
                This may take a few minutes while our AI analyzes your data securely
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-4">
          Connect Your Social Media
        </h1>
        <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
          Let our AI analyze your social media to create the perfect dating profile. 
          Your data is processed securely and you control what information is used.
        </p>
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          {platforms.map((platform) => (
            <Card 
              key={platform.id}
              className={`transition-all duration-300 hover:shadow-lg ${
                platform.connected ? 'ring-2 ring-primary bg-primary/5' : ''
              }`}
            >
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg bg-gradient-to-r ${platform.color} text-white`}>
                      {platform.icon}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{platform.name}</CardTitle>
                      <CardDescription className="text-sm">{platform.description}</CardDescription>
                    </div>
                  </div>
                  {platform.connected && (
                    <CheckCircle className="w-5 h-5 text-primary" />
                  )}
                </div>
              </CardHeader>

              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-medium mb-2">Data We'll Analyze:</h4>
                    <div className="flex flex-wrap gap-1">
                      {platform.dataTypes.map((type, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          {type}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  {platform.connected ? (
                    <div className="flex items-center gap-2 text-sm text-primary">
                      <CheckCircle className="w-4 h-4" />
                      Connected and ready for analysis
                    </div>
                  ) : (
                    <Button 
                      onClick={() => connectPlatform(platform.id)}
                      disabled={loading}
                      className="w-full"
                      variant="outline"
                    >
                      {loading ? "Connecting..." : `Connect ${platform.name}`}
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="border-primary/20 bg-gradient-to-br from-background via-background/95 to-primary/5">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Shield className="w-5 h-5 text-primary" />
              <CardTitle>Privacy & Security</CardTitle>
            </div>
            <CardDescription>Your data is processed securely and you maintain full control</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center text-sm">
              <div>
                <div className="font-medium mb-1">🔒 Encrypted Processing</div>
                <div className="text-muted-foreground">All data is encrypted during analysis</div>
              </div>
              <div>
                <div className="font-medium mb-1">🗑️ Data Deletion</div>
                <div className="text-muted-foreground">Original social media data is deleted after processing</div>
              </div>
              <div>
                <div className="font-medium mb-1">✋ Full Control</div>
                <div className="text-muted-foreground">You can review and modify all AI suggestions</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="flex justify-center gap-4 mt-8">
          <Button 
            variant="outline" 
            onClick={() => navigate('/profile-assistance')}
          >
            Back to Options
          </Button>
          <Button 
            onClick={startAIAnalysis}
            disabled={loading || platforms.filter(p => p.connected).length === 0}
            className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70"
          >
            {loading ? "Analyzing..." : "Start AI Analysis"}
          </Button>
        </div>
      </div>
    </div>
  );
}