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
  TrendingUp,
  Target,
  Heart,
  Brain,
  Users,
  Sparkles,
  CheckCircle,
  Clock,
  Star,
  Award,
  BookOpen,
  MessageCircle,
  Calendar,
  Activity
} from 'lucide-react';

interface GrowthMetrics {
  confidence_score: number;
  dating_readiness: number;
  communication_skills: number;
  emotional_intelligence: number;
  self_awareness: number;
  goal_completion_rate: number;
  daily_habits_score: number;
  relationship_readiness: number;
}

interface GrowthGoal {
  id: string;
  title: string;
  category: string;
  description: string;
  target_date: string;
  progress: number;
  status: string;
  milestones: Array<{
    title: string;
    completed: boolean;
    date?: string;
  }>;
}

interface DailyChallenge {
  id: string;
  title: string;
  description: string;
  category: string;
  difficulty: string;
  estimated_time: string;
  points: number;
  completed: boolean;
}

export function PersonalGrowthHub() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<GrowthMetrics | null>(null);
  const [goals, setGoals] = useState<GrowthGoal[]>([]);
  const [challenges, setChallenges] = useState<DailyChallenge[]>([]);
  const [selectedCategory, setSelectedCategory] = useState('overview');

  useEffect(() => {
    if (user) {
      fetchGrowthData();
    }
  }, [user]);

  const fetchGrowthData = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('personal-growth-analytics', {
        body: { userId: user?.id }
      });

      if (error) throw error;

      setMetrics(data.metrics);
      setGoals(data.goals || []);
      setChallenges(data.dailyChallenges || []);
    } catch (error) {
      console.error('Error fetching growth data:', error);
      toast({
        title: "Error",
        description: "Failed to load your growth data. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const completeChallenge = async (challengeId: string) => {
    try {
      const { error } = await supabase.functions.invoke('complete-growth-challenge', {
        body: { userId: user?.id, challengeId }
      });

      if (error) throw error;

      setChallenges(prev => 
        prev.map(c => c.id === challengeId ? { ...c, completed: true } : c)
      );

      toast({
        title: "Challenge Completed! 🎉",
        description: "Great job! You've earned growth points and improved your skills."
      });
    } catch (error) {
      console.error('Error completing challenge:', error);
      toast({
        title: "Error",
        description: "Failed to complete challenge. Please try again.",
        variant: "destructive"
      });
    }
  };

  const startGrowthAssessment = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('start-growth-assessment', {
        body: { userId: user?.id }
      });

      if (error) throw error;

      toast({
        title: "Assessment Started",
        description: "Your personalized growth assessment is being prepared."
      });
    } catch (error) {
      console.error('Error starting assessment:', error);
      toast({
        title: "Error",
        description: "Failed to start assessment. Please try again.",
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
          <p className="mt-2 text-muted-foreground">Loading your growth journey...</p>
        </div>
      </div>
    );
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreBadge = (score: number) => {
    if (score >= 80) return "Excellent";
    if (score >= 60) return "Good";
    if (score >= 40) return "Improving";
    return "Needs Focus";
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2">
          <TrendingUp className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">Personal Growth Hub</h1>
        </div>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Track your journey to becoming the best version of yourself. Build confidence, improve communication, and enhance your dating readiness.
        </p>
      </div>

      <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="challenges">Daily Challenges</TabsTrigger>
          <TabsTrigger value="goals">Growth Goals</TabsTrigger>
          <TabsTrigger value="assessment">Assessment</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Key Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Heart className="h-8 w-8 text-red-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Confidence</p>
                    <p className={`text-2xl font-bold ${getScoreColor(metrics?.confidence_score || 0)}`}>
                      {metrics?.confidence_score || 0}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Target className="h-8 w-8 text-blue-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Dating Readiness</p>
                    <p className={`text-2xl font-bold ${getScoreColor(metrics?.dating_readiness || 0)}`}>
                      {metrics?.dating_readiness || 0}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <MessageCircle className="h-8 w-8 text-green-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Communication</p>
                    <p className={`text-2xl font-bold ${getScoreColor(metrics?.communication_skills || 0)}`}>
                      {metrics?.communication_skills || 0}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <Brain className="h-8 w-8 text-purple-500" />
                  <div>
                    <p className="text-sm text-muted-foreground">Emotional IQ</p>
                    <p className={`text-2xl font-bold ${getScoreColor(metrics?.emotional_intelligence || 0)}`}>
                      {metrics?.emotional_intelligence || 0}%
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Progress Overview */}
          <Card>
            <CardHeader>
              <CardTitle>Your Growth Journey</CardTitle>
              <CardDescription>Track your progress across key areas</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span>Self-Awareness</span>
                  <Badge variant="outline">{getScoreBadge(metrics?.self_awareness || 0)}</Badge>
                </div>
                <Progress value={metrics?.self_awareness || 0} className="h-2" />
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span>Goal Completion</span>
                  <Badge variant="outline">{getScoreBadge(metrics?.goal_completion_rate || 0)}</Badge>
                </div>
                <Progress value={metrics?.goal_completion_rate || 0} className="h-2" />
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span>Daily Habits</span>
                  <Badge variant="outline">{getScoreBadge(metrics?.daily_habits_score || 0)}</Badge>
                </div>
                <Progress value={metrics?.daily_habits_score || 0} className="h-2" />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Daily Challenges Tab */}
        <TabsContent value="challenges" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Today's Growth Challenges</CardTitle>
              <CardDescription>Complete daily challenges to build new skills and confidence</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {challenges.map((challenge) => (
                  <div key={challenge.id} className={`border rounded-lg p-4 ${challenge.completed ? 'bg-green-50 border-green-200' : 'bg-background'}`}>
                    <div className="flex items-start justify-between">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold">{challenge.title}</h4>
                          <Badge variant={challenge.difficulty === 'easy' ? 'default' : challenge.difficulty === 'medium' ? 'secondary' : 'destructive'}>
                            {challenge.difficulty}
                          </Badge>
                          <Badge variant="outline">{challenge.category}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{challenge.description}</p>
                        <div className="flex items-center gap-4 text-xs text-muted-foreground">
                          <span className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {challenge.estimated_time}
                          </span>
                          <span className="flex items-center gap-1">
                            <Star className="h-3 w-3" />
                            {challenge.points} points
                          </span>
                        </div>
                      </div>
                      <div className="ml-4">
                        {challenge.completed ? (
                          <div className="flex items-center gap-2 text-green-600">
                            <CheckCircle className="h-5 w-5" />
                            <span className="text-sm font-medium">Completed</span>
                          </div>
                        ) : (
                          <Button 
                            size="sm" 
                            onClick={() => completeChallenge(challenge.id)}
                          >
                            Complete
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

        {/* Goals Tab */}
        <TabsContent value="goals" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Growth Goals</CardTitle>
              <CardDescription>Track your long-term personal development objectives</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4">
                {goals.map((goal) => (
                  <div key={goal.id} className="border rounded-lg p-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-semibold">{goal.title}</h4>
                          <p className="text-sm text-muted-foreground">{goal.description}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="outline">{goal.category}</Badge>
                            <Badge variant={goal.status === 'completed' ? 'default' : 'secondary'}>
                              {goal.status}
                            </Badge>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-primary">{goal.progress}%</p>
                          <p className="text-xs text-muted-foreground">Complete</p>
                        </div>
                      </div>
                      
                      <Progress value={goal.progress} className="h-2" />
                      
                      <div className="space-y-2">
                        <p className="text-sm font-medium">Milestones:</p>
                        <div className="grid gap-1">
                          {goal.milestones.map((milestone, index) => (
                            <div key={index} className="flex items-center gap-2 text-sm">
                              <CheckCircle className={`h-4 w-4 ${milestone.completed ? 'text-green-500' : 'text-gray-300'}`} />
                              <span className={milestone.completed ? 'line-through text-muted-foreground' : ''}>
                                {milestone.title}
                              </span>
                              {milestone.date && (
                                <span className="text-xs text-muted-foreground ml-auto">
                                  {milestone.date}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Assessment Tab */}
        <TabsContent value="assessment" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Growth Assessment</CardTitle>
              <CardDescription>Get personalized insights and recommendations for your development journey</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="text-center space-y-4">
                <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                  <BookOpen className="h-8 w-8 text-primary" />
                </div>
                <h3 className="text-xl font-semibold">Comprehensive Personal Growth Assessment</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Take our in-depth assessment to discover your strengths, areas for improvement, and get personalized growth recommendations.
                </p>
                <Button onClick={startGrowthAssessment} size="lg" className="gap-2">
                  <Sparkles className="h-4 w-4" />
                  Start Assessment
                </Button>
              </div>

              <div className="grid md:grid-cols-3 gap-4 pt-6">
                <div className="text-center p-4 border rounded-lg">
                  <Award className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                  <h4 className="font-semibold">Identify Strengths</h4>
                  <p className="text-sm text-muted-foreground">Discover what you're already great at</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <Target className="h-8 w-8 text-green-500 mx-auto mb-2" />
                  <h4 className="font-semibold">Set Goals</h4>
                  <p className="text-sm text-muted-foreground">Get personalized improvement targets</p>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <Activity className="h-8 w-8 text-purple-500 mx-auto mb-2" />
                  <h4 className="font-semibold">Track Progress</h4>
                  <p className="text-sm text-muted-foreground">Monitor your growth over time</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Insights Tab */}
        <TabsContent value="insights" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Personal Insights</CardTitle>
              <CardDescription>AI-powered insights about your growth patterns and recommendations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <h4 className="font-semibold text-blue-800 mb-2">🎯 Focus Area Recommendation</h4>
                  <p className="text-blue-700">
                    Based on your progress, we recommend focusing on communication skills this week. 
                    Your confidence is growing strong, and improving communication will amplify your dating success.
                  </p>
                </div>

                <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                  <h4 className="font-semibold text-green-800 mb-2">🌟 Recent Achievement</h4>
                  <p className="text-green-700">
                    Congratulations! You've completed 85% of your daily challenges this month. 
                    This consistency is building strong habits for long-term success.
                  </p>
                </div>

                <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
                  <h4 className="font-semibold text-purple-800 mb-2">💡 Growth Insight</h4>
                  <p className="text-purple-700">
                    Your emotional intelligence has improved by 15% over the past month. 
                    People with higher EQ tend to have more successful and fulfilling relationships.
                  </p>
                </div>

                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <h4 className="font-semibold text-yellow-800 mb-2">⚡ Quick Win Opportunity</h4>
                  <p className="text-yellow-700">
                    Adding 10 minutes of daily reflection could boost your self-awareness score by 20%. 
                    This small habit has big impacts on personal growth.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}