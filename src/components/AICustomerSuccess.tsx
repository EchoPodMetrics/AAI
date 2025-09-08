import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Users, 
  Heart, 
  TrendingUp, 
  MessageSquare, 
  Crown, 
  Target,
  Zap,
  Gift,
  Star,
  CheckCircle,
  AlertTriangle,
  BarChart3
} from "lucide-react";

interface CustomerMetric {
  name: string;
  value: string;
  change: string;
  status: 'improving' | 'declining' | 'stable';
  icon: React.ReactNode;
}

interface CustomerSegment {
  id: string;
  name: string;
  count: number;
  revenue: string;
  satisfaction: number;
  retentionRate: number;
  avgLifetimeValue: string;
  characteristics: string[];
}

interface SuccessPlaybook {
  id: string;
  name: string;
  trigger: string;
  actions: string[];
  successRate: number;
  impact: string;
  enabled: boolean;
}

interface CustomerJourney {
  stage: string;
  users: number;
  conversionRate: number;
  avgTimeInStage: string;
  keyActions: string[];
  dropoffReasons: string[];
}

export function AICustomerSuccess() {
  const [totalCustomers, setTotalCustomers] = useState(2456789);
  const [satisfactionScore, setSatisfactionScore] = useState(4.7);
  const [isOptimizing, setIsOptimizing] = useState(false);

  const customerMetrics: CustomerMetric[] = [
    {
      name: 'Customer Satisfaction',
      value: '4.7/5.0',
      change: '+0.3',
      status: 'improving',
      icon: <Heart className="h-4 w-4" />
    },
    {
      name: 'Net Promoter Score',
      value: '73',
      change: '+12',
      status: 'improving',
      icon: <Star className="h-4 w-4" />
    },
    {
      name: 'Retention Rate',
      value: '94.2%',
      change: '+2.1%',
      status: 'improving',
      icon: <Users className="h-4 w-4" />
    },
    {
      name: 'Churn Rate',
      value: '2.1%',
      change: '-0.8%',
      status: 'improving',
      icon: <TrendingUp className="h-4 w-4" />
    },
    {
      name: 'Response Time',
      value: '47 sec',
      change: '-15 sec',
      status: 'improving',
      icon: <MessageSquare className="h-4 w-4" />
    },
    {
      name: 'First Contact Resolution',
      value: '89.3%',
      change: '+5.2%',
      status: 'improving',
      icon: <CheckCircle className="h-4 w-4" />
    }
  ];

  const customerSegments: CustomerSegment[] = [
    {
      id: '1',
      name: 'VIP Premium Users',
      count: 45600,
      revenue: '$23.4M',
      satisfaction: 4.9,
      retentionRate: 98.7,
      avgLifetimeValue: '$2,340',
      characteristics: ['High engagement', 'Premium subscribers', 'Long-term users', 'High referral rate']
    },
    {
      id: '2',
      name: 'Active Daters',
      count: 234000,
      revenue: '$89.2M',
      satisfaction: 4.6,
      retentionRate: 92.4,
      avgLifetimeValue: '$890',
      characteristics: ['Regular activity', 'Match success', 'Social features', 'Photo uploads']
    },
    {
      id: '3',
      name: 'New Users',
      count: 89000,
      revenue: '$12.7M',
      satisfaction: 4.3,
      retentionRate: 76.8,
      avgLifetimeValue: '$234',
      characteristics: ['Onboarding phase', 'Profile building', 'First matches', 'Learning platform']
    },
    {
      id: '4',
      name: 'At-Risk Users',
      count: 34000,
      revenue: '$3.2M',
      satisfaction: 3.8,
      retentionRate: 45.2,
      avgLifetimeValue: '$156',
      characteristics: ['Low engagement', 'Few matches', 'Inactive periods', 'Support tickets']
    }
  ];

  const successPlaybooks: SuccessPlaybook[] = [
    {
      id: '1',
      name: 'First Week Welcome Journey',
      trigger: 'New user signup',
      actions: ['Personalized welcome message', 'Profile completion guide', 'First match recommendations', 'Success stories'],
      successRate: 87.3,
      impact: '+23% retention',
      enabled: true
    },
    {
      id: '2',
      name: 'Re-engagement Campaign',
      trigger: '7+ days inactive',
      actions: ['New match notifications', 'Feature highlights', 'Success stories', 'Limited-time offers'],
      successRate: 64.7,
      impact: '+34% reactivation',
      enabled: true
    },
    {
      id: '3',
      name: 'Premium Upgrade Path',
      trigger: 'High engagement, no subscription',
      actions: ['Premium feature previews', 'Success comparisons', 'Limited trials', 'Personalized offers'],
      successRate: 42.1,
      impact: '+156% revenue',
      enabled: true
    },
    {
      id: '4',
      name: 'Churn Prevention Protocol',
      trigger: 'Churn risk score >70%',
      actions: ['Personal outreach', 'Account review', 'Feature tutorials', 'Incentive offers'],
      successRate: 78.5,
      impact: '-45% churn',
      enabled: true
    },
    {
      id: '5',
      name: 'VIP Experience Enhancement',
      trigger: 'Premium user milestone',
      actions: ['Exclusive features', 'Priority support', 'Beta access', 'Personal concierge'],
      successRate: 94.2,
      impact: '+67% LTV',
      enabled: true
    }
  ];

  const customerJourney: CustomerJourney[] = [
    {
      stage: 'Awareness',
      users: 1000000,
      conversionRate: 45.2,
      avgTimeInStage: '3 days',
      keyActions: ['Download app', 'View marketing', 'Read reviews'],
      dropoffReasons: ['Privacy concerns', 'Competition', 'Timing']
    },
    {
      stage: 'Registration',
      users: 452000,
      conversionRate: 78.6,
      avgTimeInStage: '1 day',
      keyActions: ['Create account', 'Email verification', 'Basic profile'],
      dropoffReasons: ['Complex signup', 'Email issues', 'Changed mind']
    },
    {
      stage: 'Onboarding',
      users: 355000,
      conversionRate: 69.4,
      avgTimeInStage: '5 days',
      keyActions: ['Complete profile', 'Upload photos', 'Set preferences'],
      dropoffReasons: ['Too time consuming', 'Privacy hesitation', 'Technical issues']
    },
    {
      stage: 'First Match',
      users: 246000,
      conversionRate: 84.7,
      avgTimeInStage: '2 days',
      keyActions: ['View matches', 'Send likes', 'Receive matches'],
      dropoffReasons: ['No matches', 'Poor quality', 'Overwhelmed']
    },
    {
      stage: 'Active User',
      users: 208000,
      conversionRate: 91.3,
      avgTimeInStage: 'Ongoing',
      keyActions: ['Regular browsing', 'Messaging', 'Profile updates'],
      dropoffReasons: ['Found relationship', 'Poor experience', 'Life changes']
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'improving': return 'text-green-500';
      case 'declining': return 'text-red-500';
      case 'stable': return 'text-yellow-500';
      default: return 'text-gray-500';
    }
  };

  const optimizeCustomerSuccess = async () => {
    setIsOptimizing(true);
    // Simulate optimization
    await new Promise(resolve => setTimeout(resolve, 3000));
    setSatisfactionScore(4.8);
    setTotalCustomers(prev => prev + 23456);
    setIsOptimizing(false);
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          AI Customer Success Platform
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Intelligent customer success management with predictive analytics, automated playbooks, and personalized engagement strategies
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {customerMetrics.map((metric, index) => (
          <Card key={index} className="border-0 bg-gradient-to-br from-blue-500/10 to-purple-600/10">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{metric.name}</CardTitle>
              {metric.icon}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{metric.value}</div>
              <p className={`text-xs ${getStatusColor(metric.status)}`}>
                {metric.change} from last month
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Success Alerts */}
      <div className="space-y-4">
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Success Milestone:</strong> Customer satisfaction increased to 4.7/5.0! 
            New AI-powered support system showing 23% improvement in response quality.
          </AlertDescription>
        </Alert>
        
        <Alert>
          <Target className="h-4 w-4" />
          <AlertDescription>
            <strong>Opportunity Identified:</strong> 34,000 at-risk users detected. 
            Automated retention campaigns have been triggered with personalized interventions.
          </AlertDescription>
        </Alert>
      </div>

      {/* Control Panel */}
      <div className="flex gap-4 justify-center">
        <Button 
          onClick={optimizeCustomerSuccess} 
          disabled={isOptimizing} 
          size="lg" 
          className="bg-gradient-to-r from-primary to-secondary"
        >
          {isOptimizing ? "Optimizing..." : "Optimize Customer Success"}
        </Button>
        <Button variant="outline" size="lg">
          Generate Insights
        </Button>
        <Button variant="outline" size="lg">
          Export Report
        </Button>
      </div>

      <Tabs defaultValue="segments" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="segments">Customer Segments</TabsTrigger>
          <TabsTrigger value="playbooks">Success Playbooks</TabsTrigger>
          <TabsTrigger value="journey">Customer Journey</TabsTrigger>
          <TabsTrigger value="analytics">Predictive Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="segments" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {customerSegments.map((segment) => (
              <Card key={segment.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{segment.name}</CardTitle>
                    <Crown className="h-5 w-5 text-yellow-500" />
                  </div>
                  <CardDescription>{segment.count.toLocaleString()} users</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-muted-foreground">Revenue</div>
                      <div className="font-medium text-lg text-green-600">{segment.revenue}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Avg LTV</div>
                      <div className="font-medium text-lg">{segment.avgLifetimeValue}</div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Satisfaction Score</span>
                      <span>{segment.satisfaction}/5.0</span>
                    </div>
                    <Progress value={(segment.satisfaction / 5) * 100} className="h-2" />
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Retention Rate</span>
                      <span>{segment.retentionRate}%</span>
                    </div>
                    <Progress value={segment.retentionRate} className="h-2" />
                  </div>

                  <div>
                    <div className="text-sm font-medium mb-2">Key Characteristics:</div>
                    <div className="flex flex-wrap gap-1">
                      {segment.characteristics.map((char, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {char}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <Button className="w-full" variant="outline">
                    View Segment Details
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="playbooks" className="space-y-6">
          <div className="space-y-4">
            {successPlaybooks.map((playbook) => (
              <Card key={playbook.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="font-medium text-lg">{playbook.name}</div>
                      <div className="text-sm text-muted-foreground">
                        Trigger: {playbook.trigger}
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3">
                      <Badge variant="outline" className="text-green-600">
                        {playbook.successRate}% success
                      </Badge>
                      <Badge variant="default">
                        {playbook.impact}
                      </Badge>
                    </div>
                  </div>

                  <div className="mb-4">
                    <div className="text-sm font-medium mb-2">Automated Actions:</div>
                    <div className="grid grid-cols-2 gap-2">
                      {playbook.actions.map((action, index) => (
                        <div key={index} className="text-sm text-muted-foreground flex items-center gap-2">
                          <CheckCircle className="h-3 w-3 text-green-500" />
                          {action}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-sm">Status:</span>
                      <Badge variant={playbook.enabled ? 'default' : 'secondary'}>
                        {playbook.enabled ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        Configure
                      </Button>
                      <Button variant="outline" size="sm">
                        Analytics
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="journey" className="space-y-6">
          <div className="space-y-4">
            {customerJourney.map((stage, index) => (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="font-medium text-lg">{stage.stage}</div>
                      <div className="text-sm text-muted-foreground">
                        {stage.users.toLocaleString()} users • Avg time: {stage.avgTimeInStage}
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-2xl font-bold text-green-600">{stage.conversionRate}%</div>
                      <div className="text-sm text-muted-foreground">Conversion Rate</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <div className="text-sm font-medium mb-2">Key Actions:</div>
                      <div className="space-y-1">
                        {stage.keyActions.map((action, idx) => (
                          <div key={idx} className="text-sm text-muted-foreground flex items-center gap-2">
                            <Zap className="h-3 w-3 text-blue-500" />
                            {action}
                          </div>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <div className="text-sm font-medium mb-2">Common Drop-off Reasons:</div>
                      <div className="space-y-1">
                        {stage.dropoffReasons.map((reason, idx) => (
                          <div key={idx} className="text-sm text-muted-foreground flex items-center gap-2">
                            <AlertTriangle className="h-3 w-3 text-orange-500" />
                            {reason}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <Progress value={stage.conversionRate} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Predictive Insights</CardTitle>
                <CardDescription>AI-powered success predictions</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Churn Risk Prevention</span>
                    <Badge className="bg-green-500">94.2% accuracy</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Upsell Opportunity ID</span>
                    <Badge className="bg-blue-500">87.8% accuracy</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Satisfaction Prediction</span>
                    <Badge className="bg-purple-500">91.5% accuracy</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm">Lifetime Value Forecast</span>
                    <Badge className="bg-orange-500">89.3% accuracy</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Success Metrics</CardTitle>
                <CardDescription>Customer success performance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-2xl font-bold text-green-500">2.4M</div>
                    <div className="text-sm text-muted-foreground">Active Users</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-blue-500">94.2%</div>
                    <div className="text-sm text-muted-foreground">Retention Rate</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-purple-500">4.7</div>
                    <div className="text-sm text-muted-foreground">Satisfaction</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-orange-500">$890</div>
                    <div className="text-sm text-muted-foreground">Avg LTV</div>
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