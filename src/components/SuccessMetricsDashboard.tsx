import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  TrendingUp, 
  Users, 
  Heart, 
  MessageCircle, 
  Target,
  Calendar,
  Award,
  Zap,
  Globe,
  Star,
  Clock,
  Activity
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface SuccessMetric {
  id: string;
  name: string;
  value: number;
  target: number;
  unit: string;
  change: number;
  trend: 'up' | 'down' | 'stable';
  category: 'engagement' | 'growth' | 'quality' | 'revenue';
}

interface LaunchGoal {
  id: string;
  title: string;
  description: string;
  progress: number;
  target: number;
  deadline: string;
  status: 'on-track' | 'at-risk' | 'completed' | 'delayed';
}

export const SuccessMetricsDashboard: React.FC = () => {
  const [metrics, setMetrics] = useState<SuccessMetric[]>([]);
  const [launchGoals, setLaunchGoals] = useState<LaunchGoal[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadSuccessMetrics();
    loadLaunchGoals();
  }, []);

  const loadSuccessMetrics = async () => {
    try {
      // Simulate loading success metrics
      const simulatedMetrics: SuccessMetric[] = [
        {
          id: 'total-users',
          name: 'Total Users',
          value: 12547,
          target: 15000,
          unit: 'users',
          change: 23.5,
          trend: 'up',
          category: 'growth'
        },
        {
          id: 'daily-matches',
          name: 'Daily Matches',
          value: 1834,
          target: 2000,
          unit: 'matches',
          change: 15.8,
          trend: 'up',
          category: 'engagement'
        },
        {
          id: 'conversation-rate',
          name: 'Match to Conversation',
          value: 73,
          target: 75,
          unit: '%',
          change: 8.2,
          trend: 'up',
          category: 'quality'
        },
        {
          id: 'subscription-rate',
          name: 'Premium Conversion',
          value: 18.5,
          target: 25,
          unit: '%',
          change: -2.1,
          trend: 'down',
          category: 'revenue'
        },
        {
          id: 'user-retention',
          name: '7-Day Retention',
          value: 68,
          target: 70,
          unit: '%',
          change: 5.3,
          trend: 'up',
          category: 'engagement'
        },
        {
          id: 'safety-score',
          name: 'Safety Score',
          value: 94,
          target: 95,
          unit: '/100',
          change: 2.1,
          trend: 'up',
          category: 'quality'
        },
        {
          id: 'session-duration',
          name: 'Avg Session Time',
          value: 24.7,
          target: 30,
          unit: 'min',
          change: 12.3,
          trend: 'up',
          category: 'engagement'
        },
        {
          id: 'monthly-revenue',
          name: 'Monthly Revenue',
          value: 47200,
          target: 60000,
          unit: '$',
          change: 28.9,
          trend: 'up',
          category: 'revenue'
        }
      ];

      setMetrics(simulatedMetrics);
    } catch (error) {
      console.error('Error loading success metrics:', error);
    }
  };

  const loadLaunchGoals = async () => {
    try {
      const simulatedGoals: LaunchGoal[] = [
        {
          id: 'user-acquisition',
          title: '50K Users in First Month',
          description: 'Acquire 50,000 verified users within 30 days of launch',
          progress: 12547,
          target: 50000,
          deadline: '2024-02-15',
          status: 'on-track'
        },
        {
          id: 'geographic-expansion',
          title: 'Launch in 10 Major Cities',
          description: 'Expand service availability to 10 major metropolitan areas',
          progress: 7,
          target: 10,
          deadline: '2024-02-01',
          status: 'on-track'
        },
        {
          id: 'success-stories',
          title: '100 Success Stories',
          description: 'Document 100 genuine success stories from users',
          progress: 34,
          target: 100,
          deadline: '2024-03-01',
          status: 'on-track'
        },
        {
          id: 'media-coverage',
          title: '25 Media Mentions',
          description: 'Secure coverage in major tech and lifestyle publications',
          progress: 8,
          target: 25,
          deadline: '2024-02-20',
          status: 'at-risk'
        },
        {
          id: 'app-rating',
          title: '4.5+ App Store Rating',
          description: 'Maintain high user satisfaction across app stores',
          progress: 4.3,
          target: 4.5,
          deadline: '2024-01-31',
          status: 'at-risk'
        },
        {
          id: 'partnership-deals',
          title: '5 Strategic Partnerships',
          description: 'Establish partnerships with complementary services',
          progress: 2,
          target: 5,
          deadline: '2024-02-28',
          status: 'delayed'
        }
      ];

      setLaunchGoals(simulatedGoals);
    } catch (error) {
      console.error('Error loading launch goals:', error);
    } finally {
      setLoading(false);
    }
  };

  const getMetricsByCategory = (category: string) => {
    return metrics.filter(metric => metric.category === category);
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'down': return <TrendingUp className="h-4 w-4 text-red-600 rotate-180" />;
      default: return <TrendingUp className="h-4 w-4 text-gray-600 rotate-90" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-700 border-green-200';
      case 'on-track': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'at-risk': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'delayed': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <Award className="h-4 w-4" />;
      case 'on-track': return <Target className="h-4 w-4" />;
      case 'at-risk': return <Clock className="h-4 w-4" />;
      case 'delayed': return <Activity className="h-4 w-4" />;
      default: return <Target className="h-4 w-4" />;
    }
  };

  const formatValue = (value: number, unit: string) => {
    if (unit === '$') {
      return `$${value.toLocaleString()}`;
    } else if (unit === '%') {
      return `${value}%`;
    } else if (unit === '/100') {
      return `${value}/100`;
    } else if (unit === 'min') {
      return `${value}min`;
    } else {
      return `${value.toLocaleString()} ${unit}`;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-32 bg-gray-200 rounded animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Success Metrics Dashboard</h1>
        <p className="text-muted-foreground">
          Track key performance indicators and launch goals for AmorifyAI
        </p>
      </div>

      {/* Overall Performance Summary */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Users className="h-4 w-4" />
              User Growth
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">+23.5%</div>
            <p className="text-xs text-muted-foreground">
              12,547 total users
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Heart className="h-4 w-4" />
              Match Quality
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">73%</div>
            <p className="text-xs text-muted-foreground">
              Match to conversation rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Zap className="h-4 w-4" />
              Engagement
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">24.7min</div>
            <p className="text-xs text-muted-foreground">
              Average session time
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">$47.2K</div>
            <p className="text-xs text-muted-foreground">
              Monthly recurring revenue
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="metrics" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="metrics">Key Metrics</TabsTrigger>
          <TabsTrigger value="goals">Launch Goals</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="metrics" className="space-y-6">
          {/* Metrics by Category */}
          <div className="grid gap-6 lg:grid-cols-2">
            {['growth', 'engagement', 'quality', 'revenue'].map((category) => (
              <Card key={category}>
                <CardHeader>
                  <CardTitle className="capitalize flex items-center gap-2">
                    {category === 'growth' && <Users className="h-5 w-5" />}
                    {category === 'engagement' && <MessageCircle className="h-5 w-5" />}
                    {category === 'quality' && <Star className="h-5 w-5" />}
                    {category === 'revenue' && <TrendingUp className="h-5 w-5" />}
                    {category} Metrics
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {getMetricsByCategory(category).map((metric) => (
                    <div key={metric.id} className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">{metric.name}</span>
                        <div className="flex items-center gap-2">
                          {getTrendIcon(metric.trend)}
                          <span className={`text-sm ${
                            metric.change >= 0 ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {metric.change >= 0 ? '+' : ''}{metric.change}%
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <Progress value={(metric.value / metric.target) * 100} className="flex-1 mr-4" />
                        <span className="text-sm text-muted-foreground min-w-0">
                          {formatValue(metric.value, metric.unit)} / {formatValue(metric.target, metric.unit)}
                        </span>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="goals" className="space-y-6">
          <div className="grid gap-6">
            {launchGoals.map((goal) => (
              <Card key={goal.id}>
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {getStatusIcon(goal.status)}
                        {goal.title}
                      </CardTitle>
                      <CardDescription>{goal.description}</CardDescription>
                    </div>
                    <Badge variant="outline" className={getStatusColor(goal.status)}>
                      {goal.status.replace('-', ' ')}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{Math.round((goal.progress / goal.target) * 100)}%</span>
                    </div>
                    <Progress value={(goal.progress / goal.target) * 100} />
                    <div className="flex justify-between text-sm text-muted-foreground">
                      <span>{goal.progress.toLocaleString()} completed</span>
                      <span>Target: {goal.target.toLocaleString()}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    <span>Deadline: {new Date(goal.deadline).toLocaleDateString()}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="h-5 w-5" />
                  Top Performing Areas
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                  <div className="font-medium text-green-800">User Growth</div>
                  <div className="text-sm text-green-700">23.5% increase - Exceeding expectations</div>
                </div>
                <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                  <div className="font-medium text-blue-800">Session Engagement</div>
                  <div className="text-sm text-blue-700">24.7min average - Strong user retention</div>
                </div>
                <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                  <div className="font-medium text-purple-800">Safety Score</div>
                  <div className="text-sm text-purple-700">94/100 - Industry leading safety</div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Areas for Improvement
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="font-medium text-yellow-800">Premium Conversion</div>
                  <div className="text-sm text-yellow-700">18.5% - Below 25% target</div>
                </div>
                <div className="p-3 bg-orange-50 border border-orange-200 rounded-lg">
                  <div className="font-medium text-orange-800">App Store Rating</div>
                  <div className="text-sm text-orange-700">4.3/5 - Need to reach 4.5+ goal</div>
                </div>
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                  <div className="font-medium text-red-800">Partnership Development</div>
                  <div className="text-sm text-red-700">2/5 deals - Behind schedule</div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Recommended Actions
              </CardTitle>
              <CardDescription>
                Strategic recommendations based on current performance
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 border-l-4 border-blue-500 bg-blue-50">
                <div className="font-medium text-blue-800">Boost Premium Conversions</div>
                <div className="text-sm text-blue-700 mt-1">
                  Implement targeted in-app promotions and improve onboarding flow for premium features
                </div>
              </div>
              <div className="p-4 border-l-4 border-green-500 bg-green-50">
                <div className="font-medium text-green-800">Leverage User Growth</div>
                <div className="text-sm text-green-700 mt-1">
                  Capitalize on strong user acquisition with referral programs and social sharing incentives
                </div>
              </div>
              <div className="p-4 border-l-4 border-purple-500 bg-purple-50">
                <div className="font-medium text-purple-800">Accelerate Partnerships</div>
                <div className="text-sm text-purple-700 mt-1">
                  Focus resources on closing 3 remaining partnership deals before end-of-month deadline
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};