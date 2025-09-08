import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  DollarSign, 
  TrendingUp, 
  Users, 
  CreditCard, 
  Target, 
  Zap,
  Crown,
  Gift,
  Gem,
  Sparkles,
  Calculator,
  BarChart3
} from 'lucide-react';

export function RevenueOptimizationHub() {
  const [totalRevenue, setTotalRevenue] = useState(24780000);
  const [monthlyGrowth, setMonthlyGrowth] = useState(23.4);

  const revenueMetrics = [
    { label: 'Total Revenue (YTD)', value: `$${(totalRevenue / 1000000).toFixed(1)}M`, icon: <DollarSign className="h-5 w-5" />, change: '+156%' },
    { label: 'Monthly Growth', value: `${monthlyGrowth}%`, icon: <TrendingUp className="h-5 w-5" />, change: '+8.2%' },
    { label: 'Premium Conversion', value: '12.7%', icon: <Crown className="h-5 w-5" />, change: '+4.1%' },
    { label: 'ARPU', value: '$47.32', icon: <Users className="h-5 w-5" />, change: '+19%' },
  ];

  const revenueStreams = [
    { stream: 'Premium Subscriptions', revenue: 18420000, percentage: 74.3, growth: '+28%' },
    { stream: 'Super Likes & Boosts', revenue: 3240000, percentage: 13.1, growth: '+45%' },
    { stream: 'Concierge Services', revenue: 1890000, percentage: 7.6, growth: '+67%' },
    { stream: 'Virtual Gifts', revenue: 780000, percentage: 3.1, growth: '+123%' },
    { stream: 'Profile Verification', revenue: 450000, percentage: 1.8, growth: '+89%' },
  ];

  const pricingExperiments = [
    { 
      name: 'Dynamic Pricing Algorithm', 
      status: 'active', 
      improvement: '+23%',
      description: 'AI-powered real-time pricing optimization',
      impact: 'High'
    },
    { 
      name: 'Tiered Premium Plans', 
      status: 'testing', 
      improvement: '+15%',
      description: 'Multiple premium tiers for different user segments',
      impact: 'Medium'
    },
    { 
      name: 'Seasonal Promotions', 
      status: 'active', 
      improvement: '+31%',
      description: 'Holiday and event-based pricing strategies',
      impact: 'High'
    },
    { 
      name: 'Freemium Conversion Funnels', 
      status: 'active', 
      improvement: '+19%',
      description: 'Optimized upgrade pathways for free users',
      impact: 'Medium'
    },
  ];

  const conversionOptimization = [
    { 
      feature: 'Smart Paywall Placement', 
      conversionRate: 18.3, 
      revenue: 2340000,
      description: 'AI determines optimal paywall timing'
    },
    { 
      feature: 'Personalized Upgrade Prompts', 
      conversionRate: 15.7, 
      revenue: 1890000,
      description: 'Custom messaging based on user behavior'
    },
    { 
      feature: 'Social Proof Integration', 
      conversionRate: 14.2, 
      revenue: 1650000,
      description: 'Show success stories at key moments'
    },
    { 
      feature: 'Limited Time Offers', 
      conversionRate: 22.1, 
      revenue: 2780000,
      description: 'Urgency-driven conversion tactics'
    },
  ];

  const revenueProjections = [
    { month: 'Jan', actual: 1.8, projected: 1.7, target: 2.0 },
    { month: 'Feb', actual: 2.1, projected: 1.9, target: 2.2 },
    { month: 'Mar', actual: 2.4, projected: 2.2, target: 2.5 },
    { month: 'Apr', actual: 2.8, projected: 2.5, target: 2.8 },
    { month: 'May', actual: 3.2, projected: 2.8, target: 3.1 },
    { month: 'Jun', actual: 0, projected: 3.4, target: 3.5 },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Revenue Optimization Command Center</h1>
        <p className="text-muted-foreground">Advanced monetization strategies and revenue growth analytics</p>
      </div>

      {/* Revenue Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {revenueMetrics.map((metric, index) => (
          <Card key={index} className="border-2 border-green-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{metric.label}</p>
                  <p className="text-2xl font-bold text-green-600">{metric.value}</p>
                  <p className="text-xs text-green-600">{metric.change}</p>
                </div>
                <div className="text-green-600">{metric.icon}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="streams" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="streams">Revenue Streams</TabsTrigger>
          <TabsTrigger value="optimization">Conversion</TabsTrigger>
          <TabsTrigger value="pricing">Pricing Tests</TabsTrigger>
          <TabsTrigger value="projections">Projections</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="streams" className="space-y-4">
          <div className="grid gap-4">
            {revenueStreams.map((stream, index) => (
              <Card key={index}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{stream.stream}</CardTitle>
                    <Badge className="bg-green-100 text-green-800">
                      {stream.growth}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Revenue</p>
                      <p className="text-2xl font-bold">${(stream.revenue / 1000000).toFixed(1)}M</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Share</p>
                      <p className="text-2xl font-bold">{stream.percentage}%</p>
                    </div>
                    <div>
                      <Progress value={stream.percentage} className="h-3 mt-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="optimization" className="space-y-4">
          <div className="grid gap-4">
            {conversionOptimization.map((feature, index) => (
              <Card key={index}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Target className="h-5 w-5" />
                      {feature.feature}
                    </CardTitle>
                    <Badge variant="default">
                      {feature.conversionRate}% CVR
                    </Badge>
                  </div>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Monthly Revenue</p>
                      <p className="text-2xl font-bold">${(feature.revenue / 1000000).toFixed(1)}M</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Conversion Rate</p>
                      <Progress value={feature.conversionRate} className="h-3 mt-1" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="pricing" className="space-y-4">
          <div className="grid gap-4">
            {pricingExperiments.map((experiment, index) => (
              <Card key={index}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{experiment.name}</CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge 
                        variant={experiment.status === 'active' ? 'default' : 'secondary'}
                      >
                        {experiment.status}
                      </Badge>
                      <Badge className="bg-green-100 text-green-800">
                        {experiment.improvement}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">{experiment.description}</p>
                    <Badge 
                      variant={experiment.impact === 'High' ? 'default' : 'outline'}
                    >
                      {experiment.impact} Impact
                    </Badge>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="projections" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Revenue Projections vs Actuals
              </CardTitle>
              <CardDescription>Monthly revenue tracking and forecasting</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {revenueProjections.map((data, index) => (
                  <div key={index} className="grid grid-cols-4 gap-4 items-center p-3 border rounded-lg">
                    <div className="font-medium">{data.month}</div>
                    <div>
                      <p className="text-sm text-muted-foreground">Actual</p>
                      <p className="text-lg font-bold text-green-600">
                        {data.actual ? `$${data.actual}M` : 'TBD'}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Projected</p>
                      <p className="text-lg font-bold text-blue-600">${data.projected}M</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Target</p>
                      <p className="text-lg font-bold text-purple-600">${data.target}M</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="h-5 w-5" />
                  Revenue Per Feature
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-sm">AI Matching</span>
                  <span className="font-medium">$8.7M</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Premium Chat</span>
                  <span className="font-medium">$6.2M</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Profile Boosts</span>
                  <span className="font-medium">$4.1M</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm">Video Calls</span>
                  <span className="font-medium">$3.8M</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Gem className="h-5 w-5" />
                  Premium Metrics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="text-center">
                  <p className="text-3xl font-bold text-purple-600">847K</p>
                  <p className="text-sm text-muted-foreground">Premium Users</p>
                </div>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <p className="text-xl font-bold">$89.50</p>
                    <p className="text-xs text-muted-foreground">Avg LTV</p>
                  </div>
                  <div>
                    <p className="text-xl font-bold">91%</p>
                    <p className="text-xs text-muted-foreground">Retention</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5" />
                  Growth Opportunities
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Alert>
                  <TrendingUp className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Untapped potential:</strong> $12M+ additional revenue possible with AI-driven upsells
                  </AlertDescription>
                </Alert>
                <Button className="w-full" variant="outline">
                  <Zap className="h-4 w-4 mr-2" />
                  Deploy Revenue AI
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}