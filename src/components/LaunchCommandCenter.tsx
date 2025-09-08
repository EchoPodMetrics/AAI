import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Rocket, 
  Shield, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Clock,
  Users,
  Globe,
  Zap,
  Activity,
  TrendingUp,
  Eye,
  Target,
  Settings,
  RefreshCw,
  Play,
  Pause,
  Square,
  BarChart3,
  Monitor,
  Database,
  Phone,
  MessageSquare,
  Scale,
  TestTube,
  Server,
  Cloud,
  Calendar,
  Star,
  Gauge,
  AlertCircle,
  CheckSquare,
  FileText,
  Headphones
} from "lucide-react";

interface SystemStatus {
  system: string;
  category: 'infrastructure' | 'security' | 'compliance' | 'support' | 'quality' | 'business';
  status: 'go' | 'no_go' | 'conditional' | 'unknown';
  score: number;
  criticalIssues: number;
  lastChecked: string;
  details: string;
  icon: string;
}

interface LaunchCriteria {
  id: string;
  category: string;
  requirement: string;
  status: 'met' | 'not_met' | 'partial' | 'pending';
  priority: 'must_have' | 'should_have' | 'nice_to_have';
  owner: string;
  deadline: string;
  evidence: string[];
  blockers: string[];
}

interface LaunchMetric {
  name: string;
  current: number;
  threshold: number;
  unit: string;
  status: 'pass' | 'fail' | 'warning';
  category: string;
  impact: 'high' | 'medium' | 'low';
}

interface LaunchDecision {
  timestamp: string;
  decision: 'go' | 'no_go' | 'conditional_go' | 'postpone';
  confidence: number;
  reasoning: string[];
  conditions: string[];
  approver: string;
  nextReview: string;
}

interface CountdownTimer {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
}

export function LaunchCommandCenter() {
  const [systemStatuses, setSystemStatuses] = useState<SystemStatus[]>([
    {
      system: 'Global Infrastructure',
      category: 'infrastructure',
      status: 'go',
      score: 94,
      criticalIssues: 0,
      lastChecked: '2 minutes ago',
      details: 'All regions healthy, auto-scaling active, CDN optimized',
      icon: 'server'
    },
    {
      system: 'Security & Privacy',
      category: 'security',
      status: 'go',
      score: 97,
      criticalIssues: 0,
      lastChecked: '5 minutes ago',
      details: 'All security scans passed, encryption active, monitoring operational',
      icon: 'shield'
    },
    {
      system: 'Legal & Compliance',
      category: 'compliance',
      status: 'conditional',
      score: 82,
      criticalIssues: 1,
      lastChecked: '1 hour ago',
      details: 'COPPA age verification pending final implementation',
      icon: 'scale'
    },
    {
      system: 'Quality Assurance',
      category: 'quality',
      status: 'go',
      score: 89,
      criticalIssues: 0,
      lastChecked: '30 minutes ago',
      details: 'Test pass rate 94%, critical bugs resolved, performance validated',
      icon: 'test-tube'
    },
    {
      system: 'Customer Support',
      category: 'support',
      status: 'go',
      score: 96,
      criticalIssues: 0,
      lastChecked: '10 minutes ago',
      details: '24/7 coverage active, knowledge base complete, escalation tested',
      icon: 'headphones'
    },
    {
      system: 'Accessibility Compliance',
      category: 'compliance',
      status: 'go',
      score: 95,
      criticalIssues: 0,
      lastChecked: '2 hours ago',
      details: 'WCAG 2.1 AA compliant, assistive tech tested, inclusive features active',
      icon: 'eye'
    },
    {
      system: 'Performance & Monitoring',
      category: 'infrastructure',
      status: 'go',
      score: 91,
      criticalIssues: 0,
      lastChecked: '1 minute ago',
      details: 'Response times optimal, monitoring active, alerts configured',
      icon: 'activity'
    },
    {
      system: 'Business Operations',
      category: 'business',
      status: 'go',
      score: 88,
      criticalIssues: 0,
      lastChecked: '15 minutes ago',
      details: 'Payment systems tested, analytics tracking, business metrics ready',
      icon: 'trending-up'
    }
  ]);

  const [launchCriteria, setLaunchCriteria] = useState<LaunchCriteria[]>([
    {
      id: '1',
      category: 'Security',
      requirement: 'All critical security vulnerabilities resolved',
      status: 'met',
      priority: 'must_have',
      owner: 'Security Team',
      deadline: '2024-02-01',
      evidence: ['Security audit report', 'Penetration test results', 'Vulnerability scan'],
      blockers: []
    },
    {
      id: '2',
      category: 'Compliance',
      requirement: 'GDPR compliance fully implemented',
      status: 'met',
      priority: 'must_have',
      owner: 'Legal Team',
      deadline: '2024-01-15',
      evidence: ['DPO appointment', 'Privacy impact assessment', 'Policy documentation'],
      blockers: []
    },
    {
      id: '3',
      category: 'Compliance',
      requirement: 'Age verification system operational',
      status: 'partial',
      priority: 'must_have',
      owner: 'Product Team',
      deadline: '2024-02-05',
      evidence: ['Technical specification', 'Initial testing'],
      blockers: ['COPPA compliance review pending', 'Third-party integration testing']
    },
    {
      id: '4',
      category: 'Infrastructure',
      requirement: '99.9% uptime SLA capability demonstrated',
      status: 'met',
      priority: 'must_have',
      owner: 'DevOps Team',
      deadline: '2024-01-30',
      evidence: ['Load testing results', 'Failover testing', 'SLA documentation'],
      blockers: []
    },
    {
      id: '5',
      category: 'Quality',
      requirement: '95% test coverage achieved',
      status: 'met',
      priority: 'should_have',
      owner: 'QA Team',
      deadline: '2024-02-01',
      evidence: ['Coverage reports', 'Test execution results'],
      blockers: []
    },
    {
      id: '6',
      category: 'Support',
      requirement: '24/7 customer support operational',
      status: 'met',
      priority: 'must_have',
      owner: 'Support Team',
      deadline: '2024-02-01',
      evidence: ['Staffing schedule', 'Training completion', 'Escalation testing'],
      blockers: []
    },
    {
      id: '7',
      category: 'Accessibility',
      requirement: 'WCAG 2.1 AA compliance verified',
      status: 'met',
      priority: 'must_have',
      owner: 'Accessibility Team',
      deadline: '2024-01-28',
      evidence: ['Accessibility audit', 'Screen reader testing', 'User validation'],
      blockers: []
    },
    {
      id: '8',
      category: 'Business',
      requirement: 'Payment processing fully tested',
      status: 'met',
      priority: 'must_have',
      owner: 'Finance Team',
      deadline: '2024-01-25',
      evidence: ['Payment gateway testing', 'Fraud detection validation', 'Refund processing'],
      blockers: []
    }
  ]);

  const [launchMetrics, setLaunchMetrics] = useState<LaunchMetric[]>([
    {
      name: 'System Uptime',
      current: 99.98,
      threshold: 99.9,
      unit: '%',
      status: 'pass',
      category: 'Infrastructure',
      impact: 'high'
    },
    {
      name: 'Response Time',
      current: 245,
      threshold: 500,
      unit: 'ms',
      status: 'pass',
      category: 'Performance',
      impact: 'high'
    },
    {
      name: 'Security Score',
      current: 97,
      threshold: 90,
      unit: '%',
      status: 'pass',
      category: 'Security',
      impact: 'high'
    },
    {
      name: 'Test Pass Rate',
      current: 94,
      threshold: 90,
      unit: '%',
      status: 'pass',
      category: 'Quality',
      impact: 'high'
    },
    {
      name: 'Support Response Time',
      current: 45,
      threshold: 60,
      unit: 's',
      status: 'pass',
      category: 'Support',
      impact: 'medium'
    },
    {
      name: 'Compliance Score',
      current: 82,
      threshold: 85,
      unit: '%',
      status: 'warning',
      category: 'Compliance',
      impact: 'high'
    },
    {
      name: 'Error Rate',
      current: 0.02,
      threshold: 0.1,
      unit: '%',
      status: 'pass',
      category: 'Quality',
      impact: 'medium'
    },
    {
      name: 'Accessibility Score',
      current: 95,
      threshold: 90,
      unit: '%',
      status: 'pass',
      category: 'Accessibility',
      impact: 'high'
    }
  ]);

  const [currentDecision, setCurrentDecision] = useState<LaunchDecision>({
    timestamp: '2024-02-01 14:30:00',
    decision: 'conditional_go',
    confidence: 85,
    reasoning: [
      'All critical infrastructure systems operational',
      'Security and privacy measures fully implemented',
      'Quality assurance targets exceeded',
      '24/7 support capabilities confirmed'
    ],
    conditions: [
      'Complete age verification system implementation',
      'Final COPPA compliance review approval',
      'Resolve remaining compliance gap to reach 85% threshold'
    ],
    approver: 'Launch Committee',
    nextReview: '2024-02-05 09:00:00'
  });

  const [countdown, setCountdown] = useState<CountdownTimer>({
    days: 4,
    hours: 9,
    minutes: 30,
    seconds: 15
  });

  const [isMonitoring, setIsMonitoring] = useState(true);

  useEffect(() => {
    if (!isMonitoring) return;

    const interval = setInterval(() => {
      // Update countdown
      setCountdown(prev => {
        let { days, hours, minutes, seconds } = prev;
        
        if (seconds > 0) {
          seconds--;
        } else {
          seconds = 59;
          if (minutes > 0) {
            minutes--;
          } else {
            minutes = 59;
            if (hours > 0) {
              hours--;
            } else {
              hours = 23;
              if (days > 0) {
                days--;
              }
            }
          }
        }
        
        return { days, hours, minutes, seconds };
      });

      // Simulate real-time updates
      setSystemStatuses(prev => prev.map(system => ({
        ...system,
        score: Math.max(0, Math.min(100, system.score + (Math.random() - 0.5) * 2))
      })));
    }, 1000);

    return () => clearInterval(interval);
  }, [isMonitoring]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'go':
      case 'met':
      case 'pass':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'conditional':
      case 'partial':
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'no_go':
      case 'not_met':
      case 'fail':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'unknown':
      case 'pending':
        return <Clock className="w-4 h-4 text-gray-500" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'go':
      case 'met':
      case 'pass':
        return 'bg-green-500/10 text-green-700 border-green-200';
      case 'conditional':
      case 'partial':
      case 'warning':
        return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
      case 'no_go':
      case 'not_met':
      case 'fail':
        return 'bg-red-500/10 text-red-700 border-red-200';
      case 'unknown':
      case 'pending':
        return 'bg-gray-500/10 text-gray-700 border-gray-200';
      default:
        return 'bg-blue-500/10 text-blue-700 border-blue-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'must_have':
        return 'bg-red-500/10 text-red-700 border-red-200';
      case 'should_have':
        return 'bg-orange-500/10 text-orange-700 border-orange-200';
      case 'nice_to_have':
        return 'bg-blue-500/10 text-blue-700 border-blue-200';
      default:
        return 'bg-gray-500/10 text-gray-700 border-gray-200';
    }
  };

  const getOverallLaunchReadiness = () => {
    const totalScore = systemStatuses.reduce((sum, system) => sum + system.score, 0);
    return Math.round(totalScore / systemStatuses.length);
  };

  const getCriticalIssuesCount = () => {
    return systemStatuses.reduce((sum, system) => sum + system.criticalIssues, 0);
  };

  const getGoSystems = () => {
    return systemStatuses.filter(system => system.status === 'go').length;
  };

  const getMustHaveCriteria = () => {
    const mustHave = launchCriteria.filter(criteria => criteria.priority === 'must_have');
    const met = mustHave.filter(criteria => criteria.status === 'met');
    return { met: met.length, total: mustHave.length };
  };

  const getDecisionIcon = (decision: string) => {
    switch (decision) {
      case 'go':
        return <Rocket className="w-6 h-6 text-green-500" />;
      case 'conditional_go':
        return <AlertTriangle className="w-6 h-6 text-yellow-500" />;
      case 'no_go':
        return <XCircle className="w-6 h-6 text-red-500" />;
      case 'postpone':
        return <Clock className="w-6 h-6 text-blue-500" />;
      default:
        return <Target className="w-6 h-6" />;
    }
  };

  const formatCountdown = (time: CountdownTimer) => {
    return `${time.days}d ${time.hours.toString().padStart(2, '0')}h ${time.minutes.toString().padStart(2, '0')}m ${time.seconds.toString().padStart(2, '0')}s`;
  };

  const toggleMonitoring = () => {
    setIsMonitoring(!isMonitoring);
  };

  const initiateEmergencyStop = () => {
    setCurrentDecision(prev => ({
      ...prev,
      decision: 'no_go',
      timestamp: new Date().toISOString(),
      reasoning: ['Emergency stop initiated'],
      conditions: ['Resolve critical issues before proceeding']
    }));
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-3xl font-bold flex items-center gap-2">
            <Rocket className="w-8 h-8" />
            Launch Command Center
          </h2>
          <p className="text-muted-foreground">
            Unified launch readiness dashboard with real-time go/no-go decision making
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={toggleMonitoring} 
            variant={isMonitoring ? "destructive" : "default"}
            className="flex items-center gap-2"
          >
            {isMonitoring ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isMonitoring ? 'Pause' : 'Resume'} Monitoring
          </Button>
          <Button 
            onClick={initiateEmergencyStop}
            variant="destructive"
            className="flex items-center gap-2"
          >
            <Square className="w-4 h-4" />
            Emergency Stop
          </Button>
        </div>
      </div>

      {/* Critical Status Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Readiness</CardTitle>
            <Target className="w-4 h-4 text-primary" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{getOverallLaunchReadiness()}%</div>
            <Progress value={getOverallLaunchReadiness()} className="h-3 mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Status</CardTitle>
            <CheckSquare className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{getGoSystems()}/{systemStatuses.length}</div>
            <p className="text-xs text-muted-foreground">Systems ready</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Issues</CardTitle>
            <AlertCircle className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-red-500">{getCriticalIssuesCount()}</div>
            <p className="text-xs text-muted-foreground">Blocking issues</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Must-Have Criteria</CardTitle>
            <FileText className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">{getMustHaveCriteria().met}/{getMustHaveCriteria().total}</div>
            <p className="text-xs text-muted-foreground">Requirements met</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 border-blue-500/20">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Launch Countdown</CardTitle>
            <Clock className="w-4 h-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-lg font-bold font-mono">{formatCountdown(countdown)}</div>
            <p className="text-xs text-muted-foreground">Until scheduled launch</p>
          </CardContent>
        </Card>
      </div>

      {/* Launch Decision Status */}
      <Card className="border-2">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {getDecisionIcon(currentDecision.decision)}
            Launch Decision Status
            <Badge className={getStatusColor(currentDecision.decision)} variant="outline">
              {currentDecision.decision.replace('_', ' ').toUpperCase()}
            </Badge>
          </CardTitle>
          <CardDescription>
            Last updated: {currentDecision.timestamp} | Confidence: {currentDecision.confidence}% | Next review: {currentDecision.nextReview}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium mb-2">Reasoning:</h4>
              <ul className="space-y-1">
                {currentDecision.reasoning.map((reason, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm">
                    <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                    {reason}
                  </li>
                ))}
              </ul>
            </div>
            
            {currentDecision.conditions.length > 0 && (
              <div>
                <h4 className="font-medium mb-2">Conditions to Meet:</h4>
                <ul className="space-y-1">
                  {currentDecision.conditions.map((condition, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      <AlertTriangle className="w-4 h-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                      {condition}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
          
          <div className="mt-4 pt-4 border-t">
            <div className="flex justify-between items-center">
              <span className="text-sm text-muted-foreground">
                Approved by: {currentDecision.approver}
              </span>
              <Progress value={currentDecision.confidence} className="w-32 h-2" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="systems" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="systems">System Status</TabsTrigger>
          <TabsTrigger value="criteria">Launch Criteria</TabsTrigger>
          <TabsTrigger value="metrics">Real-time Metrics</TabsTrigger>
          <TabsTrigger value="timeline">Launch Timeline</TabsTrigger>
        </TabsList>

        <TabsContent value="systems">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {systemStatuses.map(system => (
              <Card key={system.system}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                        {system.icon === 'server' && <Server className="w-4 h-4" />}
                        {system.icon === 'shield' && <Shield className="w-4 h-4" />}
                        {system.icon === 'scale' && <Scale className="w-4 h-4" />}
                        {system.icon === 'test-tube' && <TestTube className="w-4 h-4" />}
                        {system.icon === 'headphones' && <Headphones className="w-4 h-4" />}
                        {system.icon === 'eye' && <Eye className="w-4 h-4" />}
                        {system.icon === 'activity' && <Activity className="w-4 h-4" />}
                        {system.icon === 'trending-up' && <TrendingUp className="w-4 h-4" />}
                      </div>
                      <span>{system.system}</span>
                    </div>
                    <Badge className={getStatusColor(system.status)}>
                      {getStatusIcon(system.status)}
                      {system.status.replace('_', ' ')}
                    </Badge>
                  </CardTitle>
                  <CardDescription className="capitalize">{system.category}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between text-sm mb-2">
                        <span>System Health Score</span>
                        <span className="font-medium">{Math.round(system.score)}%</span>
                      </div>
                      <Progress value={system.score} className="h-3" />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <strong>Critical Issues:</strong>
                        <div className={`font-medium ${system.criticalIssues > 0 ? 'text-red-600' : 'text-green-600'}`}>
                          {system.criticalIssues}
                        </div>
                      </div>
                      <div>
                        <strong>Last Checked:</strong>
                        <div>{system.lastChecked}</div>
                      </div>
                    </div>
                    
                    <div>
                      <strong className="text-sm">Details:</strong>
                      <p className="text-sm text-muted-foreground mt-1">{system.details}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="criteria">
          <div className="space-y-4">
            {launchCriteria.map(criteria => (
              <Card key={criteria.id}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <span>{criteria.requirement}</span>
                    <div className="flex items-center gap-2">
                      <Badge className={getPriorityColor(criteria.priority)}>
                        {criteria.priority.replace('_', ' ')}
                      </Badge>
                      <Badge className={getStatusColor(criteria.status)}>
                        {getStatusIcon(criteria.status)}
                        {criteria.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  </CardTitle>
                  <CardDescription>
                    {criteria.category} | Owner: {criteria.owner} | Deadline: {criteria.deadline}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {criteria.evidence.length > 0 && (
                      <div>
                        <strong className="text-sm">Evidence:</strong>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {criteria.evidence.map(evidence => (
                            <Badge key={evidence} variant="outline" className="text-xs">
                              <CheckCircle2 className="w-3 h-3 mr-1" />
                              {evidence}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {criteria.blockers.length > 0 && (
                      <div>
                        <strong className="text-sm">Blockers:</strong>
                        <ul className="list-disc list-inside text-sm text-red-600 mt-1">
                          {criteria.blockers.map((blocker, index) => (
                            <li key={index}>{blocker}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="metrics">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {launchMetrics.map(metric => (
              <Card key={metric.name}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <span className="text-sm">{metric.name}</span>
                    <Badge className={getStatusColor(metric.status)} variant="outline">
                      {getStatusIcon(metric.status)}
                      {metric.status}
                    </Badge>
                  </CardTitle>
                  <CardDescription className="capitalize">{metric.category}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-center">
                    <div className="text-2xl font-bold">
                      {typeof metric.current === 'number' ? metric.current.toFixed(metric.unit === '%' ? 1 : 0) : metric.current}
                      <span className="text-sm text-muted-foreground ml-1">{metric.unit}</span>
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Threshold: {metric.threshold}{metric.unit}
                    </div>
                  </div>
                  
                  <Progress 
                    value={metric.threshold > 0 ? Math.min((metric.current / metric.threshold) * 100, 100) : 0} 
                    className="h-2" 
                  />
                  
                  <Badge className={
                    metric.impact === 'high' ? 'bg-red-500/10 text-red-700 border-red-200' :
                    metric.impact === 'medium' ? 'bg-yellow-500/10 text-yellow-700 border-yellow-200' :
                    'bg-blue-500/10 text-blue-700 border-blue-200'
                  } variant="outline">
                    {metric.impact} impact
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="timeline">
          <Card>
            <CardHeader>
              <CardTitle>Launch Timeline & Milestones</CardTitle>
              <CardDescription>Critical path to launch with real-time progress tracking</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="relative">
                  <div className="absolute left-4 top-0 bottom-0 w-px bg-border"></div>
                  
                  <div className="space-y-6">
                    <div className="flex items-start gap-4">
                      <div className="w-8 h-8 rounded-full bg-green-500 flex items-center justify-center">
                        <CheckCircle2 className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <h4 className="font-medium">Pre-Launch Phase Complete</h4>
                        <p className="text-sm text-muted-foreground">All systems tested and verified</p>
                        <Badge variant="outline" className="mt-1">Completed</Badge>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-4">
                      <div className="w-8 h-8 rounded-full bg-yellow-500 flex items-center justify-center">
                        <Clock className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <h4 className="font-medium">Final Compliance Review</h4>
                        <p className="text-sm text-muted-foreground">COPPA age verification completion</p>
                        <Badge variant="outline" className="mt-1">In Progress</Badge>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-4">
                      <div className="w-8 h-8 rounded-full bg-blue-500 flex items-center justify-center">
                        <Target className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <h4 className="font-medium">Go/No-Go Decision</h4>
                        <p className="text-sm text-muted-foreground">Final launch approval committee meeting</p>
                        <Badge variant="outline" className="mt-1">February 5, 09:00</Badge>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-4">
                      <div className="w-8 h-8 rounded-full bg-purple-500 flex items-center justify-center">
                        <Rocket className="w-4 h-4 text-white" />
                      </div>
                      <div>
                        <h4 className="font-medium">Global Launch</h4>
                        <p className="text-sm text-muted-foreground">AmorifyAI goes live worldwide</p>
                        <Badge variant="outline" className="mt-1">February 5, 12:00</Badge>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-4">
                      <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center">
                        <Monitor className="w-4 h-4 text-gray-600" />
                      </div>
                      <div>
                        <h4 className="font-medium">Post-Launch Monitoring</h4>
                        <p className="text-sm text-muted-foreground">24/7 system monitoring and support</p>
                        <Badge variant="outline" className="mt-1">Ongoing</Badge>
                      </div>
                    </div>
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