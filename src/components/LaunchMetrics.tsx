import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  TrendingUp, 
  Users, 
  Globe, 
  Zap,
  Database,
  Shield,
  Clock,
  AlertTriangle,
  CheckCircle,
  Activity,
  BarChart3,
  Target
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Metric {
  id: string;
  name: string;
  value: number;
  target: number;
  unit: string;
  status: 'good' | 'warning' | 'critical';
  trend: 'up' | 'down' | 'stable';
  category: 'performance' | 'security' | 'business' | 'technical';
}

interface LaunchGoal {
  id: string;
  title: string;
  description: string;
  currentValue: number;
  targetValue: number;
  unit: string;
  deadline: Date;
  status: 'on_track' | 'at_risk' | 'behind';
}

export const LaunchMetrics: React.FC = () => {
  const [metrics, setMetrics] = useState<Metric[]>([
    {
      id: 'page-load-time',
      name: 'Page Load Time',
      value: 1.8,
      target: 2.5,
      unit: 's',
      status: 'good',
      trend: 'down',
      category: 'performance'
    },
    {
      id: 'database-response',
      name: 'Database Response',
      value: 120,
      target: 200,
      unit: 'ms',
      status: 'good',
      trend: 'stable',
      category: 'performance'
    },
    {
      id: 'security-score',
      name: 'Security Score',
      value: 95,
      target: 90,
      unit: '%',
      status: 'good',
      trend: 'up',
      category: 'security'
    },
    {
      id: 'uptime',
      name: 'System Uptime',
      value: 99.9,
      target: 99.5,
      unit: '%',
      status: 'good',
      trend: 'stable',
      category: 'technical'
    },
    {
      id: 'conversion-rate',
      name: 'Signup Conversion',
      value: 12.5,
      target: 15.0,
      unit: '%',
      status: 'warning',
      trend: 'up',
      category: 'business'
    },
    {
      id: 'error-rate',
      name: 'Error Rate',
      value: 0.2,
      target: 0.5,
      unit: '%',
      status: 'good',
      trend: 'down',
      category: 'technical'
    }
  ]);

  const [launchGoals, setLaunchGoals] = useState<LaunchGoal[]>([
    {
      id: 'beta-users',
      title: 'Beta User Target',
      description: 'Acquire beta users for testing and feedback',
      currentValue: 850,
      targetValue: 1000,
      unit: 'users',
      deadline: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      status: 'on_track'
    },
    {
      id: 'security-audit',
      title: 'Security Audit Score',
      description: 'Achieve minimum security audit score',
      currentValue: 88,
      targetValue: 95,
      unit: '%',
      deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      status: 'at_risk'
    },
    {
      id: 'performance-score',
      title: 'Performance Score',
      description: 'Meet Core Web Vitals requirements',
      currentValue: 92,
      targetValue: 90,
      unit: '%',
      deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      status: 'on_track'
    },
    {
      id: 'content-review',
      title: 'Content Review Progress',
      description: 'Complete content and copy review',
      currentValue: 65,
      targetValue: 100,
      unit: '%',
      deadline: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
      status: 'behind'
    }
  ]);

  const { toast } = useToast();

  useEffect(() => {
    // Simulate real-time metric updates
    const interval = setInterval(() => {
      setMetrics(prev => prev.map(metric => ({
        ...metric,
        value: metric.value + (Math.random() - 0.5) * 0.1
      })));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'good': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'warning': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'critical': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default: return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-3 w-3 text-green-500" />;
      case 'down': return <TrendingUp className="h-3 w-3 text-red-500 rotate-180" />;
      default: return <div className="h-3 w-3 bg-gray-400 rounded-full" />;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'performance': return <Zap className="h-4 w-4" />;
      case 'security': return <Shield className="h-4 w-4" />;
      case 'business': return <BarChart3 className="h-4 w-4" />;
      case 'technical': return <Database className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getGoalStatusColor = (status: string) => {
    switch (status) {
      case 'on_track': return 'bg-green-50 dark:bg-green-950 border-green-200';
      case 'at_risk': return 'bg-yellow-50 dark:bg-yellow-950 border-yellow-200';
      case 'behind': return 'bg-red-50 dark:bg-red-950 border-red-200';
      default: return 'bg-muted border-border';
    }
  };

  const getGoalStatusBadge = (status: string) => {
    switch (status) {
      case 'on_track': return 'default';
      case 'at_risk': return 'secondary';
      case 'behind': return 'destructive';
      default: return 'outline';
    }
  };

  const refreshMetrics = () => {
    toast({
      title: "Refreshing Metrics",
      description: "Updating launch readiness metrics...",
    });

    // Simulate metric refresh
    setTimeout(() => {
      setMetrics(prev => prev.map(metric => ({
        ...metric,
        value: metric.value + (Math.random() - 0.5) * 0.2,
        status: Math.random() > 0.8 ? 'warning' : metric.status
      })));
      
      toast({
        title: "Metrics Updated",
        description: "Launch readiness metrics have been refreshed.",
      });
    }, 2000);
  };

  const criticalMetrics = metrics.filter(m => m.status === 'critical').length;
  const warningMetrics = metrics.filter(m => m.status === 'warning').length;
  const goodMetrics = metrics.filter(m => m.status === 'good').length;

  const goalsOnTrack = launchGoals.filter(g => g.status === 'on_track').length;
  const goalsAtRisk = launchGoals.filter(g => g.status === 'at_risk').length;
  const goalsBehind = launchGoals.filter(g => g.status === 'behind').length;

  return (
    <div className="space-y-6">
      {/* Metrics Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <CheckCircle className="h-5 w-5 text-green-500" />
              <span className="text-2xl font-bold text-green-600">{goodMetrics}</span>
            </div>
            <div className="text-sm text-muted-foreground">Good</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <AlertTriangle className="h-5 w-5 text-yellow-500" />
              <span className="text-2xl font-bold text-yellow-600">{warningMetrics}</span>
            </div>
            <div className="text-sm text-muted-foreground">Warning</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              <span className="text-2xl font-bold text-red-600">{criticalMetrics}</span>
            </div>
            <div className="text-sm text-muted-foreground">Critical</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Activity className="h-5 w-5 text-blue-500" />
              <span className="text-2xl font-bold text-blue-600">{metrics.length}</span>
            </div>
            <div className="text-sm text-muted-foreground">Total Metrics</div>
          </CardContent>
        </Card>
      </div>

      {/* Real-time Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Real-time Launch Metrics</span>
            <Button onClick={refreshMetrics} variant="outline" size="sm">
              <Activity className="h-4 w-4 mr-2" />
              Refresh
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {metrics.map((metric) => (
              <div 
                key={metric.id}
                className={`p-4 rounded-lg border ${
                  metric.status === 'good' ? 'bg-green-50 dark:bg-green-950 border-green-200' :
                  metric.status === 'warning' ? 'bg-yellow-50 dark:bg-yellow-950 border-yellow-200' :
                  'bg-red-50 dark:bg-red-950 border-red-200'
                }`}
              >
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    {getCategoryIcon(metric.category)}
                    <span className="font-medium text-sm">{metric.name}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {getTrendIcon(metric.trend)}
                    {getStatusIcon(metric.status)}
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-baseline justify-between">
                    <span className="text-2xl font-bold">
                      {metric.value.toFixed(1)}{metric.unit}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      Target: {metric.target}{metric.unit}
                    </span>
                  </div>
                  
                  <Progress 
                    value={Math.min((metric.value / metric.target) * 100, 100)} 
                    className="h-2"
                  />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Launch Goals */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Launch Goals Progress
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-2">
            {launchGoals.map((goal) => (
              <div 
                key={goal.id}
                className={`p-4 rounded-lg border ${getGoalStatusColor(goal.status)}`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h4 className="font-medium">{goal.title}</h4>
                    <p className="text-sm text-muted-foreground">{goal.description}</p>
                  </div>
                  <Badge variant={getGoalStatusBadge(goal.status)} className="text-xs">
                    {goal.status.replace('_', ' ')}
                  </Badge>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Progress</span>
                    <span>{goal.currentValue}/{goal.targetValue} {goal.unit}</span>
                  </div>
                  
                  <Progress 
                    value={(goal.currentValue / goal.targetValue) * 100} 
                    className="h-2"
                  />
                  
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>{Math.round((goal.currentValue / goal.targetValue) * 100)}% complete</span>
                    <span>Due: {goal.deadline.toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          
          {/* Goals Summary */}
          <div className="grid grid-cols-3 gap-4 pt-4 border-t">
            <div className="text-center">
              <div className="text-xl font-bold text-green-600">{goalsOnTrack}</div>
              <div className="text-xs text-muted-foreground">On Track</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-yellow-600">{goalsAtRisk}</div>
              <div className="text-xs text-muted-foreground">At Risk</div>
            </div>
            <div className="text-center">
              <div className="text-xl font-bold text-red-600">{goalsBehind}</div>
              <div className="text-xs text-muted-foreground">Behind</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};