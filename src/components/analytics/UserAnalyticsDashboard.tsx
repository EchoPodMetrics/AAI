import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Eye, 
  Heart, 
  MessageCircle, 
  TrendingUp, 
  Users, 
  Clock,
  Star,
  Target,
  Calendar,
  BarChart3,
  Award,
  Zap
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

interface ProfileInsights {
  profile_views: number;
  profile_view_trend: number;
  likes_received: number;
  likes_sent: number;
  match_rate: number;
  message_response_rate: number;
  average_conversation_length: number;
  most_active_time: string;
  top_interests: string[];
  compatibility_avg: number;
}

interface EngagementMetrics {
  daily_activity: Array<{ date: string; messages: number; views: number; matches: number }>;
  weekly_summary: {
    messages_sent: number;
    new_matches: number;
    profile_updates: number;
    time_spent_minutes: number;
  };
  best_performing_photos: Array<{ photo_url: string; engagement_score: number }>;
  conversation_quality_score: number;
}

interface CompetitiveInsights {
  market_position: string;
  profile_strength: number;
  improvement_opportunities: string[];
  success_predictions: {
    match_likelihood: number;
    conversation_success: number;
    date_potential: number;
  };
}

export default function UserAnalyticsDashboard() {
  const [insights, setInsights] = useState<ProfileInsights | null>(null);
  const [engagement, setEngagement] = useState<EngagementMetrics | null>(null);
  const [competitive, setCompetitive] = useState<CompetitiveInsights | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");

  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchAnalytics();
    }
  }, [user]);

  const fetchAnalytics = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('profile-analytics', {
        body: {
          action: 'get_comprehensive_analytics',
          user_id: user.id,
          timeframe: 'last_30_days'
        }
      });

      if (error) throw error;

      setInsights(data.profile_insights);
      setEngagement(data.engagement_metrics);
      setCompetitive(data.competitive_insights);
    } catch (error) {
      console.error('Error fetching analytics:', error);
      toast({
        title: "Analytics Error",
        description: "Failed to load analytics data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getTrendIcon = (trend: number) => {
    return trend > 0 ? 
      <TrendingUp className="w-4 h-4 text-green-600" /> :
      <TrendingUp className="w-4 h-4 text-red-600 rotate-180" />;
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            Your Dating Analytics
          </h1>
          <p className="text-muted-foreground">
            Deep insights into your dating journey and optimization opportunities
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="overview">Profile Overview</TabsTrigger>
            <TabsTrigger value="engagement">Engagement</TabsTrigger>
            <TabsTrigger value="competitive">Market Insights</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {insights && (
              <>
                {/* Key Metrics Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Profile Views</p>
                          <p className="text-2xl font-bold">{insights.profile_views}</p>
                        </div>
                        <div className="flex items-center gap-1">
                          {getTrendIcon(insights.profile_view_trend)}
                          <Eye className="w-5 h-5 text-muted-foreground" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Match Rate</p>
                          <p className="text-2xl font-bold">{insights.match_rate}%</p>
                        </div>
                        <Heart className="w-5 h-5 text-red-500" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Response Rate</p>
                          <p className="text-2xl font-bold">{insights.message_response_rate}%</p>
                        </div>
                        <MessageCircle className="w-5 h-5 text-blue-500" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm text-muted-foreground">Compatibility Avg</p>
                          <p className="text-2xl font-bold">{insights.compatibility_avg}/10</p>
                        </div>
                        <Star className="w-5 h-5 text-yellow-500" />
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {/* Detailed Insights */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Target className="w-5 h-5" />
                        Activity Patterns
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm">Most Active Time</span>
                          <Badge variant="secondary">{insights.most_active_time}</Badge>
                        </div>
                      </div>
                      
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm">Avg Conversation Length</span>
                          <span className="font-medium">{insights.average_conversation_length} messages</span>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm">Likes Sent vs Received</span>
                          <span className="font-medium">{insights.likes_sent} / {insights.likes_received}</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Users className="w-5 h-5" />
                        Top Interests
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {insights.top_interests.map((interest, index) => (
                          <Badge key={index} variant="outline">
                            {interest}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </TabsContent>

          {/* Engagement Tab */}
          <TabsContent value="engagement" className="space-y-6">
            {engagement && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <BarChart3 className="w-5 h-5" />
                      Weekly Activity Summary
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">
                          {engagement.weekly_summary.messages_sent}
                        </div>
                        <div className="text-sm text-muted-foreground">Messages Sent</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-green-600">
                          {engagement.weekly_summary.new_matches}
                        </div>
                        <div className="text-sm text-muted-foreground">New Matches</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">
                          {engagement.weekly_summary.profile_updates}
                        </div>
                        <div className="text-sm text-muted-foreground">Profile Updates</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-orange-600">
                          {Math.round(engagement.weekly_summary.time_spent_minutes / 60)}h
                        </div>
                        <div className="text-sm text-muted-foreground">Time Spent</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Zap className="w-5 h-5" />
                      Conversation Quality
                    </CardTitle>
                    <CardDescription>
                      Based on message depth, response rate, and engagement
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span>Overall Quality Score</span>
                        <span className={`font-bold text-lg ${getScoreColor(engagement.conversation_quality_score)}`}>
                          {engagement.conversation_quality_score}/100
                        </span>
                      </div>
                      <Progress value={engagement.conversation_quality_score} className="w-full" />
                    </div>
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>

          {/* Competitive Tab */}
          <TabsContent value="competitive" className="space-y-6">
            {competitive && (
              <>
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Award className="w-5 h-5" />
                      Market Position
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span>Overall Position</span>
                      <Badge variant="secondary" className="text-lg px-3 py-1">
                        {competitive.market_position}
                      </Badge>
                    </div>
                    
                    <div>
                      <div className="flex justify-between items-center mb-2">
                        <span>Profile Strength</span>
                        <span className={`font-bold ${getScoreColor(competitive.profile_strength)}`}>
                          {competitive.profile_strength}/100
                        </span>
                      </div>
                      <Progress value={competitive.profile_strength} />
                    </div>
                  </CardContent>
                </Card>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <TrendingUp className="w-5 h-5" />
                        Success Predictions
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm">Match Likelihood</span>
                          <span className="font-medium">{competitive.success_predictions.match_likelihood}%</span>
                        </div>
                        <Progress value={competitive.success_predictions.match_likelihood} />
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm">Conversation Success</span>
                          <span className="font-medium">{competitive.success_predictions.conversation_success}%</span>
                        </div>
                        <Progress value={competitive.success_predictions.conversation_success} />
                      </div>

                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm">Date Potential</span>
                          <span className="font-medium">{competitive.success_predictions.date_potential}%</span>
                        </div>
                        <Progress value={competitive.success_predictions.date_potential} />
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Target className="w-5 h-5" />
                        Improvement Opportunities
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {competitive.improvement_opportunities.map((opportunity, index) => (
                          <div key={index} className="flex items-start gap-2">
                            <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                            <span className="text-sm">{opportunity}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}