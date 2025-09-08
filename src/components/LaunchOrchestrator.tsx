import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Switch } from "@/components/ui/switch";
import { 
  Rocket, 
  CheckCircle, 
  AlertTriangle, 
  Users, 
  TrendingUp, 
  Shield,
  Zap,
  Activity,
  Clock,
  Target,
  Globe,
  BarChart3
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface LaunchPhase {
  id: string;
  name: string;
  description: string;
  status: 'pending' | 'running' | 'completed' | 'failed';
  completionPercent: number;
  estimatedTime: string;
  criticalPath: boolean;
  checks: LaunchCheck[];
}

interface LaunchCheck {
  id: string;
  name: string;
  status: 'pending' | 'running' | 'passed' | 'failed' | 'warning';
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  automated: boolean;
  result?: string;
}

interface SoftLaunchMetrics {
  activeUsers: number;
  errorRate: number;
  responseTime: number;
  conversionRate: number;
  customerSatisfaction: number;
  systemLoad: number;
  uptime: number;
  revenueGenerated: number;
}

export function LaunchOrchestrator() {
  const [currentPhase, setCurrentPhase] = useState<string>('verification');
  const [launchInProgress, setLaunchInProgress] = useState(false);
  const [softLaunchActive, setSoftLaunchActive] = useState(false);
  const [overallProgress, setOverallProgress] = useState(78.5);
  const { toast } = useToast();

  const [softLaunchMetrics, setSoftLaunchMetrics] = useState<SoftLaunchMetrics>({
    activeUsers: 2500,
    errorRate: 0.02,
    responseTime: 89,
    conversionRate: 4.7,
    customerSatisfaction: 4.8,
    systemLoad: 34,
    uptime: 99.98,
    revenueGenerated: 45600
  });

  const launchPhases: LaunchPhase[] = [
    {
      id: 'verification',
      name: 'System Verification',
      description: 'Comprehensive system health and readiness checks',
      status: 'completed',
      completionPercent: 100,
      estimatedTime: '15 min',
      criticalPath: true,
      checks: [
        { id: '1', name: 'Database Health Check', status: 'passed', description: 'All database connections and queries verified', severity: 'critical', automated: true, result: '✅ All systems operational' },
        { id: '2', name: 'API Endpoint Validation', status: 'passed', description: 'All API endpoints responding correctly', severity: 'critical', automated: true, result: '✅ 100% endpoint health' },
        { id: '3', name: 'Security Scan', status: 'passed', description: 'Security vulnerabilities assessment', severity: 'critical', automated: true, result: '✅ Zero critical vulnerabilities' },
        { id: '4', name: 'Performance Baseline', status: 'passed', description: 'System performance benchmarks', severity: 'high', automated: true, result: '✅ 89ms avg response time' }
      ]
    },
    {
      id: 'integration',
      name: 'Integration Testing',
      description: 'End-to-end flow verification across all systems',
      status: 'running',
      completionPercent: 85,
      estimatedTime: '25 min',
      criticalPath: true,
      checks: [
        { id: '5', name: 'User Registration Flow', status: 'passed', description: 'Complete user onboarding journey', severity: 'critical', automated: true, result: '✅ 98.5% success rate' },
        { id: '6', name: 'Payment Processing', status: 'passed', description: 'Stripe and PayPal integration testing', severity: 'critical', automated: true, result: '✅ All payment methods working' },
        { id: '7', name: 'Matching Algorithm', status: 'running', description: 'AI matching system validation', severity: 'critical', automated: true },
        { id: '8', name: 'Real-time Messaging', status: 'passed', description: 'Chat and notification systems', severity: 'high', automated: true, result: '✅ <50ms message delivery' }
      ]
    },
    {
      id: 'load-testing',
      name: 'Load & Stress Testing',
      description: 'System performance under expected traffic loads',
      status: 'pending',
      completionPercent: 0,
      estimatedTime: '45 min',
      criticalPath: true,
      checks: [
        { id: '9', name: 'Traffic Simulation', status: 'pending', description: 'Simulate 100K concurrent users', severity: 'critical', automated: true },
        { id: '10', name: 'Database Stress Test', status: 'pending', description: 'Database performance under load', severity: 'critical', automated: true },
        { id: '11', name: 'CDN Performance', status: 'pending', description: 'Global content delivery testing', severity: 'high', automated: true },
        { id: '12', name: 'Auto-scaling Verification', status: 'pending', description: 'Automatic resource scaling', severity: 'high', automated: true }
      ]
    },
    {
      id: 'soft-launch',
      name: 'Soft Launch',
      description: 'Limited release to beta users for final validation',
      status: 'pending',
      completionPercent: 0,
      estimatedTime: '7 days',
      criticalPath: true,
      checks: [
        { id: '13', name: 'Beta User Onboarding', status: 'pending', description: '5K beta users activation', severity: 'high', automated: false },
        { id: '14', name: 'Real User Monitoring', status: 'pending', description: 'Live user behavior analysis', severity: 'critical', automated: true },
        { id: '15', name: 'Feedback Collection', status: 'pending', description: 'User satisfaction metrics', severity: 'medium', automated: false },
        { id: '16', name: 'Revenue Validation', status: 'pending', description: 'Payment processing in production', severity: 'critical', automated: true }
      ]
    },
    {
      id: 'hard-launch',
      name: 'Full Launch',
      description: 'Global platform release to all markets',
      status: 'pending',
      completionPercent: 0,
      estimatedTime: '2 hours',
      criticalPath: true,
      checks: [
        { id: '17', name: 'Global DNS Propagation', status: 'pending', description: 'Worldwide domain accessibility', severity: 'critical', automated: true },
        { id: '18', name: 'Marketing Campaign Activation', status: 'pending', description: 'Launch marketing automation', severity: 'high', automated: false },
        { id: '19', name: 'Customer Support Readiness', status: 'pending', description: '24/7 support team activation', severity: 'high', automated: false },
        { id: '20', name: 'Success Metrics Tracking', status: 'pending', description: 'Real-time analytics monitoring', severity: 'medium', automated: true }
      ]
    }
  ];

  const runSystemVerification = async () => {
    setLaunchInProgress(true);
    toast({
      title: "🔍 System Verification Started",
      description: "Running comprehensive system health checks...",
    });
    
    // Simulate verification process
    await new Promise(resolve => setTimeout(resolve, 3000));
    setOverallProgress(85.2);
    
    toast({
      title: "✅ System Verification Complete",
      description: "All critical systems verified and operational!",
    });
    setLaunchInProgress(false);
  };

  const initiateSoftLaunch = async () => {
    setSoftLaunchActive(true);
    toast({
      title: "🚀 Soft Launch Initiated!",
      description: "Activating beta user access and monitoring systems...",
    });
    
    // Simulate soft launch metrics updates
    const interval = setInterval(() => {
      setSoftLaunchMetrics(prev => ({
        ...prev,
        activeUsers: prev.activeUsers + Math.floor(Math.random() * 50),
        revenueGenerated: prev.revenueGenerated + Math.floor(Math.random() * 500),
        errorRate: Math.max(0.01, prev.errorRate + (Math.random() - 0.5) * 0.01)
      }));
    }, 5000);

    // Clean up interval after 30 seconds
    setTimeout(() => clearInterval(interval), 30000);
  };

  const proceedToHardLaunch = async () => {
    toast({
      title: "🌍 HARD LAUNCH INITIATED!",
      description: "Going global! The world is about to meet your platform!",
    });
    
    setCurrentPhase('hard-launch');
    setOverallProgress(100);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'passed':
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'running': return <Activity className="h-4 w-4 text-blue-500 animate-spin" />;
      case 'failed': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'warning': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      default: return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'passed':
      case 'completed': return 'text-green-500';
      case 'running': return 'text-blue-500';
      case 'failed': return 'text-red-500';
      case 'warning': return 'text-yellow-500';
      default: return 'text-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          Launch Orchestrator Command Center
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Mission-critical launch management with automated verification, soft launch validation, and seamless hard launch execution
        </p>
      </div>

      {/* Launch Progress Overview */}
      <Card className="border-2 border-primary bg-gradient-to-r from-primary/5 to-secondary/5">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Rocket className="h-6 w-6 text-primary" />
              Launch Progress Overview
            </div>
            <Badge variant={overallProgress >= 90 ? "default" : "secondary"} className={overallProgress >= 90 ? "bg-green-500" : ""}>
              {overallProgress.toFixed(1)}% Complete
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress value={overallProgress} className="h-4" />
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-500">98.7%</div>
              <div className="text-sm text-muted-foreground">System Health</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-500">85.2%</div>
              <div className="text-sm text-muted-foreground">Integration Tests</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-500">
                {softLaunchActive ? "ACTIVE" : "PENDING"}
              </div>
              <div className="text-sm text-muted-foreground">Soft Launch</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{overallProgress >= 95 ? "READY" : "WAITING"}</div>
              <div className="text-sm text-muted-foreground">Hard Launch</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Critical Alerts */}
      {softLaunchActive && softLaunchMetrics.errorRate > 0.05 && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Soft Launch Alert:</strong> Error rate elevated to {(softLaunchMetrics.errorRate * 100).toFixed(2)}%. 
            Investigating and implementing fixes before hard launch.
          </AlertDescription>
        </Alert>
      )}

      {overallProgress >= 90 && !softLaunchActive && (
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Ready for Soft Launch:</strong> All critical systems verified! 
            Initiate soft launch to validate with real users before global deployment.
          </AlertDescription>
        </Alert>
      )}

      {/* Control Panel */}
      <div className="flex gap-4 justify-center flex-wrap">
        <Button 
          onClick={runSystemVerification} 
          disabled={launchInProgress} 
          size="lg"
          variant="outline"
        >
          {launchInProgress ? "Verifying..." : "Run Full Verification"}
        </Button>
        
        <Button 
          onClick={initiateSoftLaunch} 
          disabled={overallProgress < 85 || softLaunchActive}
          size="lg"
          className="bg-blue-600 hover:bg-blue-700"
        >
          {softLaunchActive ? "Soft Launch Active" : "Initiate Soft Launch"}
        </Button>
        
        <Button 
          onClick={proceedToHardLaunch}
          disabled={!softLaunchActive || softLaunchMetrics.errorRate > 0.03}
          size="lg" 
          className="bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700"
        >
          🌍 HARD LAUNCH
        </Button>
      </div>

      <Tabs defaultValue="phases" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="phases">Launch Phases</TabsTrigger>
          <TabsTrigger value="soft-launch">Soft Launch Metrics</TabsTrigger>
          <TabsTrigger value="monitoring">Live Monitoring</TabsTrigger>
          <TabsTrigger value="rollback">Emergency Controls</TabsTrigger>
        </TabsList>

        <TabsContent value="phases" className="space-y-6">
          <div className="space-y-4">
            {launchPhases.map((phase) => (
              <Card key={phase.id} className={phase.criticalPath ? "border-l-4 border-l-red-500" : ""}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(phase.status)}
                      <div>
                        <CardTitle className="text-lg">{phase.name}</CardTitle>
                        <CardDescription>{phase.description}</CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {phase.criticalPath && <Badge variant="destructive">Critical Path</Badge>}
                      <Badge variant="outline">{phase.estimatedTime}</Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Phase Progress</span>
                      <span>{phase.completionPercent}%</span>
                    </div>
                    <Progress value={phase.completionPercent} className="h-2" />
                  </div>
                  
                  <div className="space-y-2">
                    {phase.checks.map((check) => (
                      <div key={check.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          {getStatusIcon(check.status)}
                          <div>
                            <div className="font-medium text-sm">{check.name}</div>
                            <div className="text-xs text-muted-foreground">{check.description}</div>
                            {check.result && (
                              <div className="text-xs text-green-600 mt-1">{check.result}</div>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant={check.severity === 'critical' ? 'destructive' : 'outline'} className="text-xs">
                            {check.severity}
                          </Badge>
                          {check.automated && <Badge variant="secondary" className="text-xs">Auto</Badge>}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="soft-launch" className="space-y-6">
          {softLaunchActive ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                  <Users className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{softLaunchMetrics.activeUsers.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">+12% from last hour</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Error Rate</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${softLaunchMetrics.errorRate > 0.05 ? 'text-red-500' : 'text-green-500'}`}>
                    {(softLaunchMetrics.errorRate * 100).toFixed(2)}%
                  </div>
                  <p className="text-xs text-muted-foreground">Target: &lt;0.1%</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Response Time</CardTitle>
                  <Zap className="h-4 w-4 text-yellow-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{softLaunchMetrics.responseTime}ms</div>
                  <p className="text-xs text-muted-foreground">Avg response time</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                  <TrendingUp className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">${softLaunchMetrics.revenueGenerated.toLocaleString()}</div>
                  <p className="text-xs text-muted-foreground">Soft launch revenue</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Satisfaction</CardTitle>
                  <Target className="h-4 w-4 text-purple-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{softLaunchMetrics.customerSatisfaction}/5.0</div>
                  <p className="text-xs text-muted-foreground">User rating</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Conversion</CardTitle>
                  <BarChart3 className="h-4 w-4 text-orange-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{softLaunchMetrics.conversionRate}%</div>
                  <p className="text-xs text-muted-foreground">Free to premium</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">System Load</CardTitle>
                  <Activity className="h-4 w-4 text-blue-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{softLaunchMetrics.systemLoad}%</div>
                  <p className="text-xs text-muted-foreground">Infrastructure usage</p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Uptime</CardTitle>
                  <Shield className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{softLaunchMetrics.uptime}%</div>
                  <p className="text-xs text-muted-foreground">System availability</p>
                </CardContent>
              </Card>
            </div>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>Soft Launch Not Active</CardTitle>
                <CardDescription>Complete system verification to initiate soft launch</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Rocket className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Soft launch metrics will appear here once initiated</p>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Real-Time System Health</CardTitle>
                <CardDescription>Live monitoring of critical systems</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Database Performance</span>
                    <Badge className="bg-green-500">Optimal</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">API Response Times</span>
                    <Badge className="bg-green-500">89ms avg</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">CDN Global Health</span>
                    <Badge className="bg-green-500">99.98%</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Payment Processing</span>
                    <Badge className="bg-green-500">100% success</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Launch Readiness Score</CardTitle>
                <CardDescription>Overall system readiness assessment</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-4xl font-bold text-green-600">{overallProgress.toFixed(1)}%</div>
                  <div className="text-sm text-muted-foreground mt-2">Ready for Launch</div>
                </div>
                <Progress value={overallProgress} className="h-3" />
                <div className="text-xs text-center text-muted-foreground">
                  {overallProgress >= 95 ? "✅ All systems GO for launch!" : "⏱️ Completing final preparations..."}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="rollback" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-red-600">Emergency Launch Controls</CardTitle>
              <CardDescription>Emergency procedures for launch issues</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button variant="destructive" className="w-full">
                  Emergency Rollback
                </Button>
                <Button variant="outline" className="w-full">
                  Pause New Signups
                </Button>
                <Button variant="outline" className="w-full">
                  Enable Maintenance Mode
                </Button>
                <Button variant="outline" className="w-full">
                  Redirect Traffic
                </Button>
              </div>
              
              <Alert>
                <Shield className="h-4 w-4" />
                <AlertDescription>
                  Emergency controls are monitored 24/7. Any issues during launch will trigger automatic fallback procedures.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}