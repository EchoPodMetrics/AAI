import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { 
  AlertTriangle, 
  Shield, 
  TrendingDown,
  Users,
  Database,
  Globe,
  CreditCard,
  Clock,
  CheckCircle,
  XCircle,
  Plus,
  FileText
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface Risk {
  id: string;
  title: string;
  description: string;
  category: 'technical' | 'business' | 'security' | 'legal' | 'operational';
  severity: 'low' | 'medium' | 'high' | 'critical';
  probability: 'unlikely' | 'possible' | 'likely' | 'very_likely';
  impact: 'minimal' | 'minor' | 'moderate' | 'major' | 'severe';
  mitigation: string;
  status: 'identified' | 'assessed' | 'mitigated' | 'accepted';
  owner: string;
  deadline: Date;
}

interface RiskMatrix {
  [key: string]: {
    [key: string]: 'low' | 'medium' | 'high' | 'critical';
  };
}

export const LaunchRiskAssessment: React.FC = () => {
  const [risks, setRisks] = useState<Risk[]>([
    {
      id: 'tech-1',
      title: 'Database Performance Under Load',
      description: 'Database may struggle with high concurrent user loads during launch',
      category: 'technical',
      severity: 'high',
      probability: 'possible',
      impact: 'major',
      mitigation: 'Implement connection pooling, database read replicas, and load testing',
      status: 'assessed',
      owner: 'Engineering Team',
      deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
    },
    {
      id: 'sec-1',
      title: 'DDoS Attack During Launch',
      description: 'Potential for coordinated attacks targeting launch day',
      category: 'security',
      severity: 'high',
      probability: 'unlikely',
      impact: 'severe',
      mitigation: 'Enable DDoS protection, rate limiting, and monitoring alerts',
      status: 'mitigated',
      owner: 'Security Team',
      deadline: new Date(Date.now() + 1 * 24 * 60 * 60 * 1000)
    },
    {
      id: 'biz-1',
      title: 'Payment Processing Failures',
      description: 'High volume of transactions may cause payment gateway issues',
      category: 'business',
      severity: 'critical',
      probability: 'possible',
      impact: 'major',
      mitigation: 'Set up backup payment processors and transaction monitoring',
      status: 'assessed',
      owner: 'Business Team',
      deadline: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000)
    },
    {
      id: 'legal-1',
      title: 'GDPR Compliance Issues',
      description: 'Potential privacy violations if data handling is not properly implemented',
      category: 'legal',
      severity: 'high',
      probability: 'unlikely',
      impact: 'severe',
      mitigation: 'Complete legal review and privacy audit before launch',
      status: 'identified',
      owner: 'Legal Team',
      deadline: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000)
    },
    {
      id: 'ops-1',
      title: 'Support Team Overwhelmed',
      description: 'Customer support may be overwhelmed with launch day inquiries',
      category: 'operational',
      severity: 'medium',
      probability: 'likely',
      impact: 'moderate',
      mitigation: 'Scale support team, prepare FAQ, implement chatbot',
      status: 'assessed',
      owner: 'Operations Team',
      deadline: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000)
    }
  ]);

  const [newRisk, setNewRisk] = useState<Partial<Risk>>({
    title: '',
    description: '',
    category: 'technical',
    severity: 'medium',
    probability: 'possible',
    impact: 'moderate',
    mitigation: '',
    owner: '',
    status: 'identified'
  });

  const [showAddRisk, setShowAddRisk] = useState(false);
  const { toast } = useToast();

  const riskMatrix: RiskMatrix = {
    'unlikely': {
      'minimal': 'low', 'minor': 'low', 'moderate': 'low', 'major': 'medium', 'severe': 'medium'
    },
    'possible': {
      'minimal': 'low', 'minor': 'low', 'moderate': 'medium', 'major': 'high', 'severe': 'high'
    },
    'likely': {
      'minimal': 'low', 'minor': 'medium', 'moderate': 'high', 'major': 'high', 'severe': 'critical'
    },
    'very_likely': {
      'minimal': 'medium', 'minor': 'high', 'moderate': 'high', 'major': 'critical', 'severe': 'critical'
    }
  };

  const calculateRiskScore = (probability: string, impact: string): 'low' | 'medium' | 'high' | 'critical' => {
    return riskMatrix[probability]?.[impact] || 'medium';
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'technical': return <Database className="h-4 w-4" />;
      case 'security': return <Shield className="h-4 w-4" />;
      case 'business': return <CreditCard className="h-4 w-4" />;
      case 'legal': return <FileText className="h-4 w-4" />;
      case 'operational': return <Users className="h-4 w-4" />;
      default: return <AlertTriangle className="h-4 w-4" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'destructive';
      case 'high': return 'secondary';
      case 'medium': return 'outline';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'mitigated': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'accepted': return <CheckCircle className="h-4 w-4 text-blue-500" />;
      case 'assessed': return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'identified': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default: return <XCircle className="h-4 w-4 text-gray-500" />;
    }
  };

  const addRisk = () => {
    if (!newRisk.title || !newRisk.description || !newRisk.mitigation || !newRisk.owner) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    const risk: Risk = {
      id: `risk-${Date.now()}`,
      title: newRisk.title!,
      description: newRisk.description!,
      category: newRisk.category as Risk['category'],
      severity: calculateRiskScore(newRisk.probability!, newRisk.impact!),
      probability: newRisk.probability as Risk['probability'],
      impact: newRisk.impact as Risk['impact'],
      mitigation: newRisk.mitigation!,
      status: 'identified',
      owner: newRisk.owner!,
      deadline: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000)
    };

    setRisks(prev => [...prev, risk]);
    setNewRisk({
      title: '',
      description: '',
      category: 'technical',
      severity: 'medium',
      probability: 'possible',
      impact: 'moderate',
      mitigation: '',
      owner: '',
      status: 'identified'
    });
    setShowAddRisk(false);

    toast({
      title: "Risk Added",
      description: "New risk has been added to the assessment.",
    });
  };

  const updateRiskStatus = (riskId: string, newStatus: Risk['status']) => {
    setRisks(prev => prev.map(risk => 
      risk.id === riskId ? { ...risk, status: newStatus } : risk
    ));

    toast({
      title: "Risk Status Updated",
      description: `Risk status changed to ${newStatus}.`,
    });
  };

  const criticalRisks = risks.filter(r => r.severity === 'critical').length;
  const highRisks = risks.filter(r => r.severity === 'high').length;
  const mediumRisks = risks.filter(r => r.severity === 'medium').length;
  const lowRisks = risks.filter(r => r.severity === 'low').length;

  const mitigatedRisks = risks.filter(r => r.status === 'mitigated').length;
  const totalRisks = risks.length;
  const riskMitigationProgress = totalRisks > 0 ? (mitigatedRisks / totalRisks) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Risk Overview */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-red-600">{criticalRisks}</div>
            <div className="text-sm text-muted-foreground">Critical</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-orange-600">{highRisks}</div>
            <div className="text-sm text-muted-foreground">High</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-yellow-600">{mediumRisks}</div>
            <div className="text-sm text-muted-foreground">Medium</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{lowRisks}</div>
            <div className="text-sm text-muted-foreground">Low</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{Math.round(riskMitigationProgress)}%</div>
            <div className="text-sm text-muted-foreground">Mitigated</div>
          </CardContent>
        </Card>
      </div>

      {/* Risk Mitigation Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Risk Mitigation Progress</span>
            <Button onClick={() => setShowAddRisk(!showAddRisk)} variant="outline" size="sm">
              <Plus className="h-4 w-4 mr-2" />
              Add Risk
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Overall Risk Mitigation</span>
              <span>{mitigatedRisks}/{totalRisks} risks mitigated</span>
            </div>
            <Progress value={riskMitigationProgress} className="h-3" />
          </div>
        </CardContent>
      </Card>

      {/* Add New Risk Form */}
      {showAddRisk && (
        <Card>
          <CardHeader>
            <CardTitle>Add New Risk</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="text-sm font-medium">Risk Title</label>
                <input
                  type="text"
                  value={newRisk.title || ''}
                  onChange={(e) => setNewRisk(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full p-2 border rounded-md"
                  placeholder="Enter risk title"
                />
              </div>
              
              <div>
                <label className="text-sm font-medium">Owner</label>
                <input
                  type="text"
                  value={newRisk.owner || ''}
                  onChange={(e) => setNewRisk(prev => ({ ...prev, owner: e.target.value }))}
                  className="w-full p-2 border rounded-md"
                  placeholder="Risk owner/team"
                />
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Description</label>
              <Textarea
                value={newRisk.description || ''}
                onChange={(e) => setNewRisk(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Describe the risk in detail"
                rows={3}
              />
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="text-sm font-medium">Category</label>
                <select
                  value={newRisk.category || 'technical'}
                  onChange={(e) => setNewRisk(prev => ({ ...prev, category: e.target.value as Risk['category'] }))}
                  className="w-full p-2 border rounded-md"
                >
                  <option value="technical">Technical</option>
                  <option value="security">Security</option>
                  <option value="business">Business</option>
                  <option value="legal">Legal</option>
                  <option value="operational">Operational</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium">Probability</label>
                <select
                  value={newRisk.probability || 'possible'}
                  onChange={(e) => setNewRisk(prev => ({ ...prev, probability: e.target.value as Risk['probability'] }))}
                  className="w-full p-2 border rounded-md"
                >
                  <option value="unlikely">Unlikely</option>
                  <option value="possible">Possible</option>
                  <option value="likely">Likely</option>
                  <option value="very_likely">Very Likely</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium">Impact</label>
                <select
                  value={newRisk.impact || 'moderate'}
                  onChange={(e) => setNewRisk(prev => ({ ...prev, impact: e.target.value as Risk['impact'] }))}
                  className="w-full p-2 border rounded-md"
                >
                  <option value="minimal">Minimal</option>
                  <option value="minor">Minor</option>
                  <option value="moderate">Moderate</option>
                  <option value="major">Major</option>
                  <option value="severe">Severe</option>
                </select>
              </div>
            </div>

            <div>
              <label className="text-sm font-medium">Mitigation Strategy</label>
              <Textarea
                value={newRisk.mitigation || ''}
                onChange={(e) => setNewRisk(prev => ({ ...prev, mitigation: e.target.value }))}
                placeholder="Describe how this risk will be mitigated"
                rows={3}
              />
            </div>

            <div className="flex gap-2">
              <Button onClick={addRisk}>Add Risk</Button>
              <Button onClick={() => setShowAddRisk(false)} variant="outline">Cancel</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Risk List */}
      <div className="space-y-4">
        {risks.map((risk) => (
          <Card 
            key={risk.id}
            className={`border-l-4 ${
              risk.severity === 'critical' ? 'border-l-red-500' :
              risk.severity === 'high' ? 'border-l-orange-500' :
              risk.severity === 'medium' ? 'border-l-yellow-500' :
              'border-l-green-500'
            }`}
          >
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  {getCategoryIcon(risk.category)}
                  <div>
                    <h4 className="font-medium">{risk.title}</h4>
                    <p className="text-sm text-muted-foreground">{risk.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {getStatusIcon(risk.status)}
                  <Badge variant={getSeverityColor(risk.severity)} className="text-xs">
                    {risk.severity}
                  </Badge>
                </div>
              </div>

              <div className="space-y-3">
                <div className="grid gap-2 md:grid-cols-2">
                  <div className="text-sm">
                    <span className="font-medium">Probability:</span> {risk.probability.replace('_', ' ')}
                  </div>
                  <div className="text-sm">
                    <span className="font-medium">Impact:</span> {risk.impact}
                  </div>
                  <div className="text-sm">
                    <span className="font-medium">Owner:</span> {risk.owner}
                  </div>
                  <div className="text-sm">
                    <span className="font-medium">Deadline:</span> {risk.deadline.toLocaleDateString()}
                  </div>
                </div>

                <div className="text-sm">
                  <span className="font-medium">Mitigation:</span>
                  <p className="text-muted-foreground mt-1">{risk.mitigation}</p>
                </div>

                <div className="flex gap-2">
                  {risk.status === 'identified' && (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => updateRiskStatus(risk.id, 'assessed')}
                    >
                      Mark Assessed
                    </Button>
                  )}
                  {risk.status === 'assessed' && (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => updateRiskStatus(risk.id, 'mitigated')}
                    >
                      Mark Mitigated
                    </Button>
                  )}
                  {risk.status !== 'accepted' && (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => updateRiskStatus(risk.id, 'accepted')}
                    >
                      Accept Risk
                    </Button>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};