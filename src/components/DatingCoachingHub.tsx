import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import {
  Heart,
  MessageCircle,
  Users,
  Target,
  TrendingUp,
  Star,
  Lightbulb,
  Calendar,
  BookOpen,
  Award,
  Video,
  Headphones,
  Clock,
  CheckCircle,
  ArrowRight,
  Sparkles,
  Coffee,
  Camera,
  MapPin
} from 'lucide-react';

interface CoachingMetrics {
  dating_confidence: number;
  conversation_skills: number;
  first_date_success: number;
  profile_optimization: number;
  match_quality: number;
  response_rate: number;
}

interface CoachingTip {
  id: string;
  title: string;
  category: string;
  difficulty: string;
  content: string;
  actionable_steps: string[];
  estimated_impact: string;
  is_personalized: boolean;
  tags: string[];
}

interface CoachingSession {
  id: string;
  title: string;
  description: string;
  duration: string;
  type: 'video' | 'audio' | 'text';
  difficulty: string;
  topics: string[];
  progress: number;
  completed: boolean;
  next_session?: string;
}

export function DatingCoachingHub() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<CoachingMetrics | null>(null);
  const [tips, setTips] = useState<CoachingTip[]>([]);
  const [sessions, setSessions] = useState<CoachingSession[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('overview');

  useEffect(() => {
    if (user) {
      fetchCoachingData();
    }
  }, [user]);

  const fetchCoachingData = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('dating-coaching-hub', {
        body: { userId: user?.id, action: 'get_coaching_data' }
      });

      if (error) throw error;

      setMetrics(data.metrics);
      setTips(data.tips || []);
      setSessions(data.sessions || []);
    } catch (error) {
      console.error('Error fetching coaching data:', error);
      toast({
        title: "Error",
        description: "Failed to load coaching data. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const startCoachingSession = async (sessionId: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('dating-coaching-hub', {
        body: { userId: user?.id, action: 'start_session', sessionId }
      });

      if (error) throw error;

      setSessions(prev => 
        prev.map(s => s.id === sessionId ? { ...s, progress: 10 } : s)
      );

      toast({
        title: "Session Started! 🎯",
        description: "Your personalized coaching session has begun."
      });
    } catch (error) {
      console.error('Error starting session:', error);
      toast({
        title: "Error",
        description: "Failed to start session. Please try again.",
        variant: "destructive"
      });
    }
  };

  const requestPersonalizedAdvice = async (category: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('dating-coaching-hub', {
        body: { userId: user?.id, action: 'get_personalized_advice', category }
      });

      if (error) throw error;

      toast({
        title: "Personalized Advice Generated! ✨",
        description: "Check your tips section for new personalized recommendations."
      });

      // Refresh tips to show new personalized content
      fetchCoachingData();
    } catch (error) {
      console.error('Error requesting advice:', error);
      toast({
        title: "Error",
        description: "Failed to generate advice. Please try again.",
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading your coaching hub...</p>
        </div>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2">
          <Heart className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">Dating Coach Hub</h1>
        </div>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Get personalized dating advice, expert tips, and coaching sessions to improve your dating success and build meaningful connections.
        </p>
      </div>

      <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="tips">Expert Tips</TabsTrigger>
          <TabsTrigger value="sessions">Coaching</TabsTrigger>
          <TabsTrigger value="strategies">Strategies</TabsTrigger>
          <TabsTrigger value="progress">Progress</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Dating Performance Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Heart className="h-8 w-8 text-red-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Dating Confidence</p>
                    <p className={`text-2xl font-bold ${getScoreColor(metrics?.dating_confidence || 0)}`}>
                      {metrics?.dating_confidence || 0}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <MessageCircle className="h-8 w-8 text-blue-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Conversation Skills</p>
                    <p className={`text-2xl font-bold ${getScoreColor(metrics?.conversation_skills || 0)}`}>
                      {metrics?.conversation_skills || 0}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Star className="h-8 w-8 text-yellow-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">First Date Success</p>
                    <p className={`text-2xl font-bold ${getScoreColor(metrics?.first_date_success || 0)}`}>
                      {metrics?.first_date_success || 0}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Coaching Actions</CardTitle>
              <CardDescription>Get instant help with your dating journey</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-4">
                <Button 
                  onClick={() => requestPersonalizedAdvice('conversation')}
                  className="h-auto p-4 justify-start gap-3"
                  variant="outline"
                >
                  <MessageCircle className="h-5 w-5 text-blue-500" />
                  <div className="text-left">
                    <p className="font-semibold">Conversation Starters</p>
                    <p className="text-sm text-muted-foreground">Get personalized ice breakers</p>
                  </div>
                </Button>

                <Button 
                  onClick={() => requestPersonalizedAdvice('profile')}
                  className="h-auto p-4 justify-start gap-3"
                  variant="outline"
                >
                  <Camera className="h-5 w-5 text-green-500" />
                  <div className="text-left">
                    <p className="font-semibold">Profile Review</p>
                    <p className="text-sm text-muted-foreground">Optimize your dating profile</p>
                  </div>
                </Button>

                <Button 
                  onClick={() => requestPersonalizedAdvice('date_ideas')}
                  className="h-auto p-4 justify-start gap-3"
                  variant="outline"
                >
                  <MapPin className="h-5 w-5 text-purple-500" />
                  <div className="text-left">
                    <p className="font-semibold">Date Ideas</p>
                    <p className="text-sm text-muted-foreground">Creative date suggestions</p>
                  </div>
                </Button>

                <Button 
                  onClick={() => requestPersonalizedAdvice('confidence')}
                  className="h-auto p-4 justify-start gap-3"
                  variant="outline"
                >
                  <TrendingUp className="h-5 w-5 text-orange-500" />
                  <div className="text-left">
                    <p className="font-semibold">Confidence Boost</p>
                    <p className="text-sm text-muted-foreground">Build dating confidence</p>
                  </div>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Expert Tips Tab */}
        <TabsContent value="tips" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Personalized Dating Tips</CardTitle>
              <CardDescription>Expert advice tailored to your dating goals and profile</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {tips.map((tip) => (
                  <div key={tip.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold">{tip.title}</h4>
                          {tip.is_personalized && (
                            <Badge variant="default" className="gap-1">
                              <Sparkles className="h-3 w-3" />
                              Personalized
                            </Badge>
                          )}
                          <Badge variant="outline">{tip.category}</Badge>
                          <Badge variant={tip.difficulty === 'easy' ? 'default' : tip.difficulty === 'medium' ? 'secondary' : 'destructive'}>
                            {tip.difficulty}
                          </Badge>
                        </div>
                        <p className="text-muted-foreground">{tip.content}</p>
                      </div>
                      <div className="text-right">
                        <Badge variant="outline" className="text-xs">
                          {tip.estimated_impact} impact
                        </Badge>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-sm font-medium">Action Steps:</p>
                      <ul className="space-y-1">
                        {tip.actionable_steps.map((step, index) => (
                          <li key={index} className="flex items-center gap-2 text-sm">
                            <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                            {step}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {tip.tags.map((tag, index) => (
                        <Badge key={index} variant="secondary" className="text-xs">
                          #{tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Coaching Sessions Tab */}
        <TabsContent value="sessions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Coaching Sessions</CardTitle>
              <CardDescription>Structured learning paths to improve your dating skills</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {sessions.map((session) => (
                  <div key={session.id} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold">{session.title}</h4>
                          {session.type === 'video' && <Video className="h-4 w-4 text-blue-500" />}
                          {session.type === 'audio' && <Headphones className="h-4 w-4 text-green-500" />}
                          {session.type === 'text' && <BookOpen className="h-4 w-4 text-purple-500" />}
                          <Badge variant="outline">{session.difficulty}</Badge>
                          <Badge variant="secondary" className="gap-1">
                            <Clock className="h-3 w-3" />
                            {session.duration}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{session.description}</p>
                        <div className="flex flex-wrap gap-1">
                          {session.topics.map((topic, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {topic}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <div className="ml-4 text-right space-y-2">
                        {session.completed ? (
                          <div className="flex items-center gap-2 text-green-600">
                            <CheckCircle className="h-5 w-5" />
                            <span className="text-sm font-medium">Completed</span>
                          </div>
                        ) : session.progress > 0 ? (
                          <div className="space-y-1">
                            <p className="text-sm font-medium">{session.progress}% Complete</p>
                            <Progress value={session.progress} className="w-20 h-2" />
                            <Button size="sm" variant="outline">
                              Continue
                            </Button>
                          </div>
                        ) : (
                          <Button 
                            size="sm" 
                            onClick={() => startCoachingSession(session.id)}
                            className="gap-2"
                          >
                            Start Session
                            <ArrowRight className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Dating Strategies Tab */}
        <TabsContent value="strategies" className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Dating Strategy Plan
                </CardTitle>
                <CardDescription>Your personalized approach to dating success</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-semibold text-blue-800 mb-2">🎯 Primary Focus</h4>
                  <p className="text-blue-700 text-sm">
                    Building authentic connections through improved conversation skills and confident self-presentation.
                  </p>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold">Action Plan:</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-sm">Optimize dating profile with better photos</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <span className="text-sm">Practice conversation starters and active listening</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-yellow-500" />
                      <span className="text-sm">Plan creative first date ideas</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-yellow-500" />
                      <span className="text-sm">Build confidence through daily affirmations</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Coffee className="h-5 w-5" />
                  Date Planning Assistant
                </CardTitle>
                <CardDescription>Smart suggestions for memorable dates</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <h4 className="font-semibold text-sm">Coffee & Conversation</h4>
                    <p className="text-xs text-muted-foreground">Perfect for first meetings - low pressure, easy conversation</p>
                    <Badge variant="outline" className="mt-1 text-xs">Recommended</Badge>
                  </div>
                  
                  <div className="p-3 border rounded-lg">
                    <h4 className="font-semibold text-sm">Activity-Based Date</h4>
                    <p className="text-xs text-muted-foreground">Mini golf, art class, or cooking together - natural conversation starters</p>
                    <Badge variant="secondary" className="mt-1 text-xs">Interactive</Badge>
                  </div>
                  
                  <div className="p-3 border rounded-lg">
                    <h4 className="font-semibold text-sm">Outdoor Adventure</h4>
                    <p className="text-xs text-muted-foreground">Hiking, farmers market, or beach walk - relaxed and scenic</p>
                    <Badge variant="outline" className="mt-1 text-xs">Casual</Badge>
                  </div>
                </div>

                <Button className="w-full gap-2" variant="outline">
                  <Lightbulb className="h-4 w-4" />
                  Get More Ideas
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Progress Tab */}
        <TabsContent value="progress" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Your Dating Journey Progress</CardTitle>
              <CardDescription>Track your improvement across key dating skills</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Profile Optimization</span>
                      <span>{metrics?.profile_optimization || 0}%</span>
                    </div>
                    <Progress value={metrics?.profile_optimization || 0} className="h-2" />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Match Quality</span>
                      <span>{metrics?.match_quality || 0}%</span>
                    </div>
                    <Progress value={metrics?.match_quality || 0} className="h-2" />
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Response Rate</span>
                      <span>{metrics?.response_rate || 0}%</span>
                    </div>
                    <Progress value={metrics?.response_rate || 0} className="h-2" />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                    <h4 className="font-semibold text-green-800 mb-2">🏆 Recent Achievement</h4>
                    <p className="text-green-700 text-sm">
                      Your conversation skills improved by 25% this month! Keep practicing active listening.
                    </p>
                  </div>

                  <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <h4 className="font-semibold text-blue-800 mb-2">🎯 Next Milestone</h4>
                    <p className="text-blue-700 text-sm">
                      Complete 3 more coaching sessions to unlock advanced dating strategies.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}