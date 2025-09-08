import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Shield, 
  FileText, 
  Globe, 
  CheckCircle, 
  AlertTriangle, 
  Calendar,
  Users,
  Lock,
  Eye,
  Database
} from "lucide-react";

interface ComplianceStandard {
  id: string;
  name: string;
  region: string;
  status: 'compliant' | 'pending' | 'non-compliant';
  lastAudit: string;
  nextReview: string;
  coverage: number;
  requirements: string[];
}

interface LegalDocument {
  id: string;
  name: string;
  type: string;
  status: 'active' | 'pending' | 'outdated';
  lastUpdated: string;
  nextReview: string;
  applicableRegions: string[];
}

interface PrivacyMetric {
  name: string;
  value: string;
  status: 'good' | 'warning' | 'critical';
  description: string;
}

export function ComplianceLegalHub() {
  const [complianceScore, setComplianceScore] = useState(94.7);
  const [isAuditing, setIsAuditing] = useState(false);

  const complianceStandards: ComplianceStandard[] = [
    {
      id: '1',
      name: 'GDPR',
      region: 'European Union',
      status: 'compliant',
      lastAudit: '2024-01-15',
      nextReview: '2024-07-15',
      coverage: 96,
      requirements: ['Data Protection', 'Right to be Forgotten', 'Consent Management', 'Data Portability']
    },
    {
      id: '2',
      name: 'CCPA',
      region: 'California, USA',
      status: 'compliant',
      lastAudit: '2024-02-01',
      nextReview: '2024-08-01',
      coverage: 94,
      requirements: ['Consumer Rights', 'Data Disclosure', 'Opt-out Rights', 'Non-discrimination']
    },
    {
      id: '3',
      name: 'COPPA',
      region: 'United States',
      status: 'compliant',
      lastAudit: '2024-01-20',
      nextReview: '2024-07-20',
      coverage: 98,
      requirements: ['Age Verification', 'Parental Consent', 'Data Minimization', 'Safe Harbor']
    },
    {
      id: '4',
      name: 'PIPEDA',
      region: 'Canada',
      status: 'pending',
      lastAudit: '2023-12-10',
      nextReview: '2024-06-10',
      coverage: 87,
      requirements: ['Privacy Principles', 'Breach Notification', 'Consent Requirements', 'Data Handling']
    },
    {
      id: '5',
      name: 'LGPD',
      region: 'Brazil',
      status: 'compliant',
      lastAudit: '2024-01-08',
      nextReview: '2024-07-08',
      coverage: 91,
      requirements: ['Data Subject Rights', 'Legal Basis', 'Data Protection Officer', 'Impact Assessment']
    },
    {
      id: '6',
      name: 'PDPA',
      region: 'Singapore',
      status: 'non-compliant',
      lastAudit: '2023-11-15',
      nextReview: '2024-05-15',
      coverage: 73,
      requirements: ['Consent Framework', 'Data Breach Management', 'Do Not Call Registry', 'Accountability']
    }
  ];

  const legalDocuments: LegalDocument[] = [
    {
      id: '1',
      name: 'Privacy Policy',
      type: 'Privacy',
      status: 'active',
      lastUpdated: '2024-01-15',
      nextReview: '2024-07-15',
      applicableRegions: ['Global']
    },
    {
      id: '2',
      name: 'Terms of Service',
      type: 'Terms',
      status: 'active',
      lastUpdated: '2024-01-15',
      nextReview: '2024-07-15',
      applicableRegions: ['Global']
    },
    {
      id: '3',
      name: 'Cookie Policy',
      type: 'Privacy',
      status: 'active',
      lastUpdated: '2024-01-10',
      nextReview: '2024-07-10',
      applicableRegions: ['EU', 'UK', 'California']
    },
    {
      id: '4',
      name: 'Data Processing Agreement',
      type: 'Contract',
      status: 'pending',
      lastUpdated: '2023-12-20',
      nextReview: '2024-06-20',
      applicableRegions: ['EU']
    },
    {
      id: '5',
      name: 'CCPA Consumer Rights',
      type: 'Rights',
      status: 'active',
      lastUpdated: '2024-02-01',
      nextReview: '2024-08-01',
      applicableRegions: ['California']
    },
    {
      id: '6',
      name: 'Age Verification Policy',
      type: 'Safety',
      status: 'outdated',
      lastUpdated: '2023-10-15',
      nextReview: '2024-04-15',
      applicableRegions: ['Global']
    }
  ];

  const privacyMetrics: PrivacyMetric[] = [
    { name: 'Data Retention Compliance', value: '94.7%', status: 'good', description: 'Automated data deletion policies' },
    { name: 'Consent Collection Rate', value: '98.2%', status: 'good', description: 'User consent properly obtained' },
    { name: 'Data Subject Requests', value: '156', status: 'good', description: 'Processed within legal timeframes' },
    { name: 'Privacy Policy Updates', value: '2', status: 'good', description: 'Updated this quarter' },
    { name: 'Data Breach Incidents', value: '0', status: 'good', description: 'No breaches in 90 days' },
    { name: 'Third-party Integrations', value: '23', status: 'warning', description: 'Require privacy review' }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant':
      case 'active':
      case 'good': return 'bg-green-500';
      case 'pending':
      case 'warning': return 'bg-yellow-500';
      case 'non-compliant':
      case 'outdated':
      case 'critical': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'compliant':
      case 'active':
      case 'good': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'pending':
      case 'warning': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'non-compliant':
      case 'outdated':
      case 'critical': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default: return <AlertTriangle className="h-4 w-4 text-gray-500" />;
    }
  };

  const runComplianceAudit = async () => {
    setIsAuditing(true);
    // Simulate audit process
    await new Promise(resolve => setTimeout(resolve, 5000));
    setComplianceScore(96.3);
    setIsAuditing(false);
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          Compliance & Legal Command Center
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Comprehensive regulatory compliance, legal document management, and privacy protection for global operations
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-0 bg-gradient-to-br from-green-500/10 to-green-600/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
            <Shield className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{complianceScore}%</div>
            <p className="text-xs text-muted-foreground">Global average</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-blue-500/10 to-blue-600/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Policies</CardTitle>
            <FileText className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {legalDocuments.filter(doc => doc.status === 'active').length}
            </div>
            <p className="text-xs text-muted-foreground">Legal documents</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-purple-500/10 to-purple-600/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Global Coverage</CardTitle>
            <Globe className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round(complianceStandards.reduce((sum, std) => sum + std.coverage, 0) / complianceStandards.length)}%
            </div>
            <p className="text-xs text-muted-foreground">Regulatory coverage</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-orange-500/10 to-orange-600/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Privacy Requests</CardTitle>
            <Eye className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">156</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>
      </div>

      {/* Compliance Alerts */}
      <div className="space-y-4">
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Action Required:</strong> PDPA compliance review needed for Singapore operations. 
            Coverage at 73% - requires immediate attention.
          </AlertDescription>
        </Alert>
        
        <Alert>
          <Calendar className="h-4 w-4" />
          <AlertDescription>
            <strong>Upcoming:</strong> Age Verification Policy requires update by April 15th. 
            Schedule legal review to maintain compliance.
          </AlertDescription>
        </Alert>
      </div>

      {/* Control Panel */}
      <div className="flex gap-4 justify-center">
        <Button 
          onClick={runComplianceAudit} 
          disabled={isAuditing} 
          size="lg" 
          className="bg-gradient-to-r from-primary to-secondary"
        >
          {isAuditing ? "Running Audit..." : "Run Compliance Audit"}
        </Button>
        <Button variant="outline" size="lg">
          Generate Report
        </Button>
        <Button variant="outline" size="lg">
          Schedule Review
        </Button>
      </div>

      <Tabs defaultValue="standards" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="standards">Compliance Standards</TabsTrigger>
          <TabsTrigger value="documents">Legal Documents</TabsTrigger>
          <TabsTrigger value="privacy">Privacy Metrics</TabsTrigger>
          <TabsTrigger value="automation">Automation</TabsTrigger>
        </TabsList>

        <TabsContent value="standards" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {complianceStandards.map((standard) => (
              <Card key={standard.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{standard.name}</CardTitle>
                      <CardDescription>{standard.region}</CardDescription>
                    </div>
                    {getStatusIcon(standard.status)}
                  </div>
                  <Badge variant={standard.status === 'compliant' ? 'default' : 'destructive'}>
                    {standard.status.toUpperCase()}
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Coverage</span>
                      <span className="font-medium">{standard.coverage}%</span>
                    </div>
                    <Progress value={standard.coverage} className="h-2" />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-muted-foreground">Last Audit</div>
                      <div className="font-medium">{standard.lastAudit}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Next Review</div>
                      <div className="font-medium">{standard.nextReview}</div>
                    </div>
                  </div>

                  <div>
                    <div className="text-sm font-medium mb-2">Key Requirements:</div>
                    <div className="space-y-1">
                      {standard.requirements.map((req, index) => (
                        <div key={index} className="text-xs text-muted-foreground flex items-center gap-2">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          {req}
                        </div>
                      ))}
                    </div>
                  </div>

                  <Button className="w-full" variant="outline">
                    View Details
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="documents" className="space-y-6">
          <div className="space-y-4">
            {legalDocuments.map((document) => (
              <Card key={document.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <FileText className="h-6 w-6 text-muted-foreground" />
                      <div>
                        <div className="font-medium text-lg">{document.name}</div>
                        <div className="text-sm text-muted-foreground">
                          Type: {document.type} • Regions: {document.applicableRegions.join(', ')}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="text-right text-sm">
                        <div className="text-muted-foreground">Last Updated</div>
                        <div className="font-medium">{document.lastUpdated}</div>
                      </div>
                      <div className="text-right text-sm">
                        <div className="text-muted-foreground">Next Review</div>
                        <div className="font-medium">{document.nextReview}</div>
                      </div>
                      <Badge variant={document.status === 'active' ? 'default' : 'destructive'}>
                        {document.status.toUpperCase()}
                      </Badge>
                      <Button variant="outline" size="sm">
                        Edit
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="privacy" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {privacyMetrics.map((metric, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{metric.name}</CardTitle>
                    {getStatusIcon(metric.status)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold">{metric.value}</div>
                    <div className="text-sm text-muted-foreground mt-2">
                      {metric.description}
                    </div>
                  </div>
                  
                  <Badge 
                    variant={metric.status === 'good' ? 'default' : 'destructive'}
                    className="w-full justify-center"
                  >
                    {metric.status.toUpperCase()}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="automation" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Automated Compliance</CardTitle>
                <CardDescription>AI-powered compliance monitoring</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Auto data deletion</span>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Consent monitoring</span>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Policy updates</span>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Breach detection</span>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Legal Automation</CardTitle>
                <CardDescription>Document and process automation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button className="w-full">Generate Privacy Policy</Button>
                <Button className="w-full" variant="outline">Update Terms of Service</Button>
                <Button className="w-full" variant="outline">Create DPA Template</Button>
                <Button className="w-full" variant="outline">Schedule Legal Review</Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}