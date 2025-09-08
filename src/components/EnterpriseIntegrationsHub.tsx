import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { 
  Webhook, 
  Database, 
  Cloud, 
  Shield, 
  Zap, 
  Users, 
  BarChart3, 
  MessageSquare,
  CreditCard,
  Mail,
  Calendar,
  FileText
} from "lucide-react";

interface Integration {
  id: string;
  name: string;
  provider: string;
  category: string;
  status: 'active' | 'inactive' | 'error';
  connections: number;
  dataSync: boolean;
  icon: React.ReactNode;
  description: string;
  features: string[];
}

interface APIEndpoint {
  id: string;
  name: string;
  method: string;
  endpoint: string;
  status: 'healthy' | 'warning' | 'error';
  requests: number;
  responseTime: number;
}

export function EnterpriseIntegrationsHub() {
  const [syncingData, setSyncingData] = useState(false);

  const integrations: Integration[] = [
    {
      id: '1',
      name: 'Salesforce CRM',
      provider: 'Salesforce',
      category: 'CRM',
      status: 'active',
      connections: 45000,
      dataSync: true,
      icon: <Users className="h-5 w-5" />,
      description: 'Advanced customer relationship management',
      features: ['Lead Management', 'Contact Sync', 'Pipeline Tracking']
    },
    {
      id: '2',
      name: 'HubSpot Marketing',
      provider: 'HubSpot',
      category: 'Marketing',
      status: 'active',
      connections: 32000,
      dataSync: true,
      icon: <BarChart3 className="h-5 w-5" />,
      description: 'Comprehensive marketing automation',
      features: ['Email Campaigns', 'Lead Scoring', 'Analytics']
    },
    {
      id: '3',
      name: 'Slack Workspace',
      provider: 'Slack',
      category: 'Communication',
      status: 'active',
      connections: 1200,
      dataSync: false,
      icon: <MessageSquare className="h-5 w-5" />,
      description: 'Team communication and notifications',
      features: ['Real-time Alerts', 'Team Channels', 'Bot Integration']
    },
    {
      id: '4',
      name: 'Stripe Payments',
      provider: 'Stripe',
      category: 'Payments',
      status: 'active',
      connections: 89000,
      dataSync: true,
      icon: <CreditCard className="h-5 w-5" />,
      description: 'Global payment processing',
      features: ['Payment Processing', 'Subscriptions', 'Fraud Detection']
    },
    {
      id: '5',
      name: 'SendGrid Email',
      provider: 'SendGrid',
      category: 'Email',
      status: 'active',
      connections: 156000,
      dataSync: false,
      icon: <Mail className="h-5 w-5" />,
      description: 'Transactional and marketing emails',
      features: ['Email Delivery', 'Templates', 'Analytics']
    },
    {
      id: '6',
      name: 'Calendly Scheduling',
      provider: 'Calendly',
      category: 'Scheduling',
      status: 'inactive',
      connections: 0,
      dataSync: false,
      icon: <Calendar className="h-5 w-5" />,
      description: 'Automated appointment scheduling',
      features: ['Date Scheduling', 'Availability', 'Reminders']
    }
  ];

  const apiEndpoints: APIEndpoint[] = [
    { id: '1', name: 'User Authentication', method: 'POST', endpoint: '/api/auth/login', status: 'healthy', requests: 45000, responseTime: 120 },
    { id: '2', name: 'Match Generation', method: 'POST', endpoint: '/api/matches/generate', status: 'healthy', requests: 32000, responseTime: 340 },
    { id: '3', name: 'Message Sending', method: 'POST', endpoint: '/api/messages/send', status: 'healthy', requests: 89000, responseTime: 95 },
    { id: '4', name: 'Profile Updates', method: 'PUT', endpoint: '/api/profiles/update', status: 'warning', requests: 23000, responseTime: 780 },
    { id: '5', name: 'Payment Processing', method: 'POST', endpoint: '/api/payments/process', status: 'healthy', requests: 12000, responseTime: 450 },
    { id: '6', name: 'Analytics Events', method: 'POST', endpoint: '/api/analytics/track', status: 'healthy', requests: 156000, responseTime: 65 }
  ];

  const webhookEvents = [
    { event: 'user.created', count: 2340, status: 'active' },
    { event: 'match.generated', count: 4560, status: 'active' },
    { event: 'message.sent', count: 8900, status: 'active' },
    { event: 'payment.completed', count: 1200, status: 'active' },
    { event: 'profile.updated', count: 5670, status: 'active' },
    { event: 'subscription.cancelled', count: 340, status: 'warning' }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'healthy': return 'bg-green-500';
      case 'warning': return 'bg-yellow-500';
      case 'inactive':
      case 'error': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getMethodColor = (method: string) => {
    switch (method) {
      case 'GET': return 'bg-blue-500';
      case 'POST': return 'bg-green-500';
      case 'PUT': return 'bg-yellow-500';
      case 'DELETE': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const syncAllData = async () => {
    setSyncingData(true);
    // Simulate data sync
    await new Promise(resolve => setTimeout(resolve, 3000));
    setSyncingData(false);
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          Enterprise Integration Hub
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Seamless connectivity with enterprise systems, APIs, and third-party services for maximum operational efficiency
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-0 bg-gradient-to-br from-blue-500/10 to-blue-600/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Integrations</CardTitle>
            <Webhook className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {integrations.filter(i => i.status === 'active').length}
            </div>
            <p className="text-xs text-muted-foreground">of {integrations.length} total</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-green-500/10 to-green-600/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">API Calls</CardTitle>
            <Database className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {apiEndpoints.reduce((sum, endpoint) => sum + endpoint.requests, 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">Today</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-purple-500/10 to-purple-600/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Data Syncs</CardTitle>
            <Cloud className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {integrations.filter(i => i.dataSync).length}
            </div>
            <p className="text-xs text-muted-foreground">Real-time syncing</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-orange-500/10 to-orange-600/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Uptime</CardTitle>
            <Shield className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">99.97%</div>
            <p className="text-xs text-muted-foreground">Last 30 days</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <div className="flex gap-4 justify-center">
        <Button onClick={syncAllData} disabled={syncingData} size="lg" className="bg-gradient-to-r from-primary to-secondary">
          {syncingData ? "Syncing..." : "Sync All Data"}
        </Button>
        <Button variant="outline" size="lg">
          Add Integration
        </Button>
        <Button variant="outline" size="lg">
          API Documentation
        </Button>
      </div>

      <Tabs defaultValue="integrations" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="integrations">Integrations</TabsTrigger>
          <TabsTrigger value="apis">API Endpoints</TabsTrigger>
          <TabsTrigger value="webhooks">Webhooks</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="integrations" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {integrations.map((integration) => (
              <Card key={integration.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {integration.icon}
                      <div>
                        <CardTitle className="text-lg">{integration.name}</CardTitle>
                        <CardDescription>{integration.provider}</CardDescription>
                      </div>
                    </div>
                    <div className={`w-3 h-3 rounded-full ${getStatusColor(integration.status)}`} />
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-muted-foreground">{integration.description}</p>
                  
                  <div className="flex items-center justify-between">
                    <Badge variant="outline">{integration.category}</Badge>
                    <Badge variant={integration.status === 'active' ? 'default' : 'secondary'}>
                      {integration.status.toUpperCase()}
                    </Badge>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Connections</span>
                      <span className="font-medium">{integration.connections.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Data Sync</span>
                      <Switch checked={integration.dataSync} />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <div className="text-sm font-medium">Features:</div>
                    {integration.features.map((feature, index) => (
                      <div key={index} className="text-xs text-muted-foreground">• {feature}</div>
                    ))}
                  </div>

                  <Button className="w-full" variant="outline">
                    Configure
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="apis" className="space-y-6">
          <div className="space-y-4">
            {apiEndpoints.map((endpoint) => (
              <Card key={endpoint.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <Badge className={`${getMethodColor(endpoint.method)} text-white`}>
                        {endpoint.method}
                      </Badge>
                      <div>
                        <div className="font-medium">{endpoint.name}</div>
                        <code className="text-sm text-muted-foreground">{endpoint.endpoint}</code>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-6">
                      <div className="text-right">
                        <div className="text-sm font-medium">{endpoint.requests.toLocaleString()}</div>
                        <div className="text-xs text-muted-foreground">requests</div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium">{endpoint.responseTime}ms</div>
                        <div className="text-xs text-muted-foreground">avg response</div>
                      </div>
                      <div className={`w-3 h-3 rounded-full ${getStatusColor(endpoint.status)}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="webhooks" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Webhook Events</CardTitle>
                <CardDescription>Real-time event notifications</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {webhookEvents.map((event, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full ${getStatusColor(event.status)}`} />
                      <code className="text-sm">{event.event}</code>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">{event.count.toLocaleString()}</span>
                      <Badge variant={event.status === 'active' ? 'default' : 'secondary'} className="text-xs">
                        {event.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Webhook Configuration</CardTitle>
                <CardDescription>Manage webhook endpoints</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button className="w-full">Add Webhook Endpoint</Button>
                <Button className="w-full" variant="outline">Test Webhooks</Button>
                <Button className="w-full" variant="outline">View Delivery Logs</Button>
                <Button className="w-full" variant="outline">Configure Retries</Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>API Configuration</CardTitle>
                <CardDescription>Manage API settings and security</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button className="w-full">Generate API Key</Button>
                <Button className="w-full" variant="outline">Configure Rate Limits</Button>
                <Button className="w-full" variant="outline">Setup Authentication</Button>
                <Button className="w-full" variant="outline">Manage Permissions</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Integration Settings</CardTitle>
                <CardDescription>Global integration preferences</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm">Auto-sync enabled</span>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Webhook notifications</span>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Error logging</span>
                  <Switch defaultChecked />
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm">Performance monitoring</span>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}