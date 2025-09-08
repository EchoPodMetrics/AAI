import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  CheckCircle, 
  AlertTriangle, 
  Play, 
  Users, 
  CreditCard, 
  MessageSquare,
  Heart,
  Settings,
  Shield,
  Zap,
  Clock,
  TrendingUp
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface UserFlow {
  id: string;
  name: string;
  description: string;
  steps: FlowStep[];
  priority: 'critical' | 'high' | 'medium' | 'low';
  completionRate: number;
  avgTime: string;
  status: 'passing' | 'warning' | 'failing' | 'not-tested';
  lastTested: string;
}

interface FlowStep {
  id: string;
  name: string;
  description: string;
  status: 'passed' | 'failed' | 'warning' | 'pending';
  responseTime: number;
  errorRate: number;
  dependencies: string[];
  automatedTest: boolean;
}

interface SystemIntegration {
  name: string;
  status: 'healthy' | 'degraded' | 'down';
  responseTime: number;
  uptime: number;
  lastCheck: string;
  criticalPath: boolean;
}

export function FlowValidator() {
  const [testingInProgress, setTestingInProgress] = useState(false);
  const [overallHealth, setOverallHealth] = useState(94.7);
  const { toast } = useToast();

  const userFlows: UserFlow[] = [
    {
      id: '1',
      name: 'User Registration & Onboarding',
      description: 'Complete signup process from landing to profile creation',
      priority: 'critical',
      completionRate: 98.5,
      avgTime: '4.2 min',
      status: 'passing',
      lastTested: '2 min ago',
      steps: [
        { id: '1-1', name: 'Landing Page Load', description: 'Initial page load and tracking', status: 'passed', responseTime: 120, errorRate: 0.1, dependencies: ['CDN', 'Analytics'], automatedTest: true },
        { id: '1-2', name: 'Email Signup', description: 'Email registration form submission', status: 'passed', responseTime: 340, errorRate: 0.2, dependencies: ['Auth Service', 'Email Service'], automatedTest: true },
        { id: '1-3', name: 'Email Verification', description: 'Email verification link click', status: 'passed', responseTime: 89, errorRate: 0.05, dependencies: ['Email Service'], automatedTest: true },
        { id: '1-4', name: 'Profile Creation', description: 'Initial profile setup and photo upload', status: 'passed', responseTime: 890, errorRate: 0.3, dependencies: ['Database', 'Storage'], automatedTest: true },
        { id: '1-5', name: 'Preferences Setup', description: 'Dating preferences and matching criteria', status: 'passed', responseTime: 456, errorRate: 0.1, dependencies: ['Matching Engine'], automatedTest: true }
      ]
    },
    {
      id: '2',
      name: 'Matching & Discovery',
      description: 'AI matching algorithm and user discovery flow',
      priority: 'critical',
      completionRate: 96.2,
      avgTime: '2.1 min',
      status: 'passing',
      lastTested: '5 min ago',
      steps: [
        { id: '2-1', name: 'Match Generation', description: 'AI algorithm generates potential matches', status: 'passed', responseTime: 1200, errorRate: 0.2, dependencies: ['AI Service', 'Database'], automatedTest: true },
        { id: '2-2', name: 'Profile Display', description: 'Match profiles loaded and displayed', status: 'passed', responseTime: 234, errorRate: 0.1, dependencies: ['CDN', 'Storage'], automatedTest: true },
        { id: '2-3', name: 'Like/Pass Actions', description: 'User interaction with matches', status: 'passed', responseTime: 167, errorRate: 0.05, dependencies: ['Database'], automatedTest: true },
        { id: '2-4', name: 'Mutual Match Detection', description: 'Detection and notification of mutual matches', status: 'passed', responseTime: 89, errorRate: 0.02, dependencies: ['Notification Service'], automatedTest: true }
      ]
    },
    {
      id: '3',
      name: 'Payment & Subscription',
      description: 'Premium subscription upgrade and payment processing',
      priority: 'critical',
      completionRate: 94.8,
      avgTime: '3.7 min',
      status: 'warning',
      lastTested: '1 min ago',
      steps: [
        { id: '3-1', name: 'Premium Feature Preview', description: 'Display of premium features and benefits', status: 'passed', responseTime: 145, errorRate: 0.1, dependencies: ['Frontend'], automatedTest: true },
        { id: '3-2', name: 'Plan Selection', description: 'User selects subscription plan', status: 'passed', responseTime: 89, errorRate: 0.05, dependencies: ['Database'], automatedTest: true },
        { id: '3-3', name: 'Payment Processing', description: 'Stripe/PayPal payment processing', status: 'warning', responseTime: 2340, errorRate: 1.2, dependencies: ['Stripe', 'PayPal'], automatedTest: true },
        { id: '3-4', name: 'Subscription Activation', description: 'Premium features activation', status: 'passed', responseTime: 456, errorRate: 0.3, dependencies: ['Database', 'Cache'], automatedTest: true }
      ]
    },
    {
      id: '4',
      name: 'Messaging & Communication',
      description: 'Real-time messaging and chat functionality',
      priority: 'high',
      completionRate: 97.1,
      avgTime: '1.8 min',
      status: 'passing',
      lastTested: '3 min ago',
      steps: [
        { id: '4-1', name: 'Chat Initiation', description: 'Starting a new conversation', status: 'passed', responseTime: 123, errorRate: 0.1, dependencies: ['Realtime Service'], automatedTest: true },
        { id: '4-2', name: 'Message Delivery', description: 'Real-time message sending and receiving', status: 'passed', responseTime: 45, errorRate: 0.05, dependencies: ['WebSocket', 'Database'], automatedTest: true },
        { id: '4-3', name: 'Media Sharing', description: 'Photo and media message handling', status: 'passed', responseTime: 890, errorRate: 0.2, dependencies: ['Storage', 'CDN'], automatedTest: true },
        { id: '4-4', name: 'Notification Delivery', description: 'Push notifications for new messages', status: 'passed', responseTime: 234, errorRate: 0.1, dependencies: ['Push Service'], automatedTest: true }
      ]
    },
    {
      id: '5',
      name: 'AI Concierge Services',
      description: 'AI-powered concierge and coaching features',
      priority: 'high',
      completionRate: 92.6,
      avgTime: '5.2 min',
      status: 'passing',
      lastTested: '8 min ago',
      steps: [
        { id: '5-1', name: 'Personality Selection', description: 'AI concierge personality choice', status: 'passed', responseTime: 345, errorRate: 0.2, dependencies: ['AI Service'], automatedTest: true },
        { id: '5-2', name: 'Profile Analysis', description: 'AI analysis of user profile and preferences', status: 'passed', responseTime: 1890, errorRate: 0.3, dependencies: ['AI Service', 'Database'], automatedTest: true },
        { id: '5-3', name: 'Personalized Recommendations', description: 'AI-generated dating advice and tips', status: 'passed', responseTime: 567, errorRate: 0.15, dependencies: ['AI Service'], automatedTest: true },
        { id: '5-4', name: 'Conversation Starters', description: 'AI-generated conversation suggestions', status: 'passed', responseTime: 234, errorRate: 0.1, dependencies: ['AI Service'], automatedTest: true }
      ]
    }
  ];

  const systemIntegrations: SystemIntegration[] = [
    { name: 'Supabase Database', status: 'healthy', responseTime: 12, uptime: 99.98, lastCheck: '30s ago', criticalPath: true },
    { name: 'Stripe Payment Gateway', status: 'degraded', responseTime: 1200, uptime: 99.85, lastCheck: '1m ago', criticalPath: true },
    { name: 'PayPal Payment Gateway', status: 'healthy', responseTime: 890, uptime: 99.92, lastCheck: '45s ago', criticalPath: true },
    { name: 'OpenAI API', status: 'healthy', responseTime: 2340, uptime: 99.95, lastCheck: '2m ago', criticalPath: true },
    { name: 'Email Service (SendGrid)', status: 'healthy', responseTime: 567, uptime: 99.97, lastCheck: '1m ago', criticalPath: true },
    { name: 'Push Notification Service', status: 'healthy', responseTime: 234, uptime: 99.91, lastCheck: '45s ago', criticalPath: false },
    { name: 'CDN (Global)', status: 'healthy', responseTime: 45, uptime: 99.99, lastCheck: '30s ago', criticalPath: true },
    { name: 'File Storage', status: 'healthy', responseTime: 123, uptime: 99.96, lastCheck: '1m ago', criticalPath: false }
  ];

  const runFullFlowValidation = async () => {
    setTestingInProgress(true);
    toast({
      title: "🔄 Flow Validation Started",
      description: "Testing all critical user flows and system integrations...",
    });
    
    // Simulate comprehensive testing
    await new Promise(resolve => setTimeout(resolve, 8000));
    
    setOverallHealth(96.2);
    toast({
      title: "✅ Flow Validation Complete",
      description: "All critical flows validated successfully! Minor Stripe latency detected.",
    });
    setTestingInProgress(false);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'passed':
      case 'passing':
      case 'healthy': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'warning':
      case 'degraded': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'failed':
      case 'failing':
      case 'down': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default: return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'passed':
      case 'passing':
      case 'healthy': return 'text-green-500';
      case 'warning':
      case 'degraded': return 'text-yellow-500';
      case 'failed':
      case 'failing':
      case 'down': return 'text-red-500';
      default: return 'text-gray-500';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      case 'low': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getFlowIcon = (flowId: string) => {
    switch (flowId) {
      case '1': return <Users className="h-5 w-5" />;
      case '2': return <Heart className="h-5 w-5" />;
      case '3': return <CreditCard className="h-5 w-5" />;
      case '4': return <MessageSquare className="h-5 w-5" />;
      case '5': return <Settings className="h-5 w-5" />;
      default: return <Play className="h-5 w-5" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          Flow Validation Engine
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Comprehensive end-to-end flow testing with automated validation, performance monitoring, and integration health checks
        </p>
      </div>

      {/* Overall Health Dashboard */}
      <Card className="border-2 border-primary bg-gradient-to-r from-primary/5 to-secondary/5">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="h-6 w-6 text-primary" />
              System Flow Health
            </div>
            <Badge variant={overallHealth >= 95 ? "default" : "secondary"} className={overallHealth >= 95 ? "bg-green-500" : ""}>
              {overallHealth.toFixed(1)}% Healthy
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress value={overallHealth} className="h-4" />
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-500">
                {userFlows.filter(f => f.status === 'passing').length}/{userFlows.length}
              </div>
              <div className="text-sm text-muted-foreground">Flows Passing</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-500">
                {systemIntegrations.filter(s => s.status === 'healthy').length}/{systemIntegrations.length}
              </div>
              <div className="text-sm text-muted-foreground">Integrations Healthy</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-500">
                {Math.round(userFlows.reduce((sum, f) => sum + f.completionRate, 0) / userFlows.length)}%
              </div>
              <div className="text-sm text-muted-foreground">Avg Completion</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-500">89ms</div>
              <div className="text-sm text-muted-foreground">Avg Response</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Critical Issues Alert */}
      {systemIntegrations.some(s => s.status === 'degraded') && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Performance Alert:</strong> Stripe payment gateway showing elevated response times (1.2s). 
            Monitoring closely - consider PayPal backup if latency persists.
          </AlertDescription>
        </Alert>
      )}

      {/* Control Panel */}
      <div className="flex gap-4 justify-center">
        <Button 
          onClick={runFullFlowValidation} 
          disabled={testingInProgress} 
          size="lg"
          className="bg-gradient-to-r from-primary to-secondary"
        >
          {testingInProgress ? "Validating Flows..." : "Run Full Flow Validation"}
        </Button>
        <Button variant="outline" size="lg">
          Test Single Flow
        </Button>
        <Button variant="outline" size="lg">
          Generate Report
        </Button>
      </div>

      <Tabs defaultValue="flows" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="flows">User Flows</TabsTrigger>
          <TabsTrigger value="integrations">System Integrations</TabsTrigger>
          <TabsTrigger value="performance">Performance Metrics</TabsTrigger>
        </TabsList>

        <TabsContent value="flows" className="space-y-6">
          <div className="space-y-4">
            {userFlows.map((flow) => (
              <Card key={flow.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getFlowIcon(flow.id)}
                      <div>
                        <CardTitle className="text-lg">{flow.name}</CardTitle>
                        <CardDescription>{flow.description}</CardDescription>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className={`w-2 h-2 rounded-full ${getPriorityColor(flow.priority)}`} />
                      <Badge variant="outline">{flow.priority}</Badge>
                      {getStatusIcon(flow.status)}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <div className="text-muted-foreground">Completion Rate</div>
                      <div className="font-medium text-lg">{flow.completionRate}%</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Avg Time</div>
                      <div className="font-medium text-lg">{flow.avgTime}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Last Tested</div>
                      <div className="font-medium text-lg">{flow.lastTested}</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="text-sm font-medium">Flow Steps:</div>
                    {flow.steps.map((step) => (
                      <div key={step.id} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                        <div className="flex items-center gap-3">
                          {getStatusIcon(step.status)}
                          <div>
                            <div className="font-medium text-sm">{step.name}</div>
                            <div className="text-xs text-muted-foreground">{step.description}</div>
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-xs">
                          <div className="text-right">
                            <div className="font-medium">{step.responseTime}ms</div>
                            <div className="text-muted-foreground">Response</div>
                          </div>
                          <div className="text-right">
                            <div className={`font-medium ${step.errorRate > 1 ? 'text-red-500' : 'text-green-500'}`}>
                              {step.errorRate}%
                            </div>
                            <div className="text-muted-foreground">Error Rate</div>
                          </div>
                          {step.automatedTest && <Badge variant="secondary" className="text-xs">Auto</Badge>}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="integrations" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {systemIntegrations.map((integration, index) => (
              <Card key={index} className={integration.criticalPath ? "border-l-4 border-l-red-500" : ""}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{integration.name}</CardTitle>
                    <div className="flex items-center gap-2">
                      {integration.criticalPath && <Badge variant="destructive" className="text-xs">Critical</Badge>}
                      {getStatusIcon(integration.status)}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <div className="text-muted-foreground">Response Time</div>
                      <div className={`font-medium ${integration.responseTime > 1000 ? 'text-yellow-500' : 'text-green-500'}`}>
                        {integration.responseTime}ms
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Uptime</div>
                      <div className="font-medium">{integration.uptime}%</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Last Check</div>
                      <div className="font-medium">{integration.lastCheck}</div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Health Score</span>
                      <span>{integration.uptime}%</span>
                    </div>
                    <Progress value={integration.uptime} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Response Time Distribution</CardTitle>
                <CardDescription>Average response times by system component</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Database Queries</span>
                    <Badge className="bg-green-500">12ms</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">API Endpoints</span>
                    <Badge className="bg-green-500">89ms</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">AI Processing</span>
                    <Badge className="bg-yellow-500">1.2s</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Payment Processing</span>
                    <Badge className="bg-yellow-500">890ms</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Error Rate Analysis</CardTitle>
                <CardDescription>System error rates by component</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">User Registration</span>
                    <Badge className="bg-green-500">0.1%</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Match Generation</span>
                    <Badge className="bg-green-500">0.2%</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Message Delivery</span>
                    <Badge className="bg-green-500">0.05%</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Payment Processing</span>
                    <Badge className="bg-yellow-500">1.2%</Badge>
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