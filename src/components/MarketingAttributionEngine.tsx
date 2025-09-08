import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  TrendingUp, 
  Target, 
  DollarSign, 
  Users, 
  BarChart3, 
  Zap,
  Eye,
  Heart,
  Share2,
  Monitor,
  Smartphone
} from "lucide-react";

interface MarketingChannel {
  id: string;
  name: string;
  type: 'paid' | 'organic' | 'social' | 'email' | 'referral';
  spend: number;
  impressions: number;
  clicks: number;
  conversions: number;
  revenue: number;
  roi: number;
  ctr: number;
  cpc: number;
  cpa: number;
}

interface AttributionModel {
  name: string;
  description: string;
  weight: number;
  revenue: number;
  conversions: number;
  enabled: boolean;
}

interface CampaignPerformance {
  id: string;
  name: string;
  channel: string;
  status: 'active' | 'paused' | 'completed';
  budget: number;
  spent: number;
  impressions: number;
  clicks: number;
  conversions: number;
  revenue: number;
  startDate: string;
  endDate: string;
}

interface CustomerJourneyTouchpoint {
  channel: string;
  position: number;
  users: number;
  percentage: number;
  averageTime: string;
  conversionContribution: number;
}

export function MarketingAttributionEngine() {
  const [totalROI, setTotalROI] = useState(342.5);
  const [marketingSpend, setMarketingSpend] = useState(2450000);
  const [isOptimizing, setIsOptimizing] = useState(false);

  const marketingChannels: MarketingChannel[] = [
    {
      id: '1',
      name: 'Google Ads',
      type: 'paid',
      spend: 450000,
      impressions: 12500000,
      clicks: 125000,
      conversions: 8900,
      revenue: 2340000,
      roi: 520.0,
      ctr: 1.0,
      cpc: 3.60,
      cpa: 50.56
    },
    {
      id: '2',
      name: 'Facebook Ads',
      type: 'social',
      spend: 380000,
      impressions: 8900000,
      clicks: 89000,
      conversions: 6700,
      revenue: 1890000,
      roi: 497.4,
      ctr: 1.0,
      cpc: 4.27,
      cpa: 56.72
    },
    {
      id: '3',
      name: 'Instagram Ads',
      type: 'social',
      spend: 320000,
      impressions: 6700000,
      clicks: 67000,
      conversions: 4800,
      revenue: 1320000,
      roi: 412.5,
      ctr: 1.0,
      cpc: 4.78,
      cpa: 66.67
    },
    {
      id: '4',
      name: 'TikTok Ads',
      type: 'social',
      spend: 280000,
      impressions: 15600000,
      clicks: 156000,
      conversions: 7200,
      revenue: 1680000,
      roi: 600.0,
      ctr: 1.0,
      cpc: 1.79,
      cpa: 38.89
    },
    {
      id: '5',
      name: 'Email Marketing',
      type: 'email',
      spend: 45000,
      impressions: 2300000,
      clicks: 115000,
      conversions: 5600,
      revenue: 890000,
      roi: 1977.8,
      ctr: 5.0,
      cpc: 0.39,
      cpa: 8.04
    },
    {
      id: '6',
      name: 'Organic Search',
      type: 'organic',
      spend: 0,
      impressions: 3400000,
      clicks: 170000,
      conversions: 8900,
      revenue: 1560000,
      roi: 0,
      ctr: 5.0,
      cpc: 0,
      cpa: 0
    }
  ];

  const attributionModels: AttributionModel[] = [
    {
      name: 'First Touch',
      description: 'Credits 100% to the first interaction',
      weight: 15,
      revenue: 1234000,
      conversions: 6780,
      enabled: true
    },
    {
      name: 'Last Touch',
      description: 'Credits 100% to the last interaction before conversion',
      weight: 25,
      revenue: 2100000,
      conversions: 9450,
      enabled: true
    },
    {
      name: 'Linear',
      description: 'Distributes credit equally across all touchpoints',
      weight: 20,
      revenue: 1890000,
      conversions: 8200,
      enabled: true
    },
    {
      name: 'Time Decay',
      description: 'More credit to interactions closer to conversion',
      weight: 25,
      revenue: 2340000,
      conversions: 10200,
      enabled: true
    },
    {
      name: 'Position Based',
      description: '40% first, 40% last, 20% distributed',
      weight: 15,
      revenue: 1560000,
      conversions: 7300,
      enabled: true
    }
  ];

  const campaignPerformance: CampaignPerformance[] = [
    {
      id: '1',
      name: 'Valentine\'s Day Romance',
      channel: 'Facebook Ads',
      status: 'completed',
      budget: 150000,
      spent: 148500,
      impressions: 4200000,
      clicks: 42000,
      conversions: 3200,
      revenue: 890000,
      startDate: '2024-01-15',
      endDate: '2024-02-28'
    },
    {
      id: '2',
      name: 'Summer Dating Campaign',
      channel: 'Google Ads',
      status: 'active',
      budget: 200000,
      spent: 87300,
      impressions: 2800000,
      clicks: 28000,
      conversions: 1950,
      revenue: 567000,
      startDate: '2024-06-01',
      endDate: '2024-08-31'
    },
    {
      id: '3',
      name: 'Gen Z TikTok Blitz',
      channel: 'TikTok Ads',
      status: 'active',
      budget: 180000,
      spent: 156400,
      impressions: 8900000,
      clicks: 89000,
      conversions: 4100,
      revenue: 1230000,
      startDate: '2024-05-15',
      endDate: '2024-07-31'
    },
    {
      id: '4',
      name: 'Pride Month Celebration',
      channel: 'Instagram Ads',
      status: 'completed',
      budget: 120000,
      spent: 119800,
      impressions: 3200000,
      clicks: 32000,
      conversions: 2300,
      revenue: 678000,
      startDate: '2024-06-01',
      endDate: '2024-06-30'
    }
  ];

  const customerJourney: CustomerJourneyTouchpoint[] = [
    { channel: 'Social Media', position: 1, users: 234000, percentage: 45.2, averageTime: '12 days', conversionContribution: 15.3 },
    { channel: 'Google Search', position: 2, users: 189000, percentage: 36.5, averageTime: '5 days', conversionContribution: 28.7 },
    { channel: 'Email', position: 3, users: 156000, percentage: 30.1, averageTime: '3 days', conversionContribution: 12.4 },
    { channel: 'Direct', position: 4, users: 123000, percentage: 23.8, averageTime: '1 day', conversionContribution: 22.1 },
    { channel: 'Referral', position: 5, users: 89000, percentage: 17.2, averageTime: '2 days', conversionContribution: 21.5 }
  ];

  const getChannelTypeColor = (type: string) => {
    switch (type) {
      case 'paid': return 'bg-red-500';
      case 'social': return 'bg-blue-500';
      case 'organic': return 'bg-green-500';
      case 'email': return 'bg-purple-500';
      case 'referral': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'paused': return 'bg-yellow-500';
      case 'completed': return 'bg-blue-500';
      default: return 'bg-gray-500';
    }
  };

  const optimizeAttribution = async () => {
    setIsOptimizing(true);
    // Simulate optimization
    await new Promise(resolve => setTimeout(resolve, 4000));
    setTotalROI(389.2);
    setMarketingSpend(2678000);
    setIsOptimizing(false);
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          Marketing Attribution Engine
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Advanced multi-touch attribution modeling with AI-powered insights, cross-channel analytics, and ROI optimization
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-0 bg-gradient-to-br from-green-500/10 to-green-600/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total ROI</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalROI}%</div>
            <p className="text-xs text-muted-foreground">+47% from last quarter</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-blue-500/10 to-blue-600/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Marketing Spend</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(marketingSpend)}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-purple-500/10 to-purple-600/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Conversions</CardTitle>
            <Target className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {marketingChannels.reduce((sum, channel) => sum + channel.conversions, 0).toLocaleString()}
            </div>
            <p className="text-xs text-muted-foreground">+23% conversion rate</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-orange-500/10 to-orange-600/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue Generated</CardTitle>
            <BarChart3 className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {formatCurrency(marketingChannels.reduce((sum, channel) => sum + channel.revenue, 0))}
            </div>
            <p className="text-xs text-muted-foreground">Attributed revenue</p>
          </CardContent>
        </Card>
      </div>

      {/* Control Panel */}
      <div className="flex gap-4 justify-center">
        <Button 
          onClick={optimizeAttribution} 
          disabled={isOptimizing} 
          size="lg" 
          className="bg-gradient-to-r from-primary to-secondary"
        >
          {isOptimizing ? "Optimizing..." : "Optimize Attribution"}
        </Button>
        <Button variant="outline" size="lg">
          Rebalance Budget
        </Button>
        <Button variant="outline" size="lg">
          Export Report
        </Button>
      </div>

      <Tabs defaultValue="channels" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="channels">Marketing Channels</TabsTrigger>
          <TabsTrigger value="attribution">Attribution Models</TabsTrigger>
          <TabsTrigger value="campaigns">Campaign Performance</TabsTrigger>
          <TabsTrigger value="journey">Customer Journey</TabsTrigger>
        </TabsList>

        <TabsContent value="channels" className="space-y-6">
          <div className="space-y-4">
            {marketingChannels.map((channel) => (
              <Card key={channel.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className={`w-4 h-4 rounded-full ${getChannelTypeColor(channel.type)}`} />
                      <div>
                        <div className="font-medium text-lg">{channel.name}</div>
                        <div className="text-sm text-muted-foreground capitalize">{channel.type} channel</div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-2xl font-bold text-green-600">{channel.roi}%</div>
                      <div className="text-sm text-muted-foreground">ROI</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-6 gap-4 text-sm">
                    <div>
                      <div className="text-muted-foreground">Spend</div>
                      <div className="font-medium">{formatCurrency(channel.spend)}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Impressions</div>
                      <div className="font-medium">{(channel.impressions / 1000000).toFixed(1)}M</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Clicks</div>
                      <div className="font-medium">{channel.clicks.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Conversions</div>
                      <div className="font-medium">{channel.conversions.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Revenue</div>
                      <div className="font-medium text-green-600">{formatCurrency(channel.revenue)}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">CPA</div>
                      <div className="font-medium">${channel.cpa.toFixed(2)}</div>
                    </div>
                  </div>

                  <div className="mt-4">
                    <div className="flex justify-between text-xs mb-1">
                      <span>Performance Score</span>
                      <span>{Math.min(channel.roi / 5, 100).toFixed(1)}%</span>
                    </div>
                    <Progress value={Math.min(channel.roi / 5, 100)} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="attribution" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {attributionModels.map((model, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{model.name}</CardTitle>
                    <Badge variant={model.enabled ? 'default' : 'secondary'}>
                      {model.weight}% weight
                    </Badge>
                  </div>
                  <CardDescription>{model.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-2xl font-bold text-green-600">
                        {formatCurrency(model.revenue)}
                      </div>
                      <div className="text-sm text-muted-foreground">Attributed Revenue</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold">
                        {model.conversions.toLocaleString()}
                      </div>
                      <div className="text-sm text-muted-foreground">Conversions</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Model Weight</span>
                      <span>{model.weight}%</span>
                    </div>
                    <Progress value={model.weight * 4} className="h-2" />
                  </div>

                  <Button className="w-full" variant="outline">
                    View Details
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="campaigns" className="space-y-6">
          <div className="space-y-4">
            {campaignPerformance.map((campaign) => (
              <Card key={campaign.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <div className="font-medium text-lg">{campaign.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {campaign.channel} • {campaign.startDate} to {campaign.endDate}
                      </div>
                    </div>
                    
                    <Badge variant={campaign.status === 'active' ? 'default' : 'secondary'}>
                      {campaign.status.toUpperCase()}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-5 gap-4 text-sm mb-4">
                    <div>
                      <div className="text-muted-foreground">Budget</div>
                      <div className="font-medium">{formatCurrency(campaign.budget)}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Spent</div>
                      <div className="font-medium">{formatCurrency(campaign.spent)}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Impressions</div>
                      <div className="font-medium">{(campaign.impressions / 1000000).toFixed(1)}M</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Conversions</div>
                      <div className="font-medium">{campaign.conversions.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Revenue</div>
                      <div className="font-medium text-green-600">{formatCurrency(campaign.revenue)}</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Budget Utilization</span>
                      <span>{((campaign.spent / campaign.budget) * 100).toFixed(1)}%</span>
                    </div>
                    <Progress value={(campaign.spent / campaign.budget) * 100} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="journey" className="space-y-6">
          <div className="space-y-4">
            {customerJourney.map((touchpoint, index) => (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center text-sm font-bold">
                        {touchpoint.position}
                      </div>
                      <div>
                        <div className="font-medium text-lg">{touchpoint.channel}</div>
                        <div className="text-sm text-muted-foreground">
                          Position {touchpoint.position} in customer journey
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="text-2xl font-bold">{touchpoint.percentage}%</div>
                      <div className="text-sm text-muted-foreground">Touch rate</div>
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-4 text-sm mb-4">
                    <div>
                      <div className="text-muted-foreground">Users</div>
                      <div className="font-medium">{touchpoint.users.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Avg Time</div>
                      <div className="font-medium">{touchpoint.averageTime}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Conversion Impact</div>
                      <div className="font-medium">{touchpoint.conversionContribution}%</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Position</div>
                      <div className="font-medium">#{touchpoint.position}</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Conversion Contribution</span>
                      <span>{touchpoint.conversionContribution}%</span>
                    </div>
                    <Progress value={touchpoint.conversionContribution * 4} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}