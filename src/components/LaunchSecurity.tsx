import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Shield, 
  Lock, 
  AlertTriangle, 
  CheckCircle2, 
  Eye, 
  Activity,
  UserX,
  Globe,
  Database,
  Key,
  Scan,
  Zap,
  Clock,
  TrendingUp,
  RefreshCw,
  Bug,
  Users
} from "lucide-react";

interface SecurityThreat {
  id: string;
  type: 'brute_force' | 'sql_injection' | 'xss' | 'ddos' | 'malware' | 'phishing';
  severity: 'low' | 'medium' | 'high' | 'critical';
  source: string;
  count: number;
  blocked: boolean;
  timestamp: string;
  description: string;
}

interface SecurityMetric {
  id: string;
  name: string;
  value: number;
  unit: string;
  status: 'secure' | 'warning' | 'alert';
  trend: 'improving' | 'stable' | 'declining';
  description: string;
}

interface VulnerabilityCheck {
  component: string;
  status: 'passed' | 'warning' | 'failed';
  lastScan: string;
  issues: number;
  score: number;
  details: string;
}

export function LaunchSecurity() {
  const [threats, setThreats] = useState<SecurityThreat[]>([
    {
      id: '1',
      type: 'brute_force',
      severity: 'high',
      source: '192.168.1.100',
      count: 47,
      blocked: true,
      timestamp: '2 minutes ago',
      description: 'Multiple failed login attempts detected'
    },
    {
      id: '2',
      type: 'sql_injection',
      severity: 'critical',
      source: '10.0.0.45',
      count: 3,
      blocked: true,
      timestamp: '15 minutes ago',
      description: 'SQL injection attempt on user registration endpoint'
    },
    {
      id: '3',
      type: 'ddos',
      severity: 'medium',
      source: 'Multiple IPs',
      count: 234,
      blocked: true,
      timestamp: '1 hour ago',
      description: 'Distributed denial of service attack mitigated'
    },
    {
      id: '4',
      type: 'xss',
      severity: 'low',
      source: '172.16.0.23',
      count: 1,
      blocked: true,
      timestamp: '3 hours ago',
      description: 'Cross-site scripting attempt in message field'
    }
  ]);

  const [metrics, setMetrics] = useState<SecurityMetric[]>([
    {
      id: 'threats-blocked',
      name: 'Threats Blocked',
      value: 1247,
      unit: '',
      status: 'secure',
      trend: 'stable',
      description: 'Total security threats blocked today'
    },
    {
      id: 'vulnerability-score',
      name: 'Security Score',
      value: 95,
      unit: '%',
      status: 'secure',
      trend: 'improving',
      description: 'Overall security posture rating'
    },
    {
      id: 'failed-logins',
      name: 'Failed Logins',
      value: 23,
      unit: '',
      status: 'warning',
      trend: 'declining',
      description: 'Failed authentication attempts in last hour'
    },
    {
      id: 'ssl-grade',
      name: 'SSL Grade',
      value: 98,
      unit: '%',
      status: 'secure',
      trend: 'stable',
      description: 'SSL certificate and configuration quality'
    },
    {
      id: 'data-encryption',
      name: 'Data Encryption',
      value: 100,
      unit: '%',
      status: 'secure',
      trend: 'stable',
      description: 'Percentage of data encrypted at rest and in transit'
    },
    {
      id: 'access-violations',
      name: 'Access Violations',
      value: 5,
      unit: '',
      status: 'warning',
      trend: 'stable',
      description: 'Unauthorized access attempts detected'
    }
  ]);

  const [vulnerabilities, setVulnerabilities] = useState<VulnerabilityCheck[]>([
    {
      component: 'Web Application',
      status: 'passed',
      lastScan: '2 hours ago',
      issues: 0,
      score: 98,
      details: 'No critical vulnerabilities detected'
    },
    {
      component: 'API Gateway',
      status: 'passed',
      lastScan: '1 hour ago',
      issues: 1,
      score: 92,
      details: '1 low-priority issue found and patched'
    },
    {
      component: 'Database',
      status: 'passed',
      lastScan: '30 minutes ago',
      issues: 0,
      score: 100,
      details: 'All security configurations optimal'
    },
    {
      component: 'Authentication',
      status: 'warning',
      lastScan: '45 minutes ago',
      issues: 2,
      score: 87,
      details: '2 medium-priority configuration issues'
    },
    {
      component: 'File Storage',
      status: 'passed',
      lastScan: '1 hour ago',
      issues: 0,
      score: 95,
      details: 'Access controls properly configured'
    },
    {
      component: 'Third-party APIs',
      status: 'warning',
      lastScan: '3 hours ago',
      issues: 3,
      score: 82,
      details: 'Review API key rotation policies'
    }
  ]);

  const [isScanning, setIsScanning] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate real-time security updates
      if (Math.random() < 0.3) {
        const newThreat: SecurityThreat = {
          id: Date.now().toString(),
          type: ['brute_force', 'sql_injection', 'xss', 'ddos'][Math.floor(Math.random() * 4)] as any,
          severity: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as any,
          source: `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
          count: Math.floor(Math.random() * 10) + 1,
          blocked: true,
          timestamp: 'Just now',
          description: 'Automated security threat blocked'
        };
        setThreats(prev => [newThreat, ...prev.slice(0, 9)]);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  const getThreatIcon = (type: string) => {
    switch (type) {
      case 'brute_force':
        return <Key className="w-4 h-4" />;
      case 'sql_injection':
        return <Database className="w-4 h-4" />;
      case 'xss':
        return <Bug className="w-4 h-4" />;
      case 'ddos':
        return <Zap className="w-4 h-4" />;
      case 'malware':
        return <Shield className="w-4 h-4" />;
      case 'phishing':
        return <UserX className="w-4 h-4" />;
      default:
        return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low':
        return 'bg-blue-500/10 text-blue-700 border-blue-200';
      case 'medium':
        return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
      case 'high':
        return 'bg-orange-500/10 text-orange-700 border-orange-200';
      case 'critical':
        return 'bg-red-500/10 text-red-700 border-red-200';
      default:
        return 'bg-gray-500/10 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'secure':
      case 'passed':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'alert':
      case 'failed':
        return <AlertTriangle className="w-4 h-4 text-red-500" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving':
        return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'declining':
        return <TrendingUp className="w-4 h-4 text-red-500 rotate-180" />;
      case 'stable':
        return <Activity className="w-4 h-4 text-blue-500" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const runSecurityScan = async () => {
    setIsScanning(true);
    // Simulate security scan
    await new Promise(resolve => setTimeout(resolve, 3000));
    setIsScanning(false);
  };

  const getOverallSecurityScore = () => {
    const passedCount = vulnerabilities.filter(v => v.status === 'passed').length;
    const totalCount = vulnerabilities.length;
    return Math.round((passedCount / totalCount) * 100);
  };

  const getTotalThreatsBlocked = () => {
    return threats.filter(t => t.blocked).length;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold">Launch Security Center</h2>
          <p className="text-muted-foreground">
            Real-time security monitoring and threat detection during launch
          </p>
        </div>
        <Button 
          onClick={runSecurityScan} 
          disabled={isScanning}
          className="flex items-center gap-2"
        >
          <Scan className={`w-4 h-4 ${isScanning ? 'animate-spin' : ''}`} />
          Security Scan
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Security Score</CardTitle>
            <Shield className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getOverallSecurityScore()}%</div>
            <p className="text-xs text-muted-foreground">
              Overall security posture
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Threats Blocked</CardTitle>
            <Eye className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getTotalThreatsBlocked()}</div>
            <p className="text-xs text-muted-foreground">
              Security incidents prevented
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Monitoring</CardTitle>
            <Activity className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24/7</div>
            <p className="text-xs text-muted-foreground">
              Continuous threat detection
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last Scan</CardTitle>
            <Clock className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2h</div>
            <p className="text-xs text-muted-foreground">
              Vulnerability assessment
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="threats" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="threats">Live Threats</TabsTrigger>
          <TabsTrigger value="metrics">Security Metrics</TabsTrigger>
          <TabsTrigger value="vulnerabilities">Vulnerability Scan</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
        </TabsList>

        <TabsContent value="threats">
          <Card>
            <CardHeader>
              <CardTitle>Real-time Security Threats</CardTitle>
              <CardDescription>Live monitoring of security incidents and blocked attacks</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {threats.map(threat => (
                  <div key={threat.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="flex items-center gap-2">
                        {getThreatIcon(threat.type)}
                        <span className="font-medium capitalize">{threat.type.replace('_', ' ')}</span>
                      </div>
                      <Badge className={getSeverityColor(threat.severity)}>
                        {threat.severity}
                      </Badge>
                      {threat.blocked && (
                        <Badge className="bg-green-500/10 text-green-700 border-green-200">
                          <Shield className="w-3 h-3 mr-1" />
                          Blocked
                        </Badge>
                      )}
                    </div>
                    <div className="text-right">
                      <div className="flex items-center gap-2">
                        <span className="text-sm">Count: {threat.count}</span>
                        <span className="text-sm text-muted-foreground">from {threat.source}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">{threat.timestamp}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="metrics">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {metrics.map(metric => (
              <Card key={metric.id}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <span>{metric.name}</span>
                    <div className="flex items-center gap-2">
                      {getTrendIcon(metric.trend)}
                      {getStatusIcon(metric.status)}
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-3xl font-bold">
                    {metric.value.toLocaleString()}{metric.unit}
                  </div>
                  <Progress 
                    value={metric.status === 'secure' ? 100 : metric.status === 'warning' ? 70 : 30} 
                    className="h-2" 
                  />
                  <p className="text-sm text-muted-foreground">{metric.description}</p>
                  <Badge className={
                    metric.status === 'secure' ? 'bg-green-500/10 text-green-700 border-green-200' :
                    metric.status === 'warning' ? 'bg-yellow-500/10 text-yellow-700 border-yellow-200' :
                    'bg-red-500/10 text-red-700 border-red-200'
                  }>
                    {metric.status}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="vulnerabilities">
          <div className="space-y-4">
            {vulnerabilities.map(vuln => (
              <Card key={vuln.component}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <span>{vuln.component}</span>
                    <div className="flex items-center gap-2">
                      <Badge className={
                        vuln.status === 'passed' ? 'bg-green-500/10 text-green-700 border-green-200' :
                        vuln.status === 'warning' ? 'bg-yellow-500/10 text-yellow-700 border-yellow-200' :
                        'bg-red-500/10 text-red-700 border-red-200'
                      }>
                        {getStatusIcon(vuln.status)}
                        {vuln.status}
                      </Badge>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Security Score</p>
                      <div className="text-2xl font-bold">{vuln.score}%</div>
                      <Progress value={vuln.score} className="h-2 mt-2" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Issues Found</p>
                      <div className="text-2xl font-bold">{vuln.issues}</div>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Last Scan</p>
                      <div className="text-sm font-medium">{vuln.lastScan}</div>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t">
                    <p className="text-sm">{vuln.details}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="compliance">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Security Compliance Status</CardTitle>
                <CardDescription>Adherence to security standards and regulations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-green-500/10 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                      <div>
                        <h4 className="font-medium">GDPR Compliance</h4>
                        <p className="text-sm text-muted-foreground">Data protection regulations</p>
                      </div>
                    </div>
                    <Badge className="bg-green-500/10 text-green-700 border-green-200">
                      Compliant
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-green-500/10 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                      <div>
                        <h4 className="font-medium">SSL/TLS Configuration</h4>
                        <p className="text-sm text-muted-foreground">Encryption standards</p>
                      </div>
                    </div>
                    <Badge className="bg-green-500/10 text-green-700 border-green-200">
                      A+ Grade
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-green-500/10 border border-green-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <CheckCircle2 className="w-5 h-5 text-green-600" />
                      <div>
                        <h4 className="font-medium">Data Encryption</h4>
                        <p className="text-sm text-muted-foreground">At rest and in transit</p>
                      </div>
                    </div>
                    <Badge className="bg-green-500/10 text-green-700 border-green-200">
                      AES-256
                    </Badge>
                  </div>

                  <div className="flex items-center justify-between p-3 bg-yellow-500/10 border border-yellow-200 rounded-lg">
                    <div className="flex items-center gap-3">
                      <AlertTriangle className="w-5 h-5 text-yellow-600" />
                      <div>
                        <h4 className="font-medium">Access Control Review</h4>
                        <p className="text-sm text-muted-foreground">User permissions audit</p>
                      </div>
                    </div>
                    <Badge className="bg-yellow-500/10 text-yellow-700 border-yellow-200">
                      Due Soon
                    </Badge>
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