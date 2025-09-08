import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  CheckCircle, 
  AlertCircle, 
  Instagram, 
  Linkedin, 
  Twitter, 
  Music, 
  Heart, 
  Shield,
  Gamepad2,
  MapPin,
  BookOpen,
  Users,
  Camera,
  Coffee,
  Plane,
  Dumbbell,
  Globe,
  TrendingUp
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

interface AppPlatform {
  id: string;
  name: string;
  icon: React.ReactNode;
  color: string;
  description: string;
  category: 'social' | 'lifestyle' | 'fitness' | 'professional' | 'entertainment';
  dataTypes: string[];
  connected: boolean;
  permissions: string[];
  matchingWeight: number; // How much this affects compatibility matching (1-10)
}

const appPlatforms: AppPlatform[] = [
  // Social Media
  {
    id: 'instagram',
    name: 'Instagram',
    icon: <Instagram className="w-5 h-5" />,
    color: 'from-pink-500 to-purple-600',
    category: 'social',
    description: 'Photos, interests, lifestyle, and visual preferences',
    dataTypes: ['Photos', 'Interests', 'Lifestyle', 'Visual Preferences', 'Travel'],
    connected: false,
    permissions: ['basic_info', 'user_media'],
    matchingWeight: 8
  },
  {
    id: 'linkedin',
    name: 'LinkedIn',
    icon: <Linkedin className="w-5 h-5" />,
    color: 'from-blue-600 to-blue-700',
    category: 'professional',
    description: 'Professional background, education, and career goals',
    dataTypes: ['Career', 'Education', 'Skills', 'Professional Network', 'Goals'],
    connected: false,
    permissions: ['r_liteprofile', 'r_emailaddress'],
    matchingWeight: 7
  },
  {
    id: 'twitter',
    name: 'Twitter/X',
    icon: <Twitter className="w-5 h-5" />,
    color: 'from-sky-400 to-sky-600',
    category: 'social',
    description: 'Personality, communication style, values, and interests',
    dataTypes: ['Personality', 'Interests', 'Communication Style', 'Values', 'Humor'],
    connected: false,
    permissions: ['tweet.read', 'users.read'],
    matchingWeight: 9
  },
  {
    id: 'spotify',
    name: 'Spotify',
    icon: <Music className="w-5 h-5" />,
    color: 'from-green-500 to-green-600',
    category: 'entertainment',
    description: 'Music taste, personality traits, and cultural preferences',
    dataTypes: ['Music Preferences', 'Personality Traits', 'Cultural Interests', 'Mood'],
    connected: false,
    permissions: ['user-read-recently-played', 'user-top-read'],
    matchingWeight: 6
  },
  // Lifestyle & Fitness
  {
    id: 'strava',
    name: 'Strava',
    icon: <Dumbbell className="w-5 h-5" />,
    color: 'from-orange-500 to-red-500',
    category: 'fitness',
    description: 'Fitness level, outdoor activities, and health goals',
    dataTypes: ['Fitness Level', 'Activities', 'Goals', 'Health Habits', 'Locations'],
    connected: false,
    permissions: ['read', 'activity:read'],
    matchingWeight: 5
  },
  {
    id: 'goodreads',
    name: 'Goodreads',
    icon: <BookOpen className="w-5 h-5" />,
    color: 'from-amber-600 to-orange-600',
    category: 'lifestyle',
    description: 'Reading preferences, intellectual interests, and values',
    dataTypes: ['Reading Preferences', 'Intellectual Interests', 'Values', 'Goals'],
    connected: false,
    permissions: ['read'],
    matchingWeight: 7
  },
  {
    id: 'foursquare',
    name: 'Foursquare',
    icon: <MapPin className="w-5 h-5" />,
    color: 'from-pink-600 to-purple-600',
    category: 'lifestyle',
    description: 'Places visited, lifestyle preferences, and social habits',
    dataTypes: ['Locations', 'Lifestyle', 'Social Habits', 'Interests', 'Food Preferences'],
    connected: false,
    permissions: ['checkin'],
    matchingWeight: 6
  },
  // Entertainment
  {
    id: 'steam',
    name: 'Steam',
    icon: <Gamepad2 className="w-5 h-5" />,
    color: 'from-blue-700 to-blue-900',
    category: 'entertainment',
    description: 'Gaming preferences, time investment, and social gaming',
    dataTypes: ['Gaming Preferences', 'Time Investment', 'Social Gaming', 'Interests'],
    connected: false,
    permissions: ['read'],
    matchingWeight: 4
  },
  {
    id: 'netflix',
    name: 'Netflix',
    icon: <Camera className="w-5 h-5" />,
    color: 'from-red-600 to-red-700',
    category: 'entertainment',
    description: 'Movie/TV preferences, genres, and viewing habits',
    dataTypes: ['Entertainment Preferences', 'Genres', 'Viewing Habits', 'Cultural Interests'],
    connected: false,
    permissions: ['viewing_activity'],
    matchingWeight: 5
  }
];

export default function AppLinkingHub() {
  const [platforms, setPlatforms] = useState(appPlatforms);
  const [loading, setLoading] = useState(false);
  const [analysisStep, setAnalysisStep] = useState(0);
  const [insights, setInsights] = useState<any[]>([]);
  const [showInsights, setShowInsights] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string>('social');
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();

  const categories = {
    social: { label: 'Social Media', icon: <Users className="w-4 h-4" /> },
    professional: { label: 'Professional', icon: <TrendingUp className="w-4 h-4" /> },
    lifestyle: { label: 'Lifestyle', icon: <Coffee className="w-4 h-4" /> },
    fitness: { label: 'Fitness', icon: <Dumbbell className="w-4 h-4" /> },
    entertainment: { label: 'Entertainment', icon: <Gamepad2 className="w-4 h-4" /> }
  };

  useEffect(() => {
    if (user) {
      loadConnectedPlatforms();
    }
  }, [user]);

  const loadConnectedPlatforms = async () => {
    if (!user) return;

    try {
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
      // Simulate OAuth connection
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const { error } = await supabase
        .from('user_social_connections')
        .insert({
          user_id: user?.id,
          platform: platformId,
          platform_username: `demo_${platformId}_user`,
          profile_data: {
            connected_at: new Date().toISOString(),
            demo_data: true,
            matching_weight: platforms.find(p => p.id === platformId)?.matchingWeight || 5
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
        description: `Successfully connected ${platforms.find(p => p.id === platformId)?.name}`,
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

  const startComprehensiveAnalysis = async () => {
    const connectedPlatforms = platforms.filter(p => p.connected);
    if (connectedPlatforms.length === 0) {
      toast({
        title: "No Apps Connected",
        description: "Please connect at least one app to begin analysis",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    setAnalysisStep(1);

    try {
      const analysisSteps = [
        "Connecting to platforms...",
        "Analyzing content and preferences...",
        "Extracting personality insights...",
        "Building compatibility matrix...",
        "Generating profile enhancements..."
      ];

      for (let step = 1; step <= 5; step++) {
        setAnalysisStep(step);
        await new Promise(resolve => setTimeout(resolve, 3000));
      }

      const { data, error } = await supabase.functions.invoke('analyze-social-media', {
        body: {
          user_id: user?.id,
          platforms: connectedPlatforms.map(p => ({
            id: p.id,
            category: p.category,
            matchingWeight: p.matchingWeight,
            dataTypes: p.dataTypes
          }))
        }
      });

      if (error) throw error;

      setInsights(data.insights || []);
      setShowInsights(true);
      
      toast({
        title: "Analysis Complete!",
        description: "Your comprehensive profile analysis is ready",
      });
    } catch (error) {
      console.error('Error analyzing apps:', error);
      toast({
        title: "Analysis Failed",
        description: "Failed to analyze app data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
      setAnalysisStep(0);
    }
  };

  const getConnectedCount = () => platforms.filter(p => p.connected).length;
  const getCompatibilityScore = () => {
    const connected = platforms.filter(p => p.connected);
    return connected.reduce((acc, p) => acc + p.matchingWeight, 0);
  };

  if (showInsights) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <Card className="border-primary/20 bg-gradient-to-br from-background via-background/95 to-primary/5">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl flex items-center justify-center gap-2">
              <Heart className="w-6 h-6 text-primary" />
              Comprehensive Profile Analysis
            </CardTitle>
            <CardDescription>AI-generated insights from your connected apps</CardDescription>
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
                      <div className="mt-2 text-xs text-muted-foreground">
                        Compatibility Weight: {insight.matchingWeight}/10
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
                onClick={() => navigate('/enhanced-matching')}
                className="bg-gradient-to-r from-primary to-primary/80"
              >
                Apply to Matching
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (analysisStep > 0) {
    const analysisSteps = [
      "Connecting to platforms...",
      "Analyzing content and preferences...",
      "Extracting personality insights...",
      "Building compatibility matrix...",
      "Generating profile enhancements..."
    ];

    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Card className="border-primary/20 bg-gradient-to-br from-background via-background/95 to-primary/5">
          <CardHeader className="text-center">
            <CardTitle className="text-2xl">Analyzing Your Connected Apps</CardTitle>
            <CardDescription>Creating your comprehensive compatibility profile...</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              <div className="text-center">
                <div className="text-4xl mb-4">🤖✨</div>
                <h3 className="text-lg font-semibold">{analysisSteps[analysisStep - 1]}</h3>
              </div>
              
              <Progress value={(analysisStep / 5) * 100} className="w-full" />
              
              <div className="text-center text-sm text-muted-foreground">
                This comprehensive analysis may take a few minutes...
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
          Connect Your Apps
        </h1>
        <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
          Link your favorite apps and platforms to create the most comprehensive dating profile. 
          The more you connect, the better we can match you with compatible partners.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="max-w-4xl mx-auto mb-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-primary">{getConnectedCount()}</div>
              <div className="text-sm text-muted-foreground">Apps Connected</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-primary">{getCompatibilityScore()}</div>
              <div className="text-sm text-muted-foreground">Compatibility Score</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-primary">{Math.round((getConnectedCount() / platforms.length) * 100)}%</div>
              <div className="text-sm text-muted-foreground">Profile Completion</div>
            </CardContent>
          </Card>
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        <Tabs value={activeCategory} onValueChange={setActiveCategory}>
          <TabsList className="grid w-full grid-cols-5">
            {Object.entries(categories).map(([key, category]) => (
              <TabsTrigger key={key} value={key} className="flex items-center gap-1">
                {category.icon}
                <span className="hidden sm:inline">{category.label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          {Object.keys(categories).map((category) => (
            <TabsContent key={category} value={category}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                {platforms
                  .filter(platform => platform.category === category)
                  .map((platform) => (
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
                          <h4 className="text-sm font-medium mb-2">Data Analyzed:</h4>
                          <div className="flex flex-wrap gap-1">
                            {platform.dataTypes.map((type, index) => (
                              <Badge key={index} variant="secondary" className="text-xs">
                                {type}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                          <span>Matching Impact:</span>
                          <div className="flex items-center gap-1">
                            <Progress value={(platform.matchingWeight / 10) * 100} className="w-16 h-2" />
                            <span>{platform.matchingWeight}/10</span>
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
            </TabsContent>
          ))}
        </Tabs>

        <Card className="border-primary/20 bg-gradient-to-br from-background via-background/95 to-primary/5">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Shield className="w-5 h-5 text-primary" />
              <CardTitle>Privacy & Security</CardTitle>
            </div>
            <CardDescription>Your data is processed securely with complete transparency</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center text-sm">
              <div>
                <div className="font-medium mb-1">🔒 Encrypted Processing</div>
                <div className="text-muted-foreground">All data encrypted during analysis</div>
              </div>
              <div>
                <div className="font-medium mb-1">🗑️ Data Deletion</div>
                <div className="text-muted-foreground">Raw data deleted after processing</div>
              </div>
              <div>
                <div className="font-medium mb-1">✋ Full Control</div>
                <div className="text-muted-foreground">Review and modify all suggestions</div>
              </div>
              <div>
                <div className="font-medium mb-1">🎯 Better Matches</div>
                <div className="text-muted-foreground">More data = better compatibility</div>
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
            onClick={startComprehensiveAnalysis}
            disabled={loading || getConnectedCount() === 0}
            className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70"
          >
            {loading ? "Analyzing..." : `Start Analysis (${getConnectedCount()} apps)`}
          </Button>
        </div>
      </div>
    </div>
  );
}