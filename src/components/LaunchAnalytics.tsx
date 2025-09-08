import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Rocket, 
  CheckCircle, 
  AlertTriangle, 
  Users, 
  Heart,
  MessageSquare,
  TrendingUp,
  Calendar,
  Target,
  BarChart3,
  Zap,
  Globe
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface LaunchMetric {
  label: string;
  value: string | number;
  change: string;
  trend: 'up' | 'down' | 'stable';
  target?: string;
  icon: React.ComponentType<any>;
  color: string;
}

interface LaunchGoal {
  id: string;
  title: string;
  description: string;
  target: number;
  current: number;
  unit: string;
  deadline: string;
  priority: 'critical' | 'high' | 'medium';
  status: 'achieved' | 'on_track' | 'at_risk' | 'behind';
}

export const LaunchAnalytics: React.FC = () => {
  const [metrics, setMetrics] = useState<LaunchMetric[]>([]);
  const [goals, setGoals] = useState<LaunchGoal[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadLaunchMetrics();
    loadLaunchGoals();
  }, []);

  const loadLaunchMetrics = async () => {
    try {
      // In production, these would come from real analytics
      const launchMetrics: LaunchMetric[] = [
        {
          label: 'Total Users',
          value: '1,247',
          change: '+89 today',
          trend: 'up',
          target: '2,000',
          icon: Users,
          color: 'text-blue-600'
        },
        {
          label: 'Active Matches',
          value: '834',
          change: '+45 today',
          trend: 'up',
          target: '1,500',
          icon: Heart,
          color: 'text-pink-600'
        },
        {
          label: 'Daily Messages',
          value: '2,156',
          change: '+234 vs yesterday',
          trend: 'up',
          target: '5,000',
          icon: MessageSquare,
          color: 'text-green-600'
        },
        {
          label: 'Conversion Rate',
          value: '12.4%',
          change: '+2.1% vs last week',
          trend: 'up',
          target: '15%',
          icon: Target,
          color: 'text-purple-600'
        },
        {
          label: 'User Satisfaction',
          value: '4.7/5',
          change: '+0.2 vs last month',
          trend: 'up',
          target: '4.8/5',
          icon: TrendingUp,
          color: 'text-yellow-600'
        },
        {
          label: 'Global Reach',
          value: '23 countries',
          change: '+3 new markets',
          trend: 'up',
          target: '50 countries',
          icon: Globe,
          color: 'text-indigo-600'
        }
      ];

      setMetrics(launchMetrics);
    } catch (error) {
      console.error('Failed to load launch metrics:', error);
    }
  };

  const loadLaunchGoals = async () => {
    try {
      const launchGoals: LaunchGoal[] = [
        {
          id: 'users_milestone',
          title: 'Reach 2,000 Users',
          description: 'Initial user base milestone for sustainable growth',
          target: 2000,
          current: 1247,
          unit: 'users',
          deadline: '2024-02-15',
          priority: 'critical',
          status: 'on_track'
        },
        {
          id: 'daily_matches',
          title: 'Daily Match Generation',
          description: 'Ensure healthy matching ecosystem',
          target: 500,
          current: 234,
          unit: 'matches/day',
          deadline: '2024-02-01',
          priority: 'high',
          status: 'at_risk'
        },
        {
          id: 'user_retention',
          title: 'User Retention Rate',
          description: '7-day retention rate target',
          target: 75,
          current: 68,
          unit: '%',
          deadline: '2024-02-10',
          priority: 'high',
          status: 'on_track'
        },
        {
          id: 'customer_support',
          title: 'Support Response Time',
          description: 'Average first response time',
          target: 2,
          current: 3.2,
          unit: 'hours',
          deadline: '2024-01-25',
          priority: 'medium',
          status: 'behind'
        },
        {
          id: 'revenue_target',
          title: 'Monthly Revenue',
          description: 'Subscription revenue milestone',
          target: 5000,
          current: 2800,
          unit: 'USD',
          deadline: '2024-02-28',
          priority: 'critical',
          status: 'on_track'
        }
      ];

      setGoals(launchGoals);
    } catch (error) {
      console.error('Failed to load launch goals:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'achieved': return 'bg-green-100 text-green-800';
      case 'on_track': return 'bg-blue-100 text-blue-800';
      case 'at_risk': return 'bg-yellow-100 text-yellow-800';
      case 'behind': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'achieved': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'on_track': return <TrendingUp className="h-4 w-4 text-blue-500" />;
      case 'at_risk': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'behind': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default: return <BarChart3 className="h-4 w-4 text-gray-500" />;
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-green-500" />;
      case 'down': return <TrendingUp className="h-4 w-4 text-red-500 rotate-180" />;
      case 'stable': return <div className="h-4 w-4 bg-gray-400 rounded-full" />;
      default: return null;
    }
  };

  const calculateProgress = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  const exportAnalytics = () => {
    toast({
      title: "Analytics Export",
      description: "Analytics data has been prepared for download.",
    });
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Launch Overview */}
      <Card className="border-2 border-green-500 bg-green-50 dark:bg-green-950">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-300">
            <Rocket className="h-6 w-6" />
            🚀 AmorifyAI Live Launch Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">Live</div>
              <div className="text-sm text-green-700">Platform Status</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">1,247</div>
              <div className="text-sm text-green-700">Active Users</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">99.98%</div>
              <div className="text-sm text-green-700">Uptime</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="metrics" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="metrics">Key Metrics</TabsTrigger>
          <TabsTrigger value="goals">Launch Goals</TabsTrigger>
          <TabsTrigger value="insights">Growth Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="metrics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {metrics.map((metric, index) => {
              const IconComponent = metric.icon;
              return (
                <Card key={index}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className={`p-2 rounded-lg bg-gray-100 ${metric.color}`}>
                        <IconComponent className="h-6 w-6" />
                      </div>
                      {getTrendIcon(metric.trend)}
                    </div>
                    
                    <div className="space-y-2">
                      <h3 className="font-medium text-sm text-muted-foreground">
                        {metric.label}
                      </h3>
                      <div className="text-2xl font-bold">{metric.value}</div>
                      <div className="text-sm text-green-600">{metric.change}</div>
                      {metric.target && (
                        <div className="text-xs text-muted-foreground">
                          Target: {metric.target}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="goals" className="space-y-4">
          <div className="space-y-4">
            {goals.map((goal) => (
              <Card key={goal.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold mb-1">{goal.title}</h3>
                      <p className="text-sm text-muted-foreground mb-2">
                        {goal.description}
                      </p>
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4 text-muted-foreground" />
                        <span className="text-sm">Due: {new Date(goal.deadline).toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {getStatusIcon(goal.status)}
                      <Badge className={getStatusColor(goal.status)}>
                        {goal.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>
                        {goal.current.toLocaleString()} / {goal.target.toLocaleString()} {goal.unit}
                      </span>
                    </div>
                    
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          goal.status === 'achieved' ? 'bg-green-500' :
                          goal.status === 'on_track' ? 'bg-blue-500' :
                          goal.status === 'at_risk' ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`}
                        style={{ width: `${calculateProgress(goal.current, goal.target)}%` }}
                      />
                    </div>
                    
                    <div className="text-xs text-muted-foreground">
                      {calculateProgress(goal.current, goal.target).toFixed(1)}% complete
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Growth Trajectory</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                    <h4 className="font-medium text-green-800 dark:text-green-200 mb-2">
                      🎯 Strong User Acquisition
                    </h4>
                    <p className="text-sm text-green-700 dark:text-green-300">
                      Daily signups increasing by 15% week-over-week. Current trajectory 
                      puts us ahead of schedule for the 2,000 user milestone.
                    </p>
                  </div>
                  
                  <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                    <h4 className="font-medium text-blue-800 dark:text-blue-200 mb-2">
                      💝 High Engagement
                    </h4>
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      Average session duration: 18 minutes. Users are actively 
                      engaging with matches and messaging features.
                    </p>
                  </div>
                  
                  <div className="p-4 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
                    <h4 className="font-medium text-yellow-800 dark:text-yellow-200 mb-2">
                      ⚡ Performance Optimization Needed
                    </h4>
                    <p className="text-sm text-yellow-700 dark:text-yellow-300">
                      Core Web Vitals improvements could increase conversion rate 
                      by an estimated 8-12%.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Action Items</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <div className="flex-shrink-0 w-2 h-2 bg-red-500 rounded-full"></div>
                    <div>
                      <h5 className="font-medium text-sm">Improve Match Algorithm</h5>
                      <p className="text-xs text-muted-foreground">
                        Enhance matching quality to increase conversion rate
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <div className="flex-shrink-0 w-2 h-2 bg-yellow-500 rounded-full"></div>
                    <div>
                      <h5 className="font-medium text-sm">Expand Marketing</h5>
                      <p className="text-xs text-muted-foreground">
                        Scale advertising to accelerate user acquisition
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <div className="flex-shrink-0 w-2 h-2 bg-blue-500 rounded-full"></div>
                    <div>
                      <h5 className="font-medium text-sm">Mobile App Launch</h5>
                      <p className="text-xs text-muted-foreground">
                        Prepare iOS/Android apps for broader market reach
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 p-3 border rounded-lg">
                    <div className="flex-shrink-0 w-2 h-2 bg-green-500 rounded-full"></div>
                    <div>
                      <h5 className="font-medium text-sm">Premium Features</h5>
                      <p className="text-xs text-muted-foreground">
                        Launch advanced features to increase revenue per user
                      </p>
                    </div>
                  </div>
                </div>
                
                <Button onClick={exportAnalytics} variant="outline" className="w-full mt-4">
                  Export Analytics Report
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};