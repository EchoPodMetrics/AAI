import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Scale, 
  Shield, 
  Globe, 
  FileText, 
  AlertTriangle, 
  CheckCircle2, 
  XCircle,
  Clock,
  Users,
  Database,
  Lock,
  Eye,
  Gavel,
  BookOpen,
  Building,
  MapPin,
  RefreshCw,
  Download,
  Upload
} from "lucide-react";

interface LegalDocument {
  id: string;
  name: string;
  type: 'privacy_policy' | 'terms_of_service' | 'cookie_policy' | 'data_processing' | 'user_agreement' | 'compliance_certificate';
  status: 'draft' | 'review' | 'approved' | 'published' | 'expired';
  version: string;
  lastUpdated: string;
  nextReview: string;
  jurisdiction: string[];
  mandatory: boolean;
  compliance: string[];
}

interface ComplianceRequirement {
  id: string;
  regulation: string;
  region: string;
  category: 'data_protection' | 'consumer_rights' | 'accessibility' | 'content_moderation' | 'financial' | 'age_verification';
  status: 'compliant' | 'partial' | 'non_compliant' | 'not_applicable';
  priority: 'critical' | 'high' | 'medium' | 'low';
  deadline: string;
  requirements: string[];
  evidence: string[];
  contact: string;
}

interface LegalRisk {
  id: string;
  title: string;
  category: 'regulatory' | 'privacy' | 'intellectual_property' | 'contract' | 'liability' | 'international';
  severity: 'low' | 'medium' | 'high' | 'critical';
  probability: 'unlikely' | 'possible' | 'likely' | 'certain';
  impact: string;
  mitigation: string[];
  status: 'identified' | 'analyzing' | 'mitigating' | 'resolved' | 'accepted';
  owner: string;
}

export function LaunchLegal() {
  const [documents, setDocuments] = useState<LegalDocument[]>([
    {
      id: '1',
      name: 'Privacy Policy',
      type: 'privacy_policy',
      status: 'approved',
      version: '2.1',
      lastUpdated: '2024-01-15',
      nextReview: '2024-07-15',
      jurisdiction: ['US', 'EU', 'UK', 'Canada'],
      mandatory: true,
      compliance: ['GDPR', 'CCPA', 'PIPEDA']
    },
    {
      id: '2',
      name: 'Terms of Service',
      type: 'terms_of_service',
      status: 'approved',
      version: '1.8',
      lastUpdated: '2024-01-10',
      nextReview: '2024-04-10',
      jurisdiction: ['Global'],
      mandatory: true,
      compliance: ['General Terms']
    },
    {
      id: '3',
      name: 'Cookie Policy',
      type: 'cookie_policy',
      status: 'published',
      version: '1.3',
      lastUpdated: '2024-01-20',
      nextReview: '2024-06-20',
      jurisdiction: ['EU', 'UK'],
      mandatory: true,
      compliance: ['ePrivacy Directive']
    },
    {
      id: '4',
      name: 'Data Processing Agreement',
      type: 'data_processing',
      status: 'review',
      version: '1.1',
      lastUpdated: '2024-01-25',
      nextReview: '2024-03-25',
      jurisdiction: ['EU'],
      mandatory: true,
      compliance: ['GDPR Article 28']
    },
    {
      id: '5',
      name: 'Age Verification Policy',
      type: 'user_agreement',
      status: 'draft',
      version: '1.0',
      lastUpdated: '2024-02-01',
      nextReview: '2024-03-01',
      jurisdiction: ['US', 'EU'],
      mandatory: true,
      compliance: ['COPPA', 'Digital Services Act']
    }
  ]);

  const [compliance, setCompliance] = useState<ComplianceRequirement[]>([
    {
      id: '1',
      regulation: 'GDPR (EU)',
      region: 'European Union',
      category: 'data_protection',
      status: 'compliant',
      priority: 'critical',
      deadline: '2024-05-25',
      requirements: ['Data Protection Officer', 'Privacy by Design', 'Right to Deletion', 'Consent Management'],
      evidence: ['DPO Certificate', 'Privacy Impact Assessment', 'Consent Records'],
      contact: 'legal@amorifyai.com'
    },
    {
      id: '2',
      regulation: 'CCPA (California)',
      region: 'California, US',
      category: 'data_protection',
      status: 'compliant',
      priority: 'critical',
      deadline: '2024-01-01',
      requirements: ['Consumer Rights Notice', 'Do Not Sell Option', 'Data Categories Disclosure'],
      evidence: ['Privacy Notice', 'Opt-out Mechanism', 'Data Inventory'],
      contact: 'legal@amorifyai.com'
    },
    {
      id: '3',
      regulation: 'Digital Services Act',
      region: 'European Union',
      category: 'content_moderation',
      status: 'partial',
      priority: 'high',
      deadline: '2024-08-25',
      requirements: ['Content Moderation System', 'Risk Assessment', 'Transparency Reports'],
      evidence: ['Moderation Policies', 'Risk Assessment Document'],
      contact: 'compliance@amorifyai.com'
    },
    {
      id: '4',
      regulation: 'COPPA (Children\'s Privacy)',
      region: 'United States',
      category: 'age_verification',
      status: 'non_compliant',
      priority: 'critical',
      deadline: '2024-04-01',
      requirements: ['Age Verification', 'Parental Consent', 'Limited Data Collection'],
      evidence: [],
      contact: 'legal@amorifyai.com'
    },
    {
      id: '5',
      regulation: 'PCI DSS',
      region: 'Global',
      category: 'financial',
      status: 'compliant',
      priority: 'critical',
      deadline: 'Ongoing',
      requirements: ['Secure Payment Processing', 'Data Encryption', 'Network Security'],
      evidence: ['PCI Compliance Certificate', 'Security Audit Report'],
      contact: 'security@amorifyai.com'
    }
  ]);

  const [risks, setRisks] = useState<LegalRisk[]>([
    {
      id: '1',
      title: 'GDPR Non-compliance Penalties',
      category: 'regulatory',
      severity: 'critical',
      probability: 'unlikely',
      impact: 'Potential fines up to 4% of annual revenue for GDPR violations',
      mitigation: ['Implement comprehensive data protection measures', 'Regular compliance audits', 'Staff training'],
      status: 'mitigating',
      owner: 'Legal Team'
    },
    {
      id: '2',
      title: 'Age Verification Liability',
      category: 'regulatory',
      severity: 'high',
      probability: 'possible',
      impact: 'Legal liability for underage users accessing dating platform',
      mitigation: ['Robust age verification system', 'Regular verification audits', 'Clear age policies'],
      status: 'analyzing',
      owner: 'Product Team'
    },
    {
      id: '3',
      title: 'Intellectual Property Infringement',
      category: 'intellectual_property',
      severity: 'medium',
      probability: 'possible',
      impact: 'Potential lawsuits for trademark or patent infringement',
      mitigation: ['IP clearance searches', 'Legal review of features', 'Defensive patents'],
      status: 'mitigating',
      owner: 'Legal Team'
    },
    {
      id: '4',
      title: 'International Data Transfer Restrictions',
      category: 'privacy',
      severity: 'high',
      probability: 'likely',
      impact: 'Restricted operations in certain jurisdictions due to data transfer laws',
      mitigation: ['Standard Contractual Clauses', 'Data localization strategy', 'Transfer impact assessments'],
      status: 'mitigating',
      owner: 'Privacy Team'
    }
  ]);

  const [isAuditing, setIsAuditing] = useState(false);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved':
      case 'published':
      case 'compliant':
      case 'resolved':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'review':
      case 'partial':
      case 'analyzing':
      case 'mitigating':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'draft':
      case 'non_compliant':
      case 'identified':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'expired':
      case 'accepted':
        return <Clock className="w-4 h-4 text-gray-500" />;
      default:
        return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved':
      case 'published':
      case 'compliant':
      case 'resolved':
        return 'bg-green-500/10 text-green-700 border-green-200';
      case 'review':
      case 'partial':
      case 'analyzing':
      case 'mitigating':
        return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
      case 'draft':
      case 'non_compliant':
      case 'identified':
        return 'bg-red-500/10 text-red-700 border-red-200';
      case 'expired':
      case 'accepted':
        return 'bg-gray-500/10 text-gray-700 border-gray-200';
      default:
        return 'bg-blue-500/10 text-blue-700 border-blue-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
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
      case 'data_protection':
        return <Lock className="w-4 h-4" />;
      case 'consumer_rights':
        return <Users className="w-4 h-4" />;
      case 'accessibility':
        return <Eye className="w-4 h-4" />;
      case 'content_moderation':
        return <Shield className="w-4 h-4" />;
      case 'financial':
        return <Building className="w-4 h-4" />;
      case 'age_verification':
        return <CheckCircle2 className="w-4 h-4" />;
      case 'regulatory':
        return <Gavel className="w-4 h-4" />;
      case 'privacy':
        return <Lock className="w-4 h-4" />;
      case 'intellectual_property':
        return <BookOpen className="w-4 h-4" />;
      case 'contract':
        return <FileText className="w-4 h-4" />;
      case 'liability':
        return <AlertTriangle className="w-4 h-4" />;
      case 'international':
        return <Globe className="w-4 h-4" />;
      default:
        return <Scale className="w-4 h-4" />;
    }
  };

  const runComplianceAudit = async () => {
    setIsAuditing(true);
    await new Promise(resolve => setTimeout(resolve, 3000));
    setIsAuditing(false);
  };

  const getOverallCompliance = () => {
    const compliantCount = compliance.filter(c => c.status === 'compliant').length;
    const totalCount = compliance.length;
    return Math.round((compliantCount / totalCount) * 100);
  };

  const getCriticalIssues = () => {
    return compliance.filter(c => c.priority === 'critical' && c.status !== 'compliant').length;
  };

  const getApprovedDocuments = () => {
    return documents.filter(d => d.status === 'approved' || d.status === 'published').length;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold">Legal & Compliance</h2>
          <p className="text-muted-foreground">
            Legal documentation, regulatory compliance, and risk management for global launch
          </p>
        </div>
        <Button 
          onClick={runComplianceAudit} 
          disabled={isAuditing}
          className="flex items-center gap-2"
        >
          <Scale className={`w-4 h-4 ${isAuditing ? 'animate-spin' : ''}`} />
          Compliance Audit
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
            <Scale className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getOverallCompliance()}%</div>
            <p className="text-xs text-muted-foreground">
              Regulatory compliance status
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Issues</CardTitle>
            <AlertTriangle className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getCriticalIssues()}</div>
            <p className="text-xs text-muted-foreground">
              High-priority compliance gaps
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Legal Documents</CardTitle>
            <FileText className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getApprovedDocuments()}/{documents.length}</div>
            <p className="text-xs text-muted-foreground">
              Approved legal documents
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Risks</CardTitle>
            <Shield className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{risks.filter(r => r.status !== 'resolved').length}</div>
            <p className="text-xs text-muted-foreground">
              Legal risks being managed
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="documents" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="documents">Legal Documents</TabsTrigger>
          <TabsTrigger value="compliance">Regulatory Compliance</TabsTrigger>
          <TabsTrigger value="risks">Legal Risks</TabsTrigger>
          <TabsTrigger value="jurisdictions">Global Requirements</TabsTrigger>
        </TabsList>

        <TabsContent value="documents">
          <div className="space-y-4">
            {documents.map(doc => (
              <Card key={doc.id}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <span>{doc.name} v{doc.version}</span>
                    <div className="flex items-center gap-2">
                      {doc.mandatory && (
                        <Badge variant="destructive" className="text-xs">
                          Mandatory
                        </Badge>
                      )}
                      <Badge className={getStatusColor(doc.status)}>
                        {getStatusIcon(doc.status)}
                        {doc.status}
                      </Badge>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 text-sm">
                    <div>
                      <strong>Last Updated:</strong>
                      <div>{doc.lastUpdated}</div>
                    </div>
                    <div>
                      <strong>Next Review:</strong>
                      <div>{doc.nextReview}</div>
                    </div>
                    <div>
                      <strong>Jurisdictions:</strong>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {doc.jurisdiction.map(j => (
                          <Badge key={j} variant="outline" className="text-xs">
                            <MapPin className="w-3 h-3 mr-1" />
                            {j}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <strong>Compliance:</strong>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {doc.compliance.map(c => (
                          <Badge key={c} variant="outline" className="text-xs">
                            {c}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <Button size="sm" variant="outline">
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                    <Button size="sm" variant="outline">
                      <Upload className="w-4 h-4 mr-2" />
                      Update
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="compliance">
          <div className="space-y-4">
            {compliance.map(req => (
              <Card key={req.id}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      {getCategoryIcon(req.category)}
                      <span>{req.regulation}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getPriorityColor(req.priority)}>
                        {req.priority}
                      </Badge>
                      <Badge className={getStatusColor(req.status)}>
                        {getStatusIcon(req.status)}
                        {req.status}
                      </Badge>
                    </div>
                  </CardTitle>
                  <CardDescription>{req.region} - Deadline: {req.deadline}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <strong className="text-sm">Requirements:</strong>
                      <ul className="list-disc list-inside text-sm text-muted-foreground mt-1">
                        {req.requirements.map((requirement, index) => (
                          <li key={index}>{requirement}</li>
                        ))}
                      </ul>
                    </div>
                    
                    {req.evidence.length > 0 && (
                      <div>
                        <strong className="text-sm">Evidence:</strong>
                        <div className="flex flex-wrap gap-1 mt-1">
                          {req.evidence.map(evidence => (
                            <Badge key={evidence} variant="outline" className="text-xs">
                              <FileText className="w-3 h-3 mr-1" />
                              {evidence}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    <div className="text-sm">
                      <strong>Contact:</strong> {req.contact}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="risks">
          <div className="space-y-4">
            {risks.map(risk => (
              <Card key={risk.id}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      {getCategoryIcon(risk.category)}
                      <span>{risk.title}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getSeverityColor(risk.severity)}>
                        {risk.severity}
                      </Badge>
                      <Badge className={getStatusColor(risk.status)}>
                        {getStatusIcon(risk.status)}
                        {risk.status}
                      </Badge>
                    </div>
                  </CardTitle>
                  <CardDescription>
                    Category: {risk.category} | Probability: {risk.probability} | Owner: {risk.owner}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <strong className="text-sm">Impact:</strong>
                      <p className="text-sm text-muted-foreground mt-1">{risk.impact}</p>
                    </div>
                    
                    <div>
                      <strong className="text-sm">Mitigation Strategies:</strong>
                      <ul className="list-disc list-inside text-sm text-muted-foreground mt-1">
                        {risk.mitigation.map((strategy, index) => (
                          <li key={index}>{strategy}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="jurisdictions">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Global Launch Requirements by Region</CardTitle>
                <CardDescription>Regional compliance requirements for international expansion</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium flex items-center gap-2 mb-3">
                      <Globe className="w-4 h-4" />
                      European Union (EU)
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <strong>Required Compliance:</strong>
                        <ul className="list-disc list-inside text-muted-foreground mt-1">
                          <li>GDPR (General Data Protection Regulation)</li>
                          <li>Digital Services Act (DSA)</li>
                          <li>ePrivacy Directive</li>
                          <li>Digital Markets Act (DMA)</li>
                        </ul>
                      </div>
                      <div>
                        <strong>Key Requirements:</strong>
                        <ul className="list-disc list-inside text-muted-foreground mt-1">
                          <li>EU Representative appointment</li>
                          <li>Data Protection Officer (DPO)</li>
                          <li>Content moderation systems</li>
                          <li>Cookie consent management</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium flex items-center gap-2 mb-3">
                      <MapPin className="w-4 h-4" />
                      United States
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <strong>Required Compliance:</strong>
                        <ul className="list-disc list-inside text-muted-foreground mt-1">
                          <li>CCPA (California Consumer Privacy Act)</li>
                          <li>COPPA (Children's Online Privacy)</li>
                          <li>Section 230 (Content Liability)</li>
                          <li>State-specific privacy laws</li>
                        </ul>
                      </div>
                      <div>
                        <strong>Key Requirements:</strong>
                        <ul className="list-disc list-inside text-muted-foreground mt-1">
                          <li>Age verification systems</li>
                          <li>Data sale opt-out mechanisms</li>
                          <li>Accessibility compliance (ADA)</li>
                          <li>Financial services compliance</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium flex items-center gap-2 mb-3">
                      <Building className="w-4 h-4" />
                      United Kingdom
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <strong>Required Compliance:</strong>
                        <ul className="list-disc list-inside text-muted-foreground mt-1">
                          <li>UK GDPR</li>
                          <li>Online Safety Act</li>
                          <li>PECR (Privacy and Electronic Communications)</li>
                        </ul>
                      </div>
                      <div>
                        <strong>Key Requirements:</strong>
                        <ul className="list-disc list-inside text-muted-foreground mt-1">
                          <li>UK representative appointment</li>
                          <li>Age verification for dating services</li>
                          <li>Duty of care obligations</li>
                        </ul>
                      </div>
                    </div>
                  </div>

                  <div className="border rounded-lg p-4">
                    <h4 className="font-medium flex items-center gap-2 mb-3">
                      <MapPin className="w-4 h-4" />
                      Canada
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <strong>Required Compliance:</strong>
                        <ul className="list-disc list-inside text-muted-foreground mt-1">
                          <li>PIPEDA (Personal Information Protection)</li>
                          <li>AODA (Accessibility for Ontarians)</li>
                          <li>Provincial privacy laws</li>
                        </ul>
                      </div>
                      <div>
                        <strong>Key Requirements:</strong>
                        <ul className="list-disc list-inside text-muted-foreground mt-1">
                          <li>Privacy policy in French (Quebec)</li>
                          <li>Accessibility standards compliance</li>
                          <li>Data breach notification</li>
                        </ul>
                      </div>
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