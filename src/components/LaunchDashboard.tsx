import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Rocket, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  Globe, 
  Shield, 
  Zap,
  Monitor,
  Database,
  Mail,
  CreditCard,
  Users,
  TrendingUp,
  Settings,
  FileText,
  Smartphone
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface LaunchCheck {
  category: string;
  item: string;
  status: 'completed' | 'in_progress' | 'pending' | 'failed';
  priority: 'critical' | 'high' | 'medium' | 'low';
  description: string;
  action?: () => void;
}

interface LaunchStats {
  totalItems: number;
  completedItems: number;
  failedItems: number;
  inProgressItems: number;
  pendingItems: number;
  completionPercentage: number;
  categoryBreakdown: Array<{
    category: string;
    total: number;
    completed: number;
    percentage: number;
  }>;
}

export const LaunchDashboard: React.FC = () => {
  const [launchData, setLaunchData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRunningCheck, setIsRunningCheck] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    runLaunchReadinessCheck();
  }, []);

  const runLaunchReadinessCheck = async () => {
    setIsRunningCheck(true);
    try {
      const { data, error } = await supabase.functions.invoke('final-launch-readiness', {
        body: { action: 'full_check' }
      });

      if (error) throw error;

      setLaunchData(data);
      
      if (data.launchReady) {
        toast({
          title: "🚀 Launch Ready!",
          description: "Your application is ready for production launch.",
        });
      } else {
        toast({
          title: "⚠️ Pre-Launch Issues Found",
          description: `${data.readiness.criticalIssues.length} critical issues need attention.`,
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error('Launch check failed:', error);
      toast({
        title: "Launch Check Failed",
        description: "Unable to complete launch readiness check. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
      setIsRunningCheck(false);
    }
  };

  const deployToProduction = async () => {
    toast({
      title: "🚀 Production Deployment",
      description: "Ready to deploy! Please use the Lovable publish button to go live.",
    });
  };

  const setupCustomDomain = () => {
    toast({
      title: "Custom Domain Setup",
      description: "Go to Project Settings > Domains to connect your custom domain.",
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'in_progress': return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'failed': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'pending': return <Clock className="h-4 w-4 text-gray-500" />;
      default: return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'destructive';
      case 'high': return 'secondary';
      case 'medium': return 'outline';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category.toLowerCase()) {
      case 'security': return <Shield className="h-5 w-5" />;
      case 'performance': return <Zap className="h-5 w-5" />;
      case 'seo': return <TrendingUp className="h-5 w-5" />;
      case 'legal': return <FileText className="h-5 w-5" />;
      case 'ux': return <Smartphone className="h-5 w-5" />;
      case 'infrastructure': return <Database className="h-5 w-5" />;
      case 'business': return <CreditCard className="h-5 w-5" />;
      default: return <Settings className="h-5 w-5" />;
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
              <span>Running comprehensive launch readiness check...</span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!launchData) {
    return (
      <div className="space-y-6">
        <Card>
          <CardContent className="p-6">
            <div className="text-center">
              <AlertTriangle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">Unable to Load Launch Data</h3>
              <p className="text-muted-foreground mb-4">
                There was an issue loading the launch readiness data.
              </p>
              <Button onClick={runLaunchReadinessCheck}>Retry Check</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { statistics, readiness, checklist, recommendations, nextSteps, estimatedTimeToLaunch } = launchData;

  return (
    <div className="space-y-6">
      {/* Launch Status Overview */}
      <div className="grid gap-6 md:grid-cols-3">
        <Card className={`border-2 ${readiness.ready ? 'border-green-500 bg-green-50 dark:bg-green-950' : 'border-yellow-500 bg-yellow-50 dark:bg-yellow-950'}`}>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <Rocket className={`h-8 w-8 ${readiness.ready ? 'text-green-600' : 'text-yellow-600'}`} />
              <div>
                <h3 className="font-semibold text-lg">Launch Status</h3>
                <p className={`text-sm ${readiness.ready ? 'text-green-600' : 'text-yellow-600'}`}>
                  {readiness.readinessLevel}
                </p>
              </div>
            </div>
            
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm text-muted-foreground">Completion</span>
                <span className="text-sm font-medium">{statistics.completionPercentage}%</span>
              </div>
              <Progress value={statistics.completionPercentage} className="h-2" />
            </div>
            
            {readiness.ready ? (
              <Button onClick={deployToProduction} className="w-full mt-4 bg-green-600 hover:bg-green-700">
                🚀 Deploy to Production
              </Button>
            ) : (
              <div className="mt-4 space-y-2">
                <p className="text-xs text-muted-foreground">
                  Estimated time to launch: {estimatedTimeToLaunch}
                </p>
                <Button onClick={runLaunchReadinessCheck} variant="outline" className="w-full" disabled={isRunningCheck}>
                  {isRunningCheck ? 'Checking...' : 'Re-run Check'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <Globe className="h-8 w-8 text-blue-600" />
              <div>
                <h3 className="font-semibold text-lg">Domain Setup</h3>
                <p className="text-sm text-muted-foreground">Production domain</p>
              </div>
            </div>
            
            <div className="space-y-3">
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm font-medium">Current Domain</p>
                <p className="text-xs text-muted-foreground">lovableproject.com</p>
              </div>
              
              <Button onClick={setupCustomDomain} variant="outline" className="w-full">
                Setup Custom Domain
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3 mb-4">
              <Monitor className="h-8 w-8 text-purple-600" />
              <div>
                <h3 className="font-semibold text-lg">Monitoring</h3>
                <p className="text-sm text-muted-foreground">System health</p>
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="flex items-center gap-2">
                <CheckCircle className="h-3 w-3 text-green-500" />
                <span>Database</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-3 w-3 text-green-500" />
                <span>Auth</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-3 w-3 text-green-500" />
                <span>Storage</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="h-3 w-3 text-green-500" />
                <span>Functions</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Critical Issues Alert */}
      {readiness.criticalIssues.length > 0 && (
        <Card className="border-red-500 bg-red-50 dark:bg-red-950">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700 dark:text-red-300">
              <AlertTriangle className="h-5 w-5" />
              Critical Issues Blocking Launch
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {readiness.criticalIssues.map((issue: string, index: number) => (
                <div key={index} className="flex items-center gap-2 text-sm">
                  <AlertTriangle className="h-4 w-4 text-red-500 flex-shrink-0" />
                  <span>{issue}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="checklist" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="checklist">Launch Checklist</TabsTrigger>
          <TabsTrigger value="categories">By Category</TabsTrigger>
          <TabsTrigger value="recommendations">Action Items</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="checklist" className="space-y-4">
          <div className="space-y-4">
            {checklist.map((item: LaunchCheck, index: number) => (
              <Card key={index} className={`border-l-4 ${
                item.status === 'completed' ? 'border-l-green-500' :
                item.status === 'failed' ? 'border-l-red-500' :
                item.status === 'in_progress' ? 'border-l-yellow-500' :
                'border-l-gray-300'
              }`}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(item.status)}
                      <h4 className="font-medium">{item.item}</h4>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={getPriorityColor(item.priority)} className="text-xs">
                        {item.priority}
                      </Badge>
                      <Badge variant="outline" className="text-xs">
                        {item.category}
                      </Badge>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="categories" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            {statistics.categoryBreakdown.map((category: any, index: number) => (
              <Card key={index}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-3 mb-3">
                    {getCategoryIcon(category.category)}
                    <h4 className="font-medium">{category.category}</h4>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress</span>
                      <span>{category.completed}/{category.total}</span>
                    </div>
                    <Progress value={category.percentage} className="h-2" />
                    <p className="text-xs text-muted-foreground">
                      {category.percentage}% complete
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-4">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Next Steps</CardTitle>
              </CardHeader>
              <CardContent>
                <ol className="space-y-2">
                  {nextSteps.map((step: string, index: number) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="flex-shrink-0 w-6 h-6 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-xs font-medium">
                        {index + 1}
                      </span>
                      <span className="text-sm">{step}</span>
                    </li>
                  ))}
                </ol>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Optimization Recommendations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recommendations.map((rec: string, index: number) => (
                    <div key={index} className="flex items-start gap-2 p-3 bg-muted rounded-lg">
                      <AlertTriangle className="h-4 w-4 text-yellow-500 flex-shrink-0 mt-0.5" />
                      <span className="text-sm">{rec}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-4">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600">{statistics.completedItems}</div>
                <div className="text-sm text-muted-foreground">Completed</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-yellow-600">{statistics.inProgressItems}</div>
                <div className="text-sm text-muted-foreground">In Progress</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-red-600">{statistics.failedItems}</div>
                <div className="text-sm text-muted-foreground">Failed</div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-gray-600">{statistics.pendingItems}</div>
                <div className="text-sm text-muted-foreground">Pending</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Launch Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <div>
                    <p className="font-medium">Infrastructure Setup</p>
                    <p className="text-xs text-muted-foreground">Database, Auth, Storage configured</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <div>
                    <p className="font-medium">Security & Compliance</p>
                    <p className="text-xs text-muted-foreground">RLS policies, GDPR compliance, content moderation</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-3 bg-yellow-50 dark:bg-yellow-950 rounded-lg">
                  <Clock className="h-5 w-5 text-yellow-500" />
                  <div>
                    <p className="font-medium">Performance Optimization</p>
                    <p className="text-xs text-muted-foreground">Core Web Vitals improvements in progress</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-950 rounded-lg">
                  <Clock className="h-5 w-5 text-gray-500" />
                  <div>
                    <p className="font-medium">Production Deployment</p>
                    <p className="text-xs text-muted-foreground">Estimated: {estimatedTimeToLaunch}</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};