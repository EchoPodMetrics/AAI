import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { 
  Zap, 
  Clock, 
  Database, 
  Globe, 
  Smartphone, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp,
  Activity,
  BarChart3
} from 'lucide-react';
import { toast } from 'sonner';

interface PerformanceMetric {
  id: string;
  check_type: string;
  status: string;
  response_time_ms: number;
  checked_at: string;
  metadata: any;
}

interface OptimizationSuggestion {
  category: string;
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  impact: string;
  implementation: string[];
}

export const PerformanceOptimizationHub = () => {
  const [metrics, setMetrics] = useState<PerformanceMetric[]>([]);
  const [loading, setLoading] = useState(true);
  const [runningTest, setRunningTest] = useState(false);
  const [performanceScore, setPerformanceScore] = useState(0);

  useEffect(() => {
    fetchPerformanceMetrics();
    calculatePerformanceScore();
  }, []);

  const fetchPerformanceMetrics = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('system_health_checks')
        .select('*')
        .or('check_type.ilike.%performance%,check_type.ilike.%load_test%')
        .order('checked_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setMetrics(data || []);
    } catch (error) {
      console.error('Error fetching performance metrics:', error);
      toast.error('Failed to load performance metrics');
    } finally {
      setLoading(false);
    }
  };

  const calculatePerformanceScore = () => {
    // Simulate performance score calculation based on various factors
    const baseScore = 85;
    const lcpPenalty = 15; // Current LCP is ~11.8s, should be <2.5s
    const score = Math.max(0, baseScore - lcpPenalty);
    setPerformanceScore(score);
  };

  const runPerformanceTest = async () => {
    try {
      setRunningTest(true);
      
      const { data, error } = await supabase.functions.invoke('load-testing', {
        body: {
          testName: 'Performance Optimization Test',
          testType: 'user_simulation',
          concurrentUsers: 25,
          durationMinutes: 2,
          expectedSLA: {
            maxResponseTime: 1000,
            maxErrorRate: 2
          }
        }
      });

      if (error) throw error;
      
      toast.success('Performance test completed successfully');
      fetchPerformanceMetrics();
    } catch (error) {
      console.error('Error running performance test:', error);
      toast.error('Failed to run performance test');
    } finally {
      setRunningTest(false);
    }
  };

  const optimizationSuggestions: OptimizationSuggestion[] = [
    {
      category: 'Core Web Vitals',
      priority: 'high',
      title: 'Improve Largest Contentful Paint (LCP)',
      description: 'Current LCP is ~11.8s, which severely impacts user experience. Target: <2.5s',
      impact: 'Critical for SEO ranking and user retention',
      implementation: [
        'Implement lazy loading for non-critical images',
        'Optimize hero image compression and format (WebP/AVIF)',
        'Add resource hints (preload, prefetch) for critical assets',
        'Implement code splitting and dynamic imports',
        'Use CDN for static assets'
      ]
    },
    {
      category: 'JavaScript Optimization',
      priority: 'high',
      title: 'Reduce Bundle Size',
      description: 'Large JavaScript bundles are slowing initial page load',
      impact: 'Faster Time to Interactive (TTI)',
      implementation: [
        'Implement tree shaking to remove unused code',
        'Split vendor libraries into separate chunks',
        'Use dynamic imports for route-based code splitting',
        'Remove unused dependencies and polyfills',
        'Implement service worker for caching'
      ]
    },
    {
      category: 'Database Optimization',
      priority: 'medium',
      title: 'Optimize Database Queries',
      description: 'Some queries may be causing backend delays',
      impact: 'Reduced API response times',
      implementation: [
        'Add database indexes for frequently queried columns',
        'Implement query result caching',
        'Use connection pooling for database connections',
        'Optimize N+1 query problems',
        'Implement database query monitoring'
      ]
    },
    {
      category: 'Caching Strategy',
      priority: 'medium',
      title: 'Implement Advanced Caching',
      description: 'Missing caching layers for static and dynamic content',
      impact: 'Reduced server load and faster responses',
      implementation: [
        'Set up Redis for session and API caching',
        'Implement browser caching headers',
        'Use service worker for offline functionality',
        'Cache static assets with long expiration',
        'Implement incremental static regeneration'
      ]
    },
    {
      category: 'Image Optimization',
      priority: 'medium',
      title: 'Optimize Image Delivery',
      description: 'Images are not optimized for web delivery',
      impact: 'Faster page loads and reduced bandwidth',
      implementation: [
        'Convert images to modern formats (WebP, AVIF)',
        'Implement responsive image sizing',
        'Use lazy loading for below-fold images',
        'Compress images without quality loss',
        'Implement image CDN with automatic optimization'
      ]
    },
    {
      category: 'Network Optimization',
      priority: 'low',
      title: 'Optimize Network Requests',
      description: 'Multiple API calls could be optimized',
      impact: 'Reduced network latency',
      implementation: [
        'Batch API requests where possible',
        'Implement request deduplication',
        'Use HTTP/2 push for critical resources',
        'Minimize the number of third-party scripts',
        'Implement prefetching for likely next pages'
      ]
    }
  ];

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreStatus = (score: number) => {
    if (score >= 90) return 'Excellent';
    if (score >= 70) return 'Good';
    if (score >= 50) return 'Needs Improvement';
    return 'Poor';
  };

  const getPriorityBadge = (priority: string) => {
    const colors = {
      high: 'bg-red-100 text-red-800',
      medium: 'bg-yellow-100 text-yellow-800',
      low: 'bg-blue-100 text-blue-800'
    };

    return (
      <Badge className={colors[priority as keyof typeof colors]}>
        {priority.toUpperCase()}
      </Badge>
    );
  };

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Performance Optimization</h1>
        <p className="text-muted-foreground">
          Monitor and optimize application performance for better user experience
        </p>
      </div>

      {/* Performance Score Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Zap className="h-5 w-5 text-primary" />
              Performance Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-2">
              <span className={getScoreColor(performanceScore)}>{performanceScore}</span>
              <span className="text-lg text-muted-foreground">/100</span>
            </div>
            <Progress value={performanceScore} className="mb-2" />
            <p className="text-sm text-muted-foreground">{getScoreStatus(performanceScore)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-500" />
              LCP Current
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600 mb-2">11.8s</div>
            <p className="text-sm text-muted-foreground">Target: &lt;2.5s</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Database className="h-5 w-5 text-green-500" />
              API Response
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600 mb-2">850ms</div>
            <p className="text-sm text-muted-foreground">Average response time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5 text-purple-500" />
              Optimization
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600 mb-2">6</div>
            <p className="text-sm text-muted-foreground">Pending improvements</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="suggestions" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="suggestions" className="flex items-center gap-2">
            <Activity className="h-4 w-4" />
            Optimization Suggestions
          </TabsTrigger>
          <TabsTrigger value="metrics" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Performance Metrics
          </TabsTrigger>
          <TabsTrigger value="testing" className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Load Testing
          </TabsTrigger>
        </TabsList>

        <TabsContent value="suggestions" className="space-y-4">
          <div className="grid gap-4">
            {optimizationSuggestions.map((suggestion, index) => (
              <Card key={index} className="border border-border">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{suggestion.title}</CardTitle>
                    {getPriorityBadge(suggestion.priority)}
                  </div>
                  <CardDescription>{suggestion.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Alert>
                    <TrendingUp className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Impact:</strong> {suggestion.impact}
                    </AlertDescription>
                  </Alert>
                  
                  <div>
                    <h4 className="font-medium text-foreground mb-2">Implementation Steps:</h4>
                    <ul className="space-y-1">
                      {suggestion.implementation.map((step, stepIndex) => (
                        <li key={stepIndex} className="text-sm text-muted-foreground flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                          {step}
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="metrics" className="space-y-4">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="text-muted-foreground mt-2">Loading performance metrics...</p>
            </div>
          ) : metrics.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">No metrics available</h3>
                <p className="text-muted-foreground mb-4">
                  Run a performance test to see detailed metrics.
                </p>
                <Button onClick={runPerformanceTest} disabled={runningTest}>
                  Run Performance Test
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {metrics.map((metric) => (
                <Card key={metric.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="capitalize">
                        {metric.check_type.replace(/_/g, ' ')}
                      </CardTitle>
                      <Badge variant={metric.status === 'passed' ? 'default' : 'destructive'}>
                        {metric.status}
                      </Badge>
                    </div>
                    <CardDescription>
                      Response time: {metric.response_time_ms}ms | 
                      Checked: {new Date(metric.checked_at).toLocaleString()}
                    </CardDescription>
                  </CardHeader>
                  {metric.metadata && (
                    <CardContent>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        {Object.entries(metric.metadata).map(([key, value]) => (
                          <div key={key}>
                            <span className="font-medium text-muted-foreground capitalize">
                              {key.replace(/_/g, ' ')}:
                            </span>
                            <span className="ml-2 text-foreground">
                              {typeof value === 'object' ? JSON.stringify(value) : String(value)}
                            </span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="testing" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Load Testing Controls</CardTitle>
              <CardDescription>
                Run performance tests to identify bottlenecks and optimization opportunities
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  Load testing will simulate real user traffic. Run during low-traffic periods.
                </AlertDescription>
              </Alert>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Button 
                  onClick={runPerformanceTest} 
                  disabled={runningTest}
                  variant="outline"
                  className="w-full"
                >
                  {runningTest ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary mr-2"></div>
                      Running Test...
                    </>
                  ) : (
                    <>
                      <Zap className="h-4 w-4 mr-2" />
                      Quick Test (25 users)
                    </>
                  )}
                </Button>
                
                <Button 
                  onClick={() => {
                    // Would implement stress test
                    toast.info('Stress testing feature coming soon');
                  }}
                  variant="outline"
                  className="w-full"
                >
                  <Database className="h-4 w-4 mr-2" />
                  Database Stress Test
                </Button>
                
                <Button 
                  onClick={() => {
                    // Would implement mobile test
                    toast.info('Mobile performance testing coming soon');
                  }}
                  variant="outline"
                  className="w-full"
                >
                  <Smartphone className="h-4 w-4 mr-2" />
                  Mobile Performance
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};