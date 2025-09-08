import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Bug, 
  TestTube, 
  Play, 
  Pause,
  RotateCcw,
  Clock,
  Users,
  Monitor,
  Smartphone,
  Globe,
  Zap,
  Shield,
  Database,
  Eye,
  MousePointer,
  Keyboard,
  Volume2,
  RefreshCw,
  Target,
  BarChart3
} from "lucide-react";

interface TestSuite {
  id: string;
  name: string;
  category: 'unit' | 'integration' | 'e2e' | 'performance' | 'security' | 'accessibility' | 'mobile' | 'cross_browser';
  status: 'pending' | 'running' | 'passed' | 'failed' | 'blocked';
  priority: 'critical' | 'high' | 'medium' | 'low';
  totalTests: number;
  passedTests: number;
  failedTests: number;
  skippedTests: number;
  duration: number;
  lastRun: string;
  environment: string;
  coverage: number;
}

interface BugReport {
  id: string;
  title: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  priority: 'p1' | 'p2' | 'p3' | 'p4';
  status: 'open' | 'in_progress' | 'resolved' | 'closed' | 'wont_fix';
  category: 'functionality' | 'ui_ux' | 'performance' | 'security' | 'compatibility' | 'accessibility';
  component: string;
  environment: string;
  assignee: string;
  reporter: string;
  created: string;
  updated: string;
  reproduced: boolean;
  description: string;
}

interface TestEnvironment {
  name: string;
  type: 'development' | 'staging' | 'production' | 'qa';
  status: 'healthy' | 'degraded' | 'down' | 'maintenance';
  url: string;
  lastDeployment: string;
  version: string;
  healthChecks: {
    database: boolean;
    api: boolean;
    frontend: boolean;
    cdn: boolean;
    authentication: boolean;
  };
}

interface AcceptanceCriteria {
  feature: string;
  criteria: string[];
  status: 'pending' | 'testing' | 'passed' | 'failed';
  tester: string;
  notes: string;
  evidence: string[];
}

export function LaunchQualityAssurance() {
  const [testSuites, setTestSuites] = useState<TestSuite[]>([
    {
      id: '1',
      name: 'Authentication System',
      category: 'integration',
      status: 'passed',
      priority: 'critical',
      totalTests: 45,
      passedTests: 45,
      failedTests: 0,
      skippedTests: 0,
      duration: 180,
      lastRun: '2024-02-01 09:30:00',
      environment: 'staging',
      coverage: 98
    },
    {
      id: '2',
      name: 'Matching Algorithm',
      category: 'unit',
      status: 'passed',
      priority: 'critical',
      totalTests: 127,
      passedTests: 125,
      failedTests: 2,
      skippedTests: 0,
      duration: 95,
      lastRun: '2024-02-01 08:45:00',
      environment: 'staging',
      coverage: 94
    },
    {
      id: '3',
      name: 'Payment Processing',
      category: 'e2e',
      status: 'failed',
      priority: 'critical',
      totalTests: 23,
      passedTests: 20,
      failedTests: 3,
      skippedTests: 0,
      duration: 340,
      lastRun: '2024-02-01 10:15:00',
      environment: 'staging',
      coverage: 87
    },
    {
      id: '4',
      name: 'Mobile App Performance',
      category: 'performance',
      status: 'running',
      priority: 'high',
      totalTests: 34,
      passedTests: 28,
      failedTests: 0,
      skippedTests: 6,
      duration: 0,
      lastRun: 'Running',
      environment: 'staging',
      coverage: 82
    },
    {
      id: '5',
      name: 'Cross-browser Compatibility',
      category: 'cross_browser',
      status: 'passed',
      priority: 'high',
      totalTests: 89,
      passedTests: 85,
      failedTests: 4,
      skippedTests: 0,
      duration: 420,
      lastRun: '2024-02-01 07:20:00',
      environment: 'staging',
      coverage: 95
    },
    {
      id: '6',
      name: 'Security Penetration Tests',
      category: 'security',
      status: 'pending',
      priority: 'critical',
      totalTests: 67,
      passedTests: 0,
      failedTests: 0,
      skippedTests: 67,
      duration: 0,
      lastRun: 'Never',
      environment: 'staging',
      coverage: 0
    },
    {
      id: '7',
      name: 'Accessibility Compliance',
      category: 'accessibility',
      status: 'passed',
      priority: 'high',
      totalTests: 156,
      passedTests: 142,
      failedTests: 14,
      skippedTests: 0,
      duration: 280,
      lastRun: '2024-01-31 16:45:00',
      environment: 'staging',
      coverage: 91
    }
  ]);

  const [bugs, setBugs] = useState<BugReport[]>([
    {
      id: 'BUG-001',
      title: 'Payment form validation fails on Safari',
      severity: 'high',
      priority: 'p1',
      status: 'in_progress',
      category: 'functionality',
      component: 'Payment System',
      environment: 'Production',
      assignee: 'Sarah Chen',
      reporter: 'QA Team',
      created: '2024-02-01',
      updated: '2024-02-01',
      reproduced: true,
      description: 'Credit card validation fails consistently on Safari 17+ when processing payments'
    },
    {
      id: 'BUG-002',
      title: 'Profile images not loading on slow connections',
      severity: 'medium',
      priority: 'p2',
      status: 'open',
      category: 'performance',
      component: 'Profile System',
      environment: 'Staging',
      assignee: 'Mike Johnson',
      reporter: 'User Testing',
      created: '2024-01-30',
      updated: '2024-02-01',
      reproduced: true,
      description: 'Profile images fail to load or load very slowly on connections under 2Mbps'
    },
    {
      id: 'BUG-003',
      title: 'Screen reader announces incorrect match count',
      severity: 'high',
      priority: 'p1',
      status: 'resolved',
      category: 'accessibility',
      component: 'Matching System',
      environment: 'Staging',
      assignee: 'Alex Kim',
      reporter: 'Accessibility Tester',
      created: '2024-01-28',
      updated: '2024-02-01',
      reproduced: true,
      description: 'NVDA and JAWS announce wrong number of potential matches in discovery section'
    },
    {
      id: 'BUG-004',
      title: 'Chat messages not syncing across devices',
      severity: 'critical',
      priority: 'p1',
      status: 'open',
      category: 'functionality',
      component: 'Messaging System',
      environment: 'Production',
      assignee: 'David Rodriguez',
      reporter: 'Customer Support',
      created: '2024-02-01',
      updated: '2024-02-01',
      reproduced: false,
      description: 'Messages sent from mobile app not appearing in web app for some users'
    }
  ]);

  const [environments, setEnvironments] = useState<TestEnvironment[]>([
    {
      name: 'Development',
      type: 'development',
      status: 'healthy',
      url: 'https://dev.amorifyai.com',
      lastDeployment: '2024-02-01 11:30:00',
      version: 'v2.1.0-dev.42',
      healthChecks: {
        database: true,
        api: true,
        frontend: true,
        cdn: true,
        authentication: true
      }
    },
    {
      name: 'Staging',
      type: 'staging',
      status: 'healthy',
      url: 'https://staging.amorifyai.com',
      lastDeployment: '2024-02-01 09:15:00',
      version: 'v2.1.0-rc.3',
      healthChecks: {
        database: true,
        api: true,
        frontend: true,
        cdn: true,
        authentication: true
      }
    },
    {
      name: 'QA Environment',
      type: 'qa',
      status: 'degraded',
      url: 'https://qa.amorifyai.com',
      lastDeployment: '2024-01-31 15:22:00',
      version: 'v2.0.9',
      healthChecks: {
        database: true,
        api: false,
        frontend: true,
        cdn: true,
        authentication: true
      }
    },
    {
      name: 'Production',
      type: 'production',
      status: 'healthy',
      url: 'https://amorifyai.com',
      lastDeployment: '2024-01-29 14:00:00',
      version: 'v2.0.8',
      healthChecks: {
        database: true,
        api: true,
        frontend: true,
        cdn: true,
        authentication: true
      }
    }
  ]);

  const [acceptanceCriteria, setAcceptanceCriteria] = useState<AcceptanceCriteria[]>([
    {
      feature: 'User Registration Flow',
      criteria: [
        'User can create account with email and password',
        'Email verification process completes successfully',
        'Profile setup wizard guides through all required fields',
        'Age verification works for 18+ users',
        'Terms of service acceptance is recorded'
      ],
      status: 'passed',
      tester: 'QA Team Lead',
      notes: 'All criteria met. Ready for launch.',
      evidence: ['Test recordings', 'Screenshots', 'Logs']
    },
    {
      feature: 'Matching Algorithm',
      criteria: [
        'Algorithm generates relevant matches based on preferences',
        'Location-based filtering works within specified radius',
        'Age range filtering applied correctly',
        'Users can adjust matching preferences',
        'Daily match limits respected'
      ],
      status: 'testing',
      tester: 'Product Team',
      notes: 'Final testing of location accuracy in progress.',
      evidence: ['Algorithm outputs', 'User feedback']
    },
    {
      feature: 'Payment System',
      criteria: [
        'Credit card payments process successfully',
        'PayPal integration works correctly',
        'Subscription management functions properly',
        'Refund process works as expected',
        'PCI compliance maintained'
      ],
      status: 'failed',
      tester: 'QA Team',
      notes: 'Safari payment validation issue needs resolution.',
      evidence: ['Error logs', 'Browser testing results']
    },
    {
      feature: 'Accessibility Features',
      criteria: [
        'Screen readers can navigate all features',
        'Keyboard navigation works throughout app',
        'High contrast mode functions properly',
        'All images have descriptive alt text',
        'WCAG 2.1 AA compliance achieved'
      ],
      status: 'passed',
      tester: 'Accessibility Specialist',
      notes: 'Fully compliant with accessibility standards.',
      evidence: ['WAVE reports', 'Screen reader tests', 'Keyboard tests']
    }
  ]);

  const [isRunningTests, setIsRunningTests] = useState(false);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'passed':
      case 'resolved':
      case 'closed':
      case 'healthy':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'failed':
      case 'open':
      case 'critical':
      case 'down':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'running':
      case 'in_progress':
      case 'testing':
      case 'degraded':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'pending':
      case 'blocked':
      case 'maintenance':
        return <Clock className="w-4 h-4 text-gray-500" />;
      default:
        return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'passed':
      case 'resolved':
      case 'closed':
      case 'healthy':
        return 'bg-green-500/10 text-green-700 border-green-200';
      case 'failed':
      case 'open':
      case 'critical':
      case 'down':
        return 'bg-red-500/10 text-red-700 border-red-200';
      case 'running':
      case 'in_progress':
      case 'testing':
      case 'degraded':
        return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
      case 'pending':
      case 'blocked':
      case 'maintenance':
        return 'bg-gray-500/10 text-gray-700 border-gray-200';
      default:
        return 'bg-blue-500/10 text-blue-700 border-blue-200';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-500/10 text-red-700 border-red-200';
      case 'high':
        return 'bg-orange-500/10 text-orange-700 border-orange-200';
      case 'medium':
        return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
      case 'low':
        return 'bg-blue-500/10 text-blue-700 border-blue-200';
      default:
        return 'bg-gray-500/10 text-gray-700 border-gray-200';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'unit':
      case 'functionality':
        return <TestTube className="w-4 h-4" />;
      case 'integration':
        return <Zap className="w-4 h-4" />;
      case 'e2e':
        return <Monitor className="w-4 h-4" />;
      case 'performance':
        return <BarChart3 className="w-4 h-4" />;
      case 'security':
        return <Shield className="w-4 h-4" />;
      case 'accessibility':
        return <Eye className="w-4 h-4" />;
      case 'mobile':
        return <Smartphone className="w-4 h-4" />;
      case 'cross_browser':
        return <Globe className="w-4 h-4" />;
      case 'ui_ux':
        return <MousePointer className="w-4 h-4" />;
      case 'compatibility':
        return <Monitor className="w-4 h-4" />;
      default:
        return <Bug className="w-4 h-4" />;
    }
  };

  const runAllTests = async () => {
    setIsRunningTests(true);
    // Simulate test execution
    await new Promise(resolve => setTimeout(resolve, 3000));
    setIsRunningTests(false);
  };

  const getOverallTestPass = () => {
    const totalTests = testSuites.reduce((sum, suite) => sum + suite.totalTests, 0);
    const passedTests = testSuites.reduce((sum, suite) => sum + suite.passedTests, 0);
    return totalTests > 0 ? Math.round((passedTests / totalTests) * 100) : 0;
  };

  const getCriticalBugs = () => {
    return bugs.filter(bug => bug.severity === 'critical' && ['open', 'in_progress'].includes(bug.status)).length;
  };

  const getHealthyEnvironments = () => {
    return environments.filter(env => env.status === 'healthy').length;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold">Quality Assurance</h2>
          <p className="text-muted-foreground">
            Comprehensive testing, bug tracking, and quality validation for launch readiness
          </p>
        </div>
        <Button 
          onClick={runAllTests} 
          disabled={isRunningTests}
          className="flex items-center gap-2"
        >
          <Play className={`w-4 h-4 ${isRunningTests ? 'animate-spin' : ''}`} />
          Run All Tests
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Test Pass Rate</CardTitle>
            <TestTube className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getOverallTestPass()}%</div>
            <p className="text-xs text-muted-foreground">
              Overall test success rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Bugs</CardTitle>
            <Bug className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getCriticalBugs()}</div>
            <p className="text-xs text-muted-foreground">
              High-priority issues open
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Environments</CardTitle>
            <Monitor className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getHealthyEnvironments()}/{environments.length}</div>
            <p className="text-xs text-muted-foreground">
              Healthy test environments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Acceptance Tests</CardTitle>
            <Target className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {acceptanceCriteria.filter(ac => ac.status === 'passed').length}/{acceptanceCriteria.length}
            </div>
            <p className="text-xs text-muted-foreground">
              Features ready for launch
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="tests" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="tests">Test Suites</TabsTrigger>
          <TabsTrigger value="bugs">Bug Reports</TabsTrigger>
          <TabsTrigger value="environments">Environments</TabsTrigger>
          <TabsTrigger value="acceptance">Acceptance Tests</TabsTrigger>
          <TabsTrigger value="coverage">Coverage Report</TabsTrigger>
        </TabsList>

        <TabsContent value="tests">
          <div className="space-y-4">
            {testSuites.map(suite => (
              <Card key={suite.id}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      {getCategoryIcon(suite.category)}
                      <span>{suite.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getSeverityColor(suite.priority)}>
                        {suite.priority}
                      </Badge>
                      <Badge className={getStatusColor(suite.status)}>
                        {getStatusIcon(suite.status)}
                        {suite.status}
                      </Badge>
                    </div>
                  </CardTitle>
                  <CardDescription>
                    {suite.category} tests | {suite.environment} environment
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">{suite.passedTests}</div>
                      <div className="text-xs text-muted-foreground">Passed</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-red-600">{suite.failedTests}</div>
                      <div className="text-xs text-muted-foreground">Failed</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-gray-600">{suite.skippedTests}</div>
                      <div className="text-xs text-muted-foreground">Skipped</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{suite.coverage}%</div>
                      <div className="text-xs text-muted-foreground">Coverage</div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Test Progress</span>
                      <span>{suite.passedTests + suite.failedTests}/{suite.totalTests}</span>
                    </div>
                    <Progress 
                      value={((suite.passedTests + suite.failedTests) / suite.totalTests) * 100} 
                      className="h-2" 
                    />
                  </div>
                  
                  <div className="flex justify-between items-center mt-4 text-sm text-muted-foreground">
                    <span>Last run: {suite.lastRun}</span>
                    <span>Duration: {suite.duration > 0 ? `${suite.duration}s` : 'N/A'}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="bugs">
          <div className="space-y-4">
            {bugs.map(bug => (
              <Card key={bug.id}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{bug.id}</Badge>
                      <span>{bug.title}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getSeverityColor(bug.severity)}>
                        {bug.severity}
                      </Badge>
                      <Badge className={getStatusColor(bug.status)}>
                        {getStatusIcon(bug.status)}
                        {bug.status}
                      </Badge>
                    </div>
                  </CardTitle>
                  <CardDescription>
                    {bug.component} | {bug.environment} | Assigned to {bug.assignee}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm mb-4">{bug.description}</p>
                  
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <strong>Priority:</strong> {bug.priority}
                    </div>
                    <div>
                      <strong>Category:</strong> {bug.category}
                    </div>
                    <div>
                      <strong>Reporter:</strong> {bug.reporter}
                    </div>
                    <div>
                      <strong>Reproduced:</strong> {bug.reproduced ? 'Yes' : 'No'}
                    </div>
                    <div>
                      <strong>Created:</strong> {bug.created}
                    </div>
                    <div>
                      <strong>Updated:</strong> {bug.updated}
                    </div>
                    <div className="md:col-span-2">
                      <div className="flex items-center gap-2">
                        {getCategoryIcon(bug.category)}
                        <strong>Category:</strong> {bug.category}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="environments">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {environments.map(env => (
              <Card key={env.name}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <span>{env.name}</span>
                    <Badge className={getStatusColor(env.status)}>
                      {getStatusIcon(env.status)}
                      {env.status}
                    </Badge>
                  </CardTitle>
                  <CardDescription>
                    {env.type} | {env.version}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <strong className="text-sm">URL:</strong>
                    <div className="text-sm font-mono bg-muted p-2 rounded mt-1">{env.url}</div>
                  </div>
                  
                  <div>
                    <strong className="text-sm">Health Checks:</strong>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Database className="w-3 h-3" />
                        Database: {env.healthChecks.database ? 
                          <CheckCircle2 className="w-3 h-3 text-green-500" /> : 
                          <XCircle className="w-3 h-3 text-red-500" />
                        }
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Zap className="w-3 h-3" />
                        API: {env.healthChecks.api ? 
                          <CheckCircle2 className="w-3 h-3 text-green-500" /> : 
                          <XCircle className="w-3 h-3 text-red-500" />
                        }
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Monitor className="w-3 h-3" />
                        Frontend: {env.healthChecks.frontend ? 
                          <CheckCircle2 className="w-3 h-3 text-green-500" /> : 
                          <XCircle className="w-3 h-3 text-red-500" />
                        }
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Globe className="w-3 h-3" />
                        CDN: {env.healthChecks.cdn ? 
                          <CheckCircle2 className="w-3 h-3 text-green-500" /> : 
                          <XCircle className="w-3 h-3 text-red-500" />
                        }
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-sm text-muted-foreground">
                    Last deployment: {env.lastDeployment}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="acceptance">
          <div className="space-y-4">
            {acceptanceCriteria.map((ac, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <span>{ac.feature}</span>
                    <Badge className={getStatusColor(ac.status)}>
                      {getStatusIcon(ac.status)}
                      {ac.status}
                    </Badge>
                  </CardTitle>
                  <CardDescription>Tester: {ac.tester}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <strong className="text-sm">Acceptance Criteria:</strong>
                      <ul className="list-disc list-inside text-sm text-muted-foreground mt-2 space-y-1">
                        {ac.criteria.map((criterion, i) => (
                          <li key={i}>{criterion}</li>
                        ))}
                      </ul>
                    </div>
                    
                    {ac.notes && (
                      <div>
                        <strong className="text-sm">Notes:</strong>
                        <p className="text-sm text-muted-foreground mt-1">{ac.notes}</p>
                      </div>
                    )}
                    
                    {ac.evidence.length > 0 && (
                      <div>
                        <strong className="text-sm">Evidence:</strong>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {ac.evidence.map(evidence => (
                            <Badge key={evidence} variant="outline" className="text-xs">
                              {evidence}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="coverage">
          <Card>
            <CardHeader>
              <CardTitle>Test Coverage Report</CardTitle>
              <CardDescription>Code coverage analysis across all test categories</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-3xl font-bold text-green-600">94%</div>
                    <div className="text-sm text-muted-foreground">Overall Coverage</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-3xl font-bold text-blue-600">1,247</div>
                    <div className="text-sm text-muted-foreground">Lines Covered</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-3xl font-bold text-red-600">78</div>
                    <div className="text-sm text-muted-foreground">Lines Missing</div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Authentication Module</span>
                      <span>98%</span>
                    </div>
                    <Progress value={98} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Matching Algorithm</span>
                      <span>94%</span>
                    </div>
                    <Progress value={94} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Payment Processing</span>
                      <span>87%</span>
                    </div>
                    <Progress value={87} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Messaging System</span>
                      <span>91%</span>
                    </div>
                    <Progress value={91} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Profile Management</span>
                      <span>96%</span>
                    </div>
                    <Progress value={96} className="h-2" />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}