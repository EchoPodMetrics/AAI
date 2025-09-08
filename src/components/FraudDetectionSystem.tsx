import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Shield, 
  AlertTriangle, 
  Eye, 
  Brain, 
  Activity, 
  Users, 
  CreditCard,
  MapPin,
  Clock,
  TrendingUp
} from 'lucide-react';

export function FraudDetectionSystem() {
  const [activeThreats, setActiveThreats] = useState(23);
  const [riskScore, setRiskScore] = useState(7.2);

  const threatIndicators = [
    { type: 'Fake Profiles', count: 8, severity: 'high', trend: '+12%' },
    { type: 'Payment Fraud', count: 4, severity: 'critical', trend: '+5%' },
    { type: 'Bot Activity', count: 15, severity: 'medium', trend: '-8%' },
    { type: 'Spam Messages', count: 32, severity: 'low', trend: '+3%' },
  ];

  const mlModels = [
    { name: 'Profile Authenticity AI', accuracy: 94.7, status: 'active', processed: '12.4K' },
    { name: 'Behavioral Analysis ML', accuracy: 91.2, status: 'active', processed: '8.9K' },
    { name: 'Payment Pattern AI', accuracy: 97.1, status: 'active', processed: '3.2K' },
    { name: 'Content Verification ML', accuracy: 89.8, status: 'training', processed: '5.7K' },
  ];

  const recentAlerts = [
    { id: 1, type: 'Suspicious Login', user: 'user_8472', risk: 'high', time: '2m ago' },
    { id: 2, type: 'Multiple Accounts', user: 'user_9183', risk: 'medium', time: '5m ago' },
    { id: 3, type: 'Payment Anomaly', user: 'user_7394', risk: 'critical', time: '8m ago' },
    { id: 4, type: 'Fake Photo Detected', user: 'user_5629', risk: 'high', time: '12m ago' },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Advanced Fraud Detection System</h1>
        <p className="text-muted-foreground">AI-powered security and fraud prevention</p>
      </div>

      {/* Real-time Threat Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Active Threats</p>
                <p className="text-2xl font-bold text-red-600">{activeThreats}</p>
              </div>
              <Shield className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Risk Score</p>
                <p className="text-2xl font-bold text-orange-600">{riskScore}/10</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">ML Models Active</p>
                <p className="text-2xl font-bold text-green-600">4/4</p>
              </div>
              <Brain className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Prevention Rate</p>
                <p className="text-2xl font-bold text-blue-600">98.4%</p>
              </div>
              <Eye className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="threats" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="threats">Threat Analysis</TabsTrigger>
          <TabsTrigger value="models">ML Models</TabsTrigger>
          <TabsTrigger value="alerts">Live Alerts</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="threats" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {threatIndicators.map((threat, index) => (
              <Card key={index}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{threat.type}</CardTitle>
                    <Badge 
                      variant={threat.severity === 'critical' ? 'destructive' : 
                              threat.severity === 'high' ? 'default' : 'secondary'}
                    >
                      {threat.severity}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-3xl font-bold">{threat.count}</p>
                      <p className="text-sm text-muted-foreground">Active incidents</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium">{threat.trend}</p>
                      <p className="text-xs text-muted-foreground">vs last hour</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="models" className="space-y-4">
          <div className="grid gap-4">
            {mlModels.map((model, index) => (
              <Card key={index}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{model.name}</CardTitle>
                    <Badge variant={model.status === 'active' ? 'default' : 'secondary'}>
                      {model.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div>
                      <div className="flex justify-between mb-2">
                        <span className="text-sm">Accuracy</span>
                        <span className="text-sm font-medium">{model.accuracy}%</span>
                      </div>
                      <Progress value={model.accuracy} className="h-2" />
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Processed today:</span>
                      <span className="font-medium">{model.processed}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Real-time Security Alerts
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentAlerts.map((alert) => (
                  <Alert key={alert.id}>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription className="flex items-center justify-between">
                      <div>
                        <strong>{alert.type}</strong> - {alert.user}
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={alert.risk === 'critical' ? 'destructive' : 'default'}>
                          {alert.risk}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{alert.time}</span>
                        <Button size="sm" variant="outline">Investigate</Button>
                      </div>
                    </AlertDescription>
                  </Alert>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Fraud Prevention Impact</CardTitle>
                <CardDescription>Estimated losses prevented this month</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <p className="text-4xl font-bold text-green-600">$2.4M</p>
                  <p className="text-sm text-muted-foreground">+18% vs last month</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Detection Efficiency</CardTitle>
                <CardDescription>Average response time to threats</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center">
                  <p className="text-4xl font-bold text-blue-600">1.2s</p>
                  <p className="text-sm text-muted-foreground">Real-time detection</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}