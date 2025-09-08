import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Shield, 
  Lock, 
  Eye, 
  AlertTriangle, 
  CheckCircle, 
  Zap,
  Globe,
  Key,
  Fingerprint,
  Cpu,
  Activity,
  Server
} from 'lucide-react';

export function EnterpriseSecurityCenter() {
  const [securityScore, setSecurityScore] = useState(97.8);
  const [threatsBlocked, setThreatsBlocked] = useState(15847);

  const securityMetrics = [
    { label: 'Security Score', value: `${securityScore}%`, icon: <Shield className="h-5 w-5" />, change: '+2.1%' },
    { label: 'Threats Blocked (24h)', value: threatsBlocked.toLocaleString(), icon: <AlertTriangle className="h-5 w-5" />, change: '-15%' },
    { label: 'Zero Trust Score', value: '98.4%', icon: <Lock className="h-5 w-5" />, change: '+1.2%' },
    { label: 'Compliance Level', value: '100%', icon: <CheckCircle className="h-5 w-5" />, change: 'Stable' },
  ];

  const securityLayers = [
    { 
      layer: 'Perimeter Security', 
      status: 'active', 
      strength: 98, 
      threats: 3247,
      description: 'WAF, DDoS protection, geo-blocking'
    },
    { 
      layer: 'Identity & Access', 
      status: 'active', 
      strength: 96, 
      threats: 1823,
      description: 'Multi-factor auth, SSO, privilege management'
    },
    { 
      layer: 'Application Security', 
      status: 'active', 
      strength: 94, 
      threats: 2156,
      description: 'Code scanning, API protection, input validation'
    },
    { 
      layer: 'Data Encryption', 
      status: 'active', 
      strength: 99, 
      threats: 0,
      description: 'AES-256, TLS 1.3, field-level encryption'
    },
    { 
      layer: 'Runtime Protection', 
      status: 'active', 
      strength: 92, 
      threats: 4234,
      description: 'Behavioral monitoring, anomaly detection'
    },
  ];

  const complianceStandards = [
    { standard: 'SOC 2 Type II', status: 'certified', expires: '2025-03-15', score: 100 },
    { standard: 'ISO 27001', status: 'certified', expires: '2025-06-20', score: 98 },
    { standard: 'GDPR', status: 'compliant', expires: 'Ongoing', score: 97 },
    { standard: 'CCPA', status: 'compliant', expires: 'Ongoing', score: 96 },
    { standard: 'HIPAA', status: 'ready', expires: 'Pending', score: 94 },
  ];

  const securityIncidents = [
    { 
      id: 'SEC-2024-001',
      severity: 'low',
      type: 'Brute Force Attack',
      status: 'resolved',
      time: '2m ago',
      impact: 'Blocked automatically'
    },
    { 
      id: 'SEC-2024-002',
      severity: 'medium',
      type: 'Suspicious Login Pattern',
      status: 'investigating',
      time: '14m ago',
      impact: 'Account temporarily locked'
    },
    { 
      id: 'SEC-2024-003',
      severity: 'low',
      type: 'Rate Limiting Triggered',
      status: 'resolved',
      time: '27m ago',
      impact: 'API access throttled'
    },
    { 
      id: 'SEC-2024-004',
      severity: 'high',
      type: 'SQL Injection Attempt',
      status: 'resolved',
      time: '1h ago',
      impact: 'WAF blocked, no data exposed'
    },
  ];

  const securityFeatures = [
    { 
      feature: 'AI Threat Detection', 
      enabled: true, 
      effectiveness: 97.2,
      description: 'Machine learning-based threat identification'
    },
    { 
      feature: 'Zero Trust Architecture', 
      enabled: true, 
      effectiveness: 94.8,
      description: 'Never trust, always verify access model'
    },
    { 
      feature: 'Behavioral Biometrics', 
      enabled: true, 
      effectiveness: 91.5,
      description: 'User behavior pattern authentication'
    },
    { 
      feature: 'Quantum-Safe Encryption', 
      enabled: true, 
      effectiveness: 99.1,
      description: 'Post-quantum cryptography implementation'
    },
    { 
      feature: 'Real-time Threat Intel', 
      enabled: true, 
      effectiveness: 95.7,
      description: 'Global threat intelligence feeds'
    },
  ];

  const vulnerabilityScans = [
    { scan: 'Infrastructure', lastRun: '2 hours ago', vulnerabilities: 0, status: 'clean' },
    { scan: 'Application Code', lastRun: '4 hours ago', vulnerabilities: 2, status: 'low-risk' },
    { scan: 'Dependencies', lastRun: '1 hour ago', vulnerabilities: 1, status: 'low-risk' },
    { scan: 'Configuration', lastRun: '30 minutes ago', vulnerabilities: 0, status: 'clean' },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Enterprise Security Command Center</h1>
        <p className="text-muted-foreground">Military-grade security infrastructure and threat protection</p>
      </div>

      {/* Security Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {securityMetrics.map((metric, index) => (
          <Card key={index} className="border-2 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{metric.label}</p>
                  <p className="text-2xl font-bold text-blue-600">{metric.value}</p>
                  <p className="text-xs text-blue-600">{metric.change}</p>
                </div>
                <div className="text-blue-600">{metric.icon}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="layers" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="layers">Security Layers</TabsTrigger>
          <TabsTrigger value="incidents">Incidents</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
          <TabsTrigger value="features">Features</TabsTrigger>
          <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
        </TabsList>

        <TabsContent value="layers" className="space-y-4">
          <div className="grid gap-4">
            {securityLayers.map((layer, index) => (
              <Card key={index}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Shield className="h-5 w-5" />
                      {layer.layer}
                    </CardTitle>
                    <Badge variant={layer.status === 'active' ? 'default' : 'secondary'}>
                      {layer.status}
                    </Badge>
                  </div>
                  <CardDescription>{layer.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Strength</p>
                      <p className="text-2xl font-bold">{layer.strength}%</p>
                      <Progress value={layer.strength} className="h-2 mt-1" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Threats Blocked</p>
                      <p className="text-2xl font-bold">{layer.threats.toLocaleString()}</p>
                    </div>
                    <div className="flex items-center justify-end">
                      <Button size="sm" variant="outline">
                        <Eye className="h-4 w-4 mr-2" />
                        Monitor
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="incidents" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Recent Security Incidents
              </CardTitle>
              <CardDescription>Real-time security event monitoring and response</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {securityIncidents.map((incident, index) => (
                  <Alert key={index} className={
                    incident.severity === 'high' ? 'border-red-200 bg-red-50' :
                    incident.severity === 'medium' ? 'border-yellow-200 bg-yellow-50' :
                    'border-green-200 bg-green-50'
                  }>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">{incident.type} - {incident.id}</p>
                        <p className="text-sm text-muted-foreground">{incident.impact}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge 
                          variant={
                            incident.severity === 'high' ? 'destructive' :
                            incident.severity === 'medium' ? 'default' : 'secondary'
                          }
                        >
                          {incident.severity}
                        </Badge>
                        <Badge variant="outline">{incident.status}</Badge>
                        <span className="text-xs text-muted-foreground">{incident.time}</span>
                      </div>
                    </AlertDescription>
                  </Alert>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-4">
          <div className="grid gap-4">
            {complianceStandards.map((standard, index) => (
              <Card key={index}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">{standard.standard}</h4>
                      <p className="text-sm text-muted-foreground">Expires: {standard.expires}</p>
                    </div>
                    <div className="text-center">
                      <Badge 
                        variant={standard.status === 'certified' || standard.status === 'compliant' ? 'default' : 'secondary'}
                      >
                        {standard.status}
                      </Badge>
                      <p className="text-sm font-bold mt-1">{standard.score}%</p>
                    </div>
                  </div>
                  <Progress value={standard.score} className="h-2 mt-2" />
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="features" className="space-y-4">
          <div className="grid gap-4">
            {securityFeatures.map((feature, index) => (
              <Card key={index}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Cpu className="h-5 w-5" />
                      {feature.feature}
                    </CardTitle>
                    <Badge variant={feature.enabled ? 'default' : 'secondary'}>
                      {feature.enabled ? 'Active' : 'Disabled'}
                    </Badge>
                  </div>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Effectiveness</p>
                      <p className="text-2xl font-bold">{feature.effectiveness}%</p>
                    </div>
                    <Progress value={feature.effectiveness} className="h-3 w-32" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Server className="h-5 w-5" />
                  Vulnerability Scans
                </CardTitle>
                <CardDescription>Automated security assessments</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {vulnerabilityScans.map((scan, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{scan.scan}</p>
                        <p className="text-sm text-muted-foreground">Last: {scan.lastRun}</p>
                      </div>
                      <div className="text-right">
                        <Badge 
                          variant={scan.status === 'clean' ? 'default' : 'secondary'}
                        >
                          {scan.vulnerabilities} vulnerabilities
                        </Badge>
                        <p className="text-xs text-muted-foreground mt-1">{scan.status}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Global Threat Intelligence
                </CardTitle>
                <CardDescription>Real-time security feeds</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    All systems secure. No critical threats detected in the last 24 hours.
                  </AlertDescription>
                </Alert>
                
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span className="text-sm">Threat Intel Feeds</span>
                    <span className="text-sm font-medium">47 active</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">IOCs Monitored</span>
                    <span className="text-sm font-medium">2.4M+</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Response Time</span>
                    <span className="text-sm font-medium">0.3 seconds</span>
                  </div>
                </div>

                <Button className="w-full" variant="outline">
                  <Zap className="h-4 w-4 mr-2" />
                  Run Security Scan
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}