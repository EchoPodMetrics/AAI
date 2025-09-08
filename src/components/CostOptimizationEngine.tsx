import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  TrendingDown, 
  DollarSign, 
  Server, 
  Zap, 
  Database, 
  Globe,
  Cpu,
  HardDrive,
  Wifi,
  BarChart3,
  Target,
  CheckCircle
} from 'lucide-react';

export function CostOptimizationEngine() {
  const [monthlySavings, setMonthlySavings] = useState(847320);
  const [optimizationScore, setOptimizationScore] = useState(94.7);

  const costMetrics = [
    { metric: 'Monthly Savings', value: `$${(monthlySavings / 1000).toFixed(0)}K`, change: '+67%', icon: <TrendingDown className="h-5 w-5" /> },
    { metric: 'Optimization Score', value: `${optimizationScore}%`, change: '+12%', icon: <Target className="h-5 w-5" /> },
    { metric: 'Infrastructure Cost', value: '$234K', change: '-34%', icon: <Server className="h-5 w-5" /> },
    { metric: 'Total Cost Reduction', value: '47%', change: 'YTD', icon: <BarChart3 className="h-5 w-5" /> },
  ];

  const costBreakdown = [
    { 
      category: 'Cloud Infrastructure', 
      current: 234000, 
      optimized: 156000, 
      savings: 78000,
      percentage: 33.3,
      optimization: 'Auto-scaling & reserved instances'
    },
    { 
      category: 'Database Operations', 
      current: 189000, 
      optimized: 98000, 
      savings: 91000,
      percentage: 48.1,
      optimization: 'Query optimization & read replicas'
    },
    { 
      category: 'CDN & Bandwidth', 
      current: 145000, 
      optimized: 87000, 
      savings: 58000,
      percentage: 40.0,
      optimization: 'Smart caching & compression'
    },
    { 
      category: 'AI/ML Processing', 
      current: 198000, 
      optimized: 134000, 
      savings: 64000,
      percentage: 32.3,
      optimization: 'GPU optimization & batch processing'
    },
    { 
      category: 'Third-party APIs', 
      current: 87000, 
      optimized: 56000, 
      savings: 31000,
      percentage: 35.6,
      optimization: 'API rate limiting & caching'
    },
  ];

  const optimizationStrategies = [
    {
      strategy: 'Dynamic Resource Scaling',
      impact: '$234K annual savings',
      status: 'active',
      description: 'AI-powered auto-scaling based on traffic patterns and user behavior',
      roi: '847%'
    },
    {
      strategy: 'Database Query Optimization',
      impact: '$189K annual savings',
      status: 'active',
      description: 'Automated query analysis and optimization with intelligent indexing',
      roi: '672%'
    },
    {
      strategy: 'Multi-Cloud Cost Arbitrage',
      impact: '$156K annual savings',
      status: 'active',
      description: 'Dynamic workload distribution across multiple cloud providers',
      roi: '534%'
    },
    {
      strategy: 'Edge Computing Optimization',
      impact: '$123K annual savings',
      status: 'testing',
      description: 'Processing optimization at edge locations for reduced latency costs',
      roi: '789%'
    },
  ];

  const resourceUtilization = [
    { resource: 'CPU Utilization', current: 67, optimal: 85, efficiency: 78.8 },
    { resource: 'Memory Usage', current: 72, optimal: 90, efficiency: 80.0 },
    { resource: 'Storage I/O', current: 45, optimal: 75, efficiency: 60.0 },
    { resource: 'Network Bandwidth', current: 89, optimal: 95, efficiency: 93.7 },
  ];

  const costPredictions = [
    { month: 'Current', actual: 853000, predicted: 853000, optimized: 521000 },
    { month: 'Next Month', actual: null, predicted: 867000, optimized: 498000 },
    { month: 'Month +2', actual: null, predicted: 881000, optimized: 476000 },
    { month: 'Month +3', actual: null, predicted: 896000, optimized: 455000 },
  ];

  const environmentalImpact = [
    { metric: 'Carbon Footprint Reduction', value: '67%', impact: '1,247 tons CO2 saved' },
    { metric: 'Energy Efficiency Gain', value: '89%', impact: '2.4M kWh saved annually' },
    { metric: 'Green Computing Score', value: '94/100', impact: 'Industry leading sustainability' },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Cost Optimization Engine</h1>
        <p className="text-muted-foreground">AI-powered cost reduction and resource optimization</p>
      </div>

      {/* Cost Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {costMetrics.map((metric, index) => (
          <Card key={index} className="border-2 border-green-200 bg-green-50">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{metric.metric}</p>
                  <p className="text-2xl font-bold text-green-600">{metric.value}</p>
                  <p className="text-xs text-green-600">{metric.change}</p>
                </div>
                <div className="text-green-600">{metric.icon}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="breakdown" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="breakdown">Cost Breakdown</TabsTrigger>
          <TabsTrigger value="strategies">Optimization</TabsTrigger>
          <TabsTrigger value="utilization">Resource Usage</TabsTrigger>
          <TabsTrigger value="predictions">Predictions</TabsTrigger>
          <TabsTrigger value="sustainability">Sustainability</TabsTrigger>
        </TabsList>

        <TabsContent value="breakdown" className="space-y-4">
          <div className="grid gap-4">
            {costBreakdown.map((item, index) => (
              <Card key={index}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-center mb-3">
                    <div>
                      <h4 className="font-medium">{item.category}</h4>
                      <p className="text-sm text-muted-foreground">{item.optimization}</p>
                    </div>
                    <Badge className="bg-green-100 text-green-800">
                      ${(item.savings / 1000).toFixed(0)}K saved
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-4 gap-4 mb-3">
                    <div>
                      <p className="text-sm text-muted-foreground">Current</p>
                      <p className="text-lg font-bold">${(item.current / 1000).toFixed(0)}K</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Optimized</p>
                      <p className="text-lg font-bold text-green-600">${(item.optimized / 1000).toFixed(0)}K</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Savings</p>
                      <p className="text-lg font-bold text-green-600">${(item.savings / 1000).toFixed(0)}K</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Reduction</p>
                      <p className="text-lg font-bold text-green-600">{item.percentage.toFixed(1)}%</p>
                    </div>
                  </div>
                  
                  <Progress value={item.percentage} className="h-2" />
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="strategies" className="space-y-4">
          <div className="grid gap-4">
            {optimizationStrategies.map((strategy, index) => (
              <Card key={index}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{strategy.strategy}</CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge variant={strategy.status === 'active' ? 'default' : 'secondary'}>
                        {strategy.status}
                      </Badge>
                      <Badge className="bg-purple-100 text-purple-800">
                        {strategy.roi} ROI
                      </Badge>
                    </div>
                  </div>
                  <CardDescription>{strategy.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">Annual Impact</p>
                      <p className="text-xl font-bold text-green-600">{strategy.impact}</p>
                    </div>
                    <Button size="sm" variant="outline">
                      <Zap className="h-4 w-4 mr-2" />
                      {strategy.status === 'active' ? 'Monitor' : 'Deploy'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="utilization" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Cpu className="h-5 w-5" />
                Resource Utilization Efficiency
              </CardTitle>
              <CardDescription>Current vs optimal resource usage</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {resourceUtilization.map((resource, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between">
                      <span className="font-medium">{resource.resource}</span>
                      <span className="text-sm text-muted-foreground">
                        {resource.efficiency}% efficiency
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Current: {resource.current}%</p>
                        <Progress value={resource.current} className="h-2" />
                      </div>
                      <div>
                        <p className="text-xs text-muted-foreground mb-1">Optimal: {resource.optimal}%</p>
                        <Progress value={resource.optimal} className="h-2" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="predictions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Cost Predictions & Projections
              </CardTitle>
              <CardDescription>AI-powered cost forecasting with optimization scenarios</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {costPredictions.map((prediction, index) => (
                  <div key={index} className="grid grid-cols-4 gap-4 items-center p-3 border rounded-lg">
                    <div className="font-medium">{prediction.month}</div>
                    <div>
                      <p className="text-sm text-muted-foreground">Baseline</p>
                      <p className="font-medium">
                        {prediction.actual ? `$${(prediction.actual / 1000).toFixed(0)}K` : 
                         `$${(prediction.predicted / 1000).toFixed(0)}K`}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Optimized</p>
                      <p className="font-medium text-green-600">${(prediction.optimized / 1000).toFixed(0)}K</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Savings</p>
                      <p className="font-bold text-green-600">
                        ${((prediction.predicted - prediction.optimized) / 1000).toFixed(0)}K
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sustainability" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {environmentalImpact.map((item, index) => (
              <Card key={index}>
                <CardContent className="p-4">
                  <div className="text-center">
                    <div className="flex justify-center mb-2">
                      <Globe className="h-8 w-8 text-green-600" />
                    </div>
                    <h4 className="font-medium mb-1">{item.metric}</h4>
                    <p className="text-3xl font-bold text-green-600 mb-1">{item.value}</p>
                    <p className="text-sm text-muted-foreground">{item.impact}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Alert>
            <CheckCircle className="h-4 w-4" />
            <AlertDescription>
              Your optimization strategies have achieved carbon neutrality and positioned AmorifyAI as an 
              industry leader in sustainable technology operations.
            </AlertDescription>
          </Alert>
        </TabsContent>
      </Tabs>

      <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-800">
            <DollarSign className="h-6 w-6" />
            Founder Financial Impact
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="text-center">
              <p className="text-4xl font-bold text-green-600">$10.2M</p>
              <p className="text-sm text-muted-foreground">Annual cost savings achieved</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-bold text-blue-600">73%</p>
              <p className="text-sm text-muted-foreground">Profit margin improvement</p>
            </div>
            <div className="text-center">
              <p className="text-4xl font-bold text-purple-600">$168M</p>
              <p className="text-sm text-muted-foreground">Additional founder value created</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}