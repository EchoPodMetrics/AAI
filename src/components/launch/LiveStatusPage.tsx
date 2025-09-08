import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  CheckCircle, 
  Heart, 
  Users,
  Globe,
  Zap,
  Database,
  Shield,
  MessageSquare,
  TrendingUp,
  Activity,
  Clock
} from 'lucide-react';

interface SystemStatus {
  name: string;
  status: 'operational' | 'degraded' | 'outage';
  uptime: number;
  responseTime: number;
  icon: React.ReactNode;
}

interface LiveMetric {
  label: string;
  value: string;
  change: string;
  trend: 'up' | 'down' | 'stable';
  icon: React.ReactNode;
}

export default function LiveStatusPage() {
  const [lastUpdate, setLastUpdate] = useState(new Date());

  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(new Date());
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const systemStatuses: SystemStatus[] = [
    {
      name: 'AI Matching Engine',
      status: 'operational',
      uptime: 99.9,
      responseTime: 45,
      icon: <Heart className="h-5 w-5" />
    },
    {
      name: 'Real-time Messaging',
      status: 'operational',
      uptime: 99.8,
      responseTime: 23,
      icon: <MessageSquare className="h-5 w-5" />
    },
    {
      name: 'User Authentication',
      status: 'operational',
      uptime: 100,
      responseTime: 18,
      icon: <Shield className="h-5 w-5" />
    },
    {
      name: 'Profile System',
      status: 'operational',
      uptime: 99.7,
      responseTime: 34,
      icon: <Users className="h-5 w-5" />
    },
    {
      name: 'Payment Processing',
      status: 'operational',
      uptime: 99.9,
      responseTime: 67,
      icon: <CheckCircle className="h-5 w-5" />
    },
    {
      name: 'Global CDN',
      status: 'operational',
      uptime: 99.8,
      responseTime: 12,
      icon: <Globe className="h-5 w-5" />
    }
  ];

  const liveMetrics: LiveMetric[] = [
    {
      label: 'Active Users',
      value: '2,847',
      change: '+12.3%',
      trend: 'up',
      icon: <Users className="h-5 w-5" />
    },
    {
      label: 'Matches Today',
      value: '1,234',
      change: '+8.7%',
      trend: 'up',
      icon: <Heart className="h-5 w-5" />
    },
    {
      label: 'Messages Sent',
      value: '15,672',
      change: '+15.2%',
      trend: 'up',
      icon: <MessageSquare className="h-5 w-5" />
    },
    {
      label: 'Response Time',
      value: '34ms',
      change: '-5ms',
      trend: 'up',
      icon: <Zap className="h-5 w-5" />
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'operational': return 'bg-green-100 text-green-800';
      case 'degraded': return 'bg-yellow-100 text-yellow-800';
      case 'outage': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'operational': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'degraded': return <Activity className="h-4 w-4 text-yellow-600" />;
      case 'outage': return <Activity className="h-4 w-4 text-red-600" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'up': return 'text-green-600';
      case 'down': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const overallUptime = systemStatuses.reduce((acc, system) => acc + system.uptime, 0) / systemStatuses.length;

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-800">
            <CheckCircle className="h-6 w-6" />
            🎉 AmorifyAI is LIVE! 🎉
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center space-y-4">
            <div className="text-4xl font-bold text-green-600">{overallUptime.toFixed(1)}%</div>
            <div className="text-muted-foreground">Overall System Uptime</div>
            <Progress value={overallUptime} className="h-4" />
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-6">
              {liveMetrics.map((metric, index) => (
                <div key={index} className="text-center">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    {metric.icon}
                    <div className="text-2xl font-bold">{metric.value}</div>
                  </div>
                  <div className="text-sm text-muted-foreground">{metric.label}</div>
                  <div className={`text-xs font-medium ${getTrendColor(metric.trend)}`}>
                    {metric.change}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <CardTitle>System Status</CardTitle>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Clock className="h-4 w-4" />
              Last updated: {lastUpdate.toLocaleTimeString()}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {systemStatuses.map((system, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  {system.icon}
                  <div>
                    <div className="font-medium">{system.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {system.uptime}% uptime • {system.responseTime}ms avg response
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {getStatusIcon(system.status)}
                  <Badge className={`text-xs ${getStatusColor(system.status)}`}>
                    {system.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Performance Metrics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm">API Response Time</span>
              <span className="font-medium">34ms</span>
            </div>
            <Progress value={85} className="h-2" />
            
            <div className="flex justify-between items-center">
              <span className="text-sm">Database Performance</span>
              <span className="font-medium">Fast</span>
            </div>
            <Progress value={92} className="h-2" />
            
            <div className="flex justify-between items-center">
              <span className="text-sm">CDN Coverage</span>
              <span className="font-medium">Global</span>
            </div>
            <Progress value={100} className="h-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5" />
              Global Reach
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="text-center space-y-2">
              <div className="text-2xl font-bold">195</div>
              <div className="text-sm text-muted-foreground">Countries Served</div>
            </div>
            
            <div className="grid grid-cols-3 gap-2 text-center text-sm">
              <div>
                <div className="font-bold text-blue-600">🌍 EU</div>
                <div className="text-muted-foreground">Active</div>
              </div>
              <div>
                <div className="font-bold text-green-600">🌎 Americas</div>
                <div className="text-muted-foreground">Active</div>
              </div>
              <div>
                <div className="font-bold text-purple-600">🌏 APAC</div>
                <div className="text-muted-foreground">Active</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
        <CardHeader>
          <CardTitle className="text-purple-800">🚀 Launch Success!</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-purple-600">50+</div>
              <div className="text-sm text-muted-foreground">Premium Features Active</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-pink-600">AI</div>
              <div className="text-sm text-muted-foreground">Powered Matching Engine</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-red-600">❤️</div>
              <div className="text-sm text-muted-foreground">Ready to Connect Hearts</div>
            </div>
          </div>
          
          <div className="mt-4 text-center">
            <p className="text-purple-700">
              AmorifyAI is now live worldwide, helping people find meaningful connections with AI-powered matching, 
              real-time messaging, and premium relationship coaching features.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}