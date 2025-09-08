import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Activity, 
  Zap, 
  Database, 
  Server, 
  Globe, 
  Users, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle2,
  Clock,
  Gauge,
  BarChart3,
  RefreshCw
} from "lucide-react";

interface PerformanceMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  threshold: number;
  status: 'excellent' | 'good' | 'warning' | 'critical';
  category: 'speed' | 'reliability' | 'capacity' | 'experience';
  trend: 'up' | 'down' | 'stable';
  description: string;
}

interface SystemHealth {
  component: string;
  status: 'healthy' | 'degraded' | 'down';
  responseTime: number;
  uptime: number;
  load: number;
  errors: number;
  lastCheck: string;
}

export function LaunchPerformance() {
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([
    {
      id: 'response-time',
      name: 'Response Time',
      value: 245,
      unit: 'ms',
      threshold: 300,
      status: 'good',
      category: 'speed',
      trend: 'stable',
      description: 'Average API response time'
    },
    {
      id: 'page-load',
      name: 'Page Load Speed',
      value: 1.8,
      unit: 's',
      threshold: 2.0,
      status: 'good',
      category: 'speed',
      trend: 'down',
      description: 'Time to interactive for main pages'
    },
    {
      id: 'uptime',
      name: 'System Uptime',
      value: 99.95,
      unit: '%',
      threshold: 99.9,
      status: 'excellent',
      category: 'reliability',
      trend: 'stable',
      description: '30-day rolling uptime percentage'
    },
    {
      id: 'error-rate',
      name: 'Error Rate',
      value: 0.02,
      unit: '%',
      threshold: 0.1,
      status: 'excellent',
      category: 'reliability',
      trend: 'stable',
      description: 'Percentage of failed requests'
    },
    {
      id: 'concurrent-users',
      name: 'Concurrent Users',
      value: 1250,
      unit: '',
      threshold: 2000,
      status: 'good',
      category: 'capacity',
      trend: 'up',
      description: 'Active users right now'
    },
    {
      id: 'memory-usage',
      name: 'Memory Usage',
      value: 68,
      unit: '%',
      threshold: 80,
      status: 'good',
      category: 'capacity',
      trend: 'up',
      description: 'Server memory utilization'
    },
    {
      id: 'bounce-rate',
      name: 'Bounce Rate',
      value: 15.3,
      unit: '%',
      threshold: 25,
      status: 'excellent',
      category: 'experience',
      trend: 'down',
      description: 'Users leaving after one page'
    },
    {
      id: 'conversion-rate',
      name: 'Conversion Rate',
      value: 4.2,
      unit: '%',
      threshold: 3.0,
      status: 'excellent',
      category: 'experience',
      trend: 'up',
      description: 'Signup to active user conversion'
    }
  ]);

  const [systemHealth, setSystemHealth] = useState<SystemHealth[]>([
    {
      component: 'Web Application',
      status: 'healthy',
      responseTime: 89,
      uptime: 99.98,
      load: 45,
      errors: 0,
      lastCheck: '30 seconds ago'
    },
    {
      component: 'Database',
      status: 'healthy',
      responseTime: 12,
      uptime: 99.99,
      load: 32,
      errors: 0,
      lastCheck: '1 minute ago'
    },
    {
      component: 'API Gateway',
      status: 'healthy',
      responseTime: 156,
      uptime: 99.95,
      load: 58,
      errors: 2,
      lastCheck: '45 seconds ago'
    },
    {
      component: 'File Storage',
      status: 'degraded',
      responseTime: 340,
      uptime: 99.85,
      load: 78,
      errors: 5,
      lastCheck: '2 minutes ago'
    },
    {
      component: 'Email Service',
      status: 'healthy',
      responseTime: 234,
      uptime: 99.92,
      load: 23,
      errors: 1,
      lastCheck: '1 minute ago'
    },
    {
      component: 'Payment Gateway',
      status: 'healthy',
      responseTime: 445,
      uptime: 99.97,
      load: 15,
      errors: 0,
      lastCheck: '30 seconds ago'
    }
  ]);

  const [isRefreshing, setIsRefreshing] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate real-time metric updates
      setMetrics(prev => prev.map(metric => ({
        ...metric,
        value: metric.value + (Math.random() - 0.5) * (metric.value * 0.02)
      })));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'excellent':
      case 'healthy':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'good':
        return <Activity className="w-4 h-4 text-blue-500" />;
      case 'warning':
      case 'degraded':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'critical':
      case 'down':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent':
      case 'healthy':
        return 'bg-green-500/10 text-green-700 border-green-200';
      case 'good':
        return 'bg-blue-500/10 text-blue-700 border-blue-200';
      case 'warning':
      case 'degraded':
        return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
      case 'critical':
      case 'down':
        return 'bg-red-500/10 text-red-700 border-red-200';
      default:
        return 'bg-gray-500/10 text-gray-700 border-gray-200';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'speed':
        return <Zap className="w-5 h-5" />;
      case 'reliability':
        return <Server className="w-5 h-5" />;
      case 'capacity':
        return <Database className="w-5 h-5" />;
      case 'experience':
        return <Users className="w-5 h-5" />;
      default:
        return <Activity className="w-5 h-5" />;
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'down':
        return <TrendingUp className="w-4 h-4 text-red-500 rotate-180" />;
      case 'stable':
        return <BarChart3 className="w-4 h-4 text-blue-500" />;
      default:
        return <BarChart3 className="w-4 h-4" />;
    }
  };

  const refreshMetrics = async () => {
    setIsRefreshing(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 2000));
    setIsRefreshing(false);
  };

  const getCategoryMetrics = (category: string) => 
    metrics.filter(metric => metric.category === category);

  const getOverallHealth = () => {
    const healthyCount = systemHealth.filter(s => s.status === 'healthy').length;
    const totalCount = systemHealth.length;
    return Math.round((healthyCount / totalCount) * 100);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold">Launch Performance Monitor</h2>
          <p className="text-muted-foreground">
            Real-time performance metrics and system health monitoring
          </p>
        </div>
        <Button 
          onClick={refreshMetrics} 
          disabled={isRefreshing}
          className="flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Health</CardTitle>
            <Gauge className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getOverallHealth()}%</div>
            <p className="text-xs text-muted-foreground">
              {systemHealth.filter(s => s.status === 'healthy').length} of {systemHealth.length} services healthy
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Users</CardTitle>
            <Users className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metrics.find(m => m.id === 'concurrent-users')?.value.toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Current concurrent users</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Response Time</CardTitle>
            <Clock className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metrics.find(m => m.id === 'response-time')?.value.toFixed(0)}ms
            </div>
            <p className="text-xs text-muted-foreground">Average API response</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Uptime</CardTitle>
            <Activity className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {metrics.find(m => m.id === 'uptime')?.value}%
            </div>
            <p className="text-xs text-muted-foreground">30-day availability</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="metrics" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="metrics">Performance Metrics</TabsTrigger>
          <TabsTrigger value="health">System Health</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="metrics">
          <div className="space-y-6">
            {['speed', 'reliability', 'capacity', 'experience'].map(category => (
              <Card key={category}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 capitalize">
                    {getCategoryIcon(category)}
                    {category} Metrics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {getCategoryMetrics(category).map(metric => (
                      <div key={metric.id} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{metric.name}</span>
                            {getTrendIcon(metric.trend)}
                          </div>
                          <Badge className={getStatusColor(metric.status)}>
                            {getStatusIcon(metric.status)}
                            {metric.status}
                          </Badge>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-2xl font-bold">
                            {typeof metric.value === 'number' ? metric.value.toFixed(metric.unit === '%' ? 1 : 0) : metric.value}
                            {metric.unit}
                          </span>
                          <span className="text-sm text-muted-foreground">
                            Target: {metric.threshold}{metric.unit}
                          </span>
                        </div>
                        <Progress 
                          value={Math.min((metric.value / metric.threshold) * 100, 100)} 
                          className="h-2" 
                        />
                        <p className="text-sm text-muted-foreground">{metric.description}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="health">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {systemHealth.map(system => (
              <Card key={system.component}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <span>{system.component}</span>
                    <Badge className={getStatusColor(system.status)}>
                      {getStatusIcon(system.status)}
                      {system.status}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Response Time</span>
                      <span className="font-medium">{system.responseTime}ms</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Uptime</span>
                      <span className="font-medium">{system.uptime}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Load</span>
                      <span className="font-medium">{system.load}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Errors (24h)</span>
                      <span className="font-medium">{system.errors}</span>
                    </div>
                  </div>
                  <div className="pt-2 border-t">
                    <p className="text-xs text-muted-foreground">
                      Last checked: {system.lastCheck}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="insights">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Performance Insights</CardTitle>
                <CardDescription>Key recommendations based on current metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start gap-3 p-3 bg-green-500/10 border border-green-200 rounded-lg">
                    <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-green-800">Excellent Performance</h4>
                      <p className="text-sm text-green-700">
                        System is performing above target thresholds. Response times and uptime are optimal.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-yellow-500/10 border border-yellow-200 rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-yellow-800">Monitor File Storage</h4>
                      <p className="text-sm text-yellow-700">
                        File storage service is showing degraded performance. Consider scaling resources.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-blue-500/10 border border-blue-200 rounded-lg">
                    <TrendingUp className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-blue-800">Growing User Base</h4>
                      <p className="text-sm text-blue-700">
                        Concurrent users are trending upward. Plan for capacity scaling within the next 30 days.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-purple-500/10 border border-purple-200 rounded-lg">
                    <Globe className="w-5 h-5 text-purple-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-purple-800">Optimization Opportunity</h4>
                      <p className="text-sm text-purple-700">
                        Consider implementing CDN caching to further improve page load speeds globally.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}