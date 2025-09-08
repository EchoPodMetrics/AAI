import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { 
  DollarSign,
  Users,
  TrendingUp,
  TrendingDown,
  Calendar,
  Globe,
  Smartphone,
  Monitor,
  Heart,
  MessageCircle,
  Crown,
  Star,
  Target,
  PieChart,
  BarChart3,
  LineChart,
  Download,
  RefreshCw,
  Filter
} from 'lucide-react';

interface RevenueMetric {
  period: string;
  revenue: number;
  growth: number;
  subscribers: number;
  arpu: number;
  churn: number;
}

interface UserMetric {
  category: string;
  current: number;
  previous: number;
  growth: number;
  target: number;
}

interface GeographicData {
  country: string;
  users: number;
  revenue: number;
  growth: number;
  marketShare: number;
}

interface FeatureUsage {
  feature: string;
  usage: number;
  adoption: number;
  satisfaction: number;
  revenue: number;
}

export const BusinessIntelligenceDashboard: React.FC = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('30d');
  const [refreshing, setRefreshing] = useState(false);
  const { toast } = useToast();

  // Mock data
  const revenueMetrics: RevenueMetric[] = [
    {
      period: 'This Month',
      revenue: 145000,
      growth: 15.2,
      subscribers: 2847,
      arpu: 50.94,
      churn: 3.2
    },
    {
      period: 'Last Month',
      revenue: 126000,
      growth: 12.8,
      subscribers: 2456,
      arpu: 51.30,
      churn: 4.1
    },
    {
      period: 'This Quarter',
      revenue: 420000,
      growth: 18.5,
      subscribers: 8243,
      arpu: 50.97,
      churn: 3.5
    }
  ];

  const userMetrics: UserMetric[] = [
    {
      category: 'Total Users',
      current: 24567,
      previous: 21890,
      growth: 12.2,
      target: 30000
    },
    {
      category: 'Active Users (MAU)',
      current: 18234,
      previous: 16789,
      growth: 8.6,
      target: 22000
    },
    {
      category: 'Premium Users',
      current: 2847,
      previous: 2456,
      growth: 15.9,
      target: 4000
    },
    {
      category: 'New Registrations',
      current: 1234,
      previous: 1089,
      growth: 13.3,
      target: 1500
    }
  ];

  const geographicData: GeographicData[] = [
    {
      country: 'United States',
      users: 9856,
      revenue: 58200,
      growth: 14.5,
      marketShare: 40.1
    },
    {
      country: 'United Kingdom',
      users: 4567,
      revenue: 27400,
      growth: 18.2,
      marketShare: 18.6
    },
    {
      country: 'Canada',
      users: 2890,
      revenue: 17300,
      growth: 12.8,
      marketShare: 11.8
    },
    {
      country: 'Australia',
      users: 2123,
      revenue: 12700,
      growth: 22.1,
      marketShare: 8.6
    },
    {
      country: 'Germany',
      users: 1789,
      revenue: 10700,
      growth: 8.9,
      marketShare: 7.3
    }
  ];

  const featureUsage: FeatureUsage[] = [
    {
      feature: 'Smart Matching',
      usage: 89.5,
      adoption: 94.2,
      satisfaction: 4.7,
      revenue: 45000
    },
    {
      feature: 'Video Calls',
      usage: 67.3,
      adoption: 72.8,
      satisfaction: 4.5,
      revenue: 28000
    },
    {
      feature: 'AI Message Assistant',
      usage: 78.9,
      adoption: 81.4,
      satisfaction: 4.6,
      revenue: 32000
    },
    {
      feature: 'Profile Boost',
      usage: 45.2,
      adoption: 58.7,
      satisfaction: 4.2,
      revenue: 18000
    },
    {
      feature: 'Super Likes',
      usage: 56.8,
      adoption: 64.3,
      satisfaction: 4.3,
      revenue: 22000
    }
  ];

  const handleRefreshData = async () => {
    setRefreshing(true);
    await new Promise(resolve => setTimeout(resolve, 2000));
    setRefreshing(false);
    toast({
      title: "Data Refreshed",
      description: "Business intelligence data has been updated."
    });
  };

  const handleExportReport = () => {
    toast({
      title: "Report Exported",
      description: "Business intelligence report has been downloaded as PDF."
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatPercentage = (value: number, showSign: boolean = true) => {
    const sign = showSign && value > 0 ? '+' : '';
    return `${sign}${value.toFixed(1)}%`;
  };

  const getGrowthColor = (growth: number) => {
    return growth >= 0 ? 'text-green-600' : 'text-red-600';
  };

  const getGrowthIcon = (growth: number) => {
    return growth >= 0 ? <TrendingUp className="h-4 w-4" /> : <TrendingDown className="h-4 w-4" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Business Intelligence Dashboard</h1>
          <p className="text-muted-foreground">
            Comprehensive analytics and insights for data-driven decisions
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7d">Last 7 Days</SelectItem>
              <SelectItem value="30d">Last 30 Days</SelectItem>
              <SelectItem value="90d">Last 90 Days</SelectItem>
              <SelectItem value="1y">Last Year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={handleRefreshData} disabled={refreshing}>
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
          <Button onClick={handleExportReport}>
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Key Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <DollarSign className="h-5 w-5 text-green-500" />
                <div>
                  <div className="text-2xl font-bold">{formatCurrency(revenueMetrics[0].revenue)}</div>
                  <div className="text-sm text-muted-foreground">Monthly Revenue</div>
                </div>
              </div>
              <div className={`flex items-center space-x-1 ${getGrowthColor(revenueMetrics[0].growth)}`}>
                {getGrowthIcon(revenueMetrics[0].growth)}
                <span className="text-sm font-semibold">
                  {formatPercentage(revenueMetrics[0].growth)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Users className="h-5 w-5 text-blue-500" />
                <div>
                  <div className="text-2xl font-bold">{userMetrics[0].current.toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground">Total Users</div>
                </div>
              </div>
              <div className={`flex items-center space-x-1 ${getGrowthColor(userMetrics[0].growth)}`}>
                {getGrowthIcon(userMetrics[0].growth)}
                <span className="text-sm font-semibold">
                  {formatPercentage(userMetrics[0].growth)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Crown className="h-5 w-5 text-purple-500" />
                <div>
                  <div className="text-2xl font-bold">{userMetrics[2].current.toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground">Premium Users</div>
                </div>
              </div>
              <div className={`flex items-center space-x-1 ${getGrowthColor(userMetrics[2].growth)}`}>
                {getGrowthIcon(userMetrics[2].growth)}
                <span className="text-sm font-semibold">
                  {formatPercentage(userMetrics[2].growth)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Target className="h-5 w-5 text-orange-500" />
                <div>
                  <div className="text-2xl font-bold">{formatCurrency(revenueMetrics[0].arpu)}</div>
                  <div className="text-sm text-muted-foreground">ARPU</div>
                </div>
              </div>
              <div className="text-sm text-muted-foreground">
                Per User/Month
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="revenue" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="revenue">Revenue</TabsTrigger>
          <TabsTrigger value="users">Users</TabsTrigger>
          <TabsTrigger value="geography">Geography</TabsTrigger>
          <TabsTrigger value="features">Features</TabsTrigger>
          <TabsTrigger value="predictions">Predictions</TabsTrigger>
        </TabsList>

        <TabsContent value="revenue" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Revenue Trends</CardTitle>
                  <CardDescription>
                    Monthly recurring revenue and growth patterns
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {revenueMetrics.map((metric, index) => (
                      <div key={index} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold">{metric.period}</h3>
                          <div className={`flex items-center space-x-1 ${getGrowthColor(metric.growth)}`}>
                            {getGrowthIcon(metric.growth)}
                            <span className="font-semibold">
                              {formatPercentage(metric.growth)}
                            </span>
                          </div>
                        </div>
                        <div className="grid grid-cols-4 gap-4 text-sm">
                          <div>
                            <div className="text-muted-foreground">Revenue</div>
                            <div className="font-bold text-lg">{formatCurrency(metric.revenue)}</div>
                          </div>
                          <div>
                            <div className="text-muted-foreground">Subscribers</div>
                            <div className="font-semibold">{metric.subscribers.toLocaleString()}</div>
                          </div>
                          <div>
                            <div className="text-muted-foreground">ARPU</div>
                            <div className="font-semibold">{formatCurrency(metric.arpu)}</div>
                          </div>
                          <div>
                            <div className="text-muted-foreground">Churn Rate</div>
                            <div className="font-semibold">{metric.churn}%</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Revenue Breakdown</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Premium Subscriptions</span>
                        <span className="font-semibold">78%</span>
                      </div>
                      <Progress value={78} className="h-2" />
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>In-App Purchases</span>
                        <span className="font-semibold">15%</span>
                      </div>
                      <Progress value={15} className="h-2" />
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Advertising</span>
                        <span className="font-semibold">5%</span>
                      </div>
                      <Progress value={5} className="h-2" />
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Other</span>
                        <span className="font-semibold">2%</span>
                      </div>
                      <Progress value={2} className="h-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {userMetrics.map((metric, index) => (
              <Card key={index}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-semibold">{metric.category}</h3>
                    <div className={`flex items-center space-x-1 ${getGrowthColor(metric.growth)}`}>
                      {getGrowthIcon(metric.growth)}
                      <span className="text-sm font-semibold">
                        {formatPercentage(metric.growth)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-2xl font-bold">{metric.current.toLocaleString()}</span>
                      <span className="text-sm text-muted-foreground">
                        Target: {metric.target.toLocaleString()}
                      </span>
                    </div>
                    <Progress value={(metric.current / metric.target) * 100} className="h-2" />
                    <div className="text-sm text-muted-foreground">
                      Previous: {metric.previous.toLocaleString()}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="geography" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Geographic Performance</CardTitle>
              <CardDescription>
                User distribution and revenue by country
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {geographicData.map((country, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-2">
                        <Globe className="h-5 w-5 text-blue-500" />
                        <h3 className="font-semibold">{country.country}</h3>
                        <Badge variant="outline">
                          {country.marketShare}% market share
                        </Badge>
                      </div>
                      <div className={`flex items-center space-x-1 ${getGrowthColor(country.growth)}`}>
                        {getGrowthIcon(country.growth)}
                        <span className="text-sm font-semibold">
                          {formatPercentage(country.growth)}
                        </span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <div className="text-muted-foreground">Users</div>
                        <div className="font-semibold">{country.users.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Revenue</div>
                        <div className="font-semibold">{formatCurrency(country.revenue)}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">ARPU</div>
                        <div className="font-semibold">
                          {formatCurrency(country.revenue / country.users)}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="features" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Feature Performance</CardTitle>
              <CardDescription>
                Usage, adoption, and revenue impact by feature
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {featureUsage.map((feature, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold">{feature.feature}</h3>
                      <div className="flex items-center space-x-2">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <span className="text-sm font-semibold">{feature.satisfaction}/5.0</span>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <div className="text-muted-foreground">Usage Rate</div>
                        <div className="font-semibold">{feature.usage}%</div>
                        <Progress value={feature.usage} className="h-1 mt-1" />
                      </div>
                      <div>
                        <div className="text-muted-foreground">Adoption Rate</div>
                        <div className="font-semibold">{feature.adoption}%</div>
                        <Progress value={feature.adoption} className="h-1 mt-1" />
                      </div>
                      <div>
                        <div className="text-muted-foreground">Satisfaction</div>
                        <div className="font-semibold">{feature.satisfaction}/5.0</div>
                        <Progress value={(feature.satisfaction / 5) * 100} className="h-1 mt-1" />
                      </div>
                      <div>
                        <div className="text-muted-foreground">Revenue Impact</div>
                        <div className="font-semibold">{formatCurrency(feature.revenue)}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="predictions" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Revenue Forecast</CardTitle>
                <CardDescription>
                  Projected revenue for next 6 months
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-3xl font-bold text-green-600">
                    {formatCurrency(945000)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Projected 6-month revenue
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Conservative Estimate:</span>
                      <span className="font-semibold">{formatCurrency(850000)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Optimistic Estimate:</span>
                      <span className="font-semibold">{formatCurrency(1100000)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Confidence Level:</span>
                      <span className="font-semibold">85%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>User Growth Forecast</CardTitle>
                <CardDescription>
                  Projected user growth for next 6 months
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-3xl font-bold text-blue-600">
                    45,600
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Projected total users in 6 months
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Monthly Growth Rate:</span>
                      <span className="font-semibold">12.5%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Premium Conversion:</span>
                      <span className="font-semibold">16.8%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Churn Rate:</span>
                      <span className="font-semibold">2.8%</span>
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
};