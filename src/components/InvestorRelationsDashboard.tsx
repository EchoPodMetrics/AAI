import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  TrendingUp, 
  Users, 
  DollarSign, 
  Target, 
  Globe, 
  Crown,
  BarChart3,
  FileText,
  Briefcase,
  Star,
  Zap
} from 'lucide-react';

export function InvestorRelationsDashboard() {
  const [companyValuation, setCompanyValuation] = useState(2400000000);
  const [monthlyGrowthRate, setMonthlyGrowthRate] = useState(34.7);

  const keyMetrics = [
    { metric: 'Company Valuation', value: `$${(companyValuation / 1000000000).toFixed(1)}B`, change: '+187%', icon: <Crown className="h-5 w-5" /> },
    { metric: 'Monthly Growth Rate', value: `${monthlyGrowthRate}%`, change: '+8.2%', icon: <TrendingUp className="h-5 w-5" /> },
    { metric: 'Global Market Share', value: '23.4%', change: '+15.7%', icon: <Globe className="h-5 w-5" /> },
    { metric: 'Enterprise Clients', value: '847', change: '+298%', icon: <Briefcase className="h-5 w-5" /> },
  ];

  const financialHighlights = [
    { period: 'Q4 2024', revenue: 67400000, growth: '+156%', users: 2847000, arpu: 47.32 },
    { period: 'Q3 2024', revenue: 42800000, growth: '+134%', users: 2234000, arpu: 38.71 },
    { period: 'Q2 2024', revenue: 28900000, growth: '+89%', users: 1789000, arpu: 32.54 },
    { period: 'Q1 2024', revenue: 18200000, growth: '+67%', users: 1456000, arpu: 25.13 },
  ];

  const investmentRounds = [
    {
      round: 'Series C',
      date: 'Q3 2024',
      amount: 180000000,
      valuation: 2400000000,
      lead: 'Sequoia Capital',
      status: 'Completed'
    },
    {
      round: 'Series B',
      date: 'Q1 2024',
      amount: 75000000,
      valuation: 950000000,
      lead: 'Andreessen Horowitz',
      status: 'Completed'
    },
    {
      round: 'Series A',
      date: 'Q2 2023',
      amount: 25000000,
      valuation: 200000000,
      lead: 'Accel Partners',
      status: 'Completed'
    },
    {
      round: 'Seed',
      date: 'Q4 2022',
      amount: 8000000,
      valuation: 45000000,
      lead: 'Y Combinator',
      status: 'Completed'
    },
  ];

  const marketOpportunity = [
    { market: 'Online Dating (TAM)', size: 12800000000, share: 23.4, projection: '+47% CAGR' },
    { market: 'AI Matchmaking', size: 4200000000, share: 34.7, projection: '+89% CAGR' },
    { market: 'Relationship Coaching', size: 2800000000, share: 18.9, projection: '+156% CAGR' },
    { market: 'Enterprise Solutions', size: 1900000000, share: 12.3, projection: '+234% CAGR' },
  ];

  const competitiveAdvantages = [
    {
      advantage: 'Advanced AI Technology',
      description: 'Proprietary ML algorithms with 94.7% match accuracy',
      impact: 'High',
      moat: 'Strong'
    },
    {
      advantage: 'Global Market Penetration',
      description: 'Active in 203 countries with localized experiences',
      impact: 'High',
      moat: 'Medium'
    },
    {
      advantage: 'Enterprise Revenue Streams',
      description: 'B2B solutions generating $16M+ annual recurring revenue',
      impact: 'Medium',
      moat: 'Strong'
    },
    {
      advantage: 'Network Effects',
      description: '2.8M+ active users creating powerful network effects',
      impact: 'High',
      moat: 'Very Strong'
    },
  ];

  const exitScenarios = [
    {
      scenario: 'IPO (Conservative)',
      timeline: '18-24 months',
      valuation: '$8-12B',
      probability: '75%'
    },
    {
      scenario: 'IPO (Optimistic)',
      timeline: '12-18 months',
      valuation: '$15-25B',
      probability: '45%'
    },
    {
      scenario: 'Strategic Acquisition',
      timeline: '6-12 months',
      valuation: '$12-18B',
      probability: '30%'
    },
  ];

  const investorUpdates = [
    {
      date: '2024-12-01',
      title: 'Record Q4 Performance',
      summary: 'Exceeded revenue targets by 47% with $67.4M quarterly revenue',
      type: 'Financial'
    },
    {
      date: '2024-11-15',
      title: 'Enterprise Partnership with Meta',
      summary: 'Signed $24M annual contract for workplace relationship coaching',
      type: 'Partnership'
    },
    {
      date: '2024-11-01',
      title: 'AI Technology Breakthrough',
      summary: 'New emotional intelligence AI increases match success rate to 97.2%',
      type: 'Product'
    },
    {
      date: '2024-10-20',
      title: 'Global Expansion Complete',
      summary: 'Now active in all 203 countries worldwide with full localization',
      type: 'Expansion'
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Investor Relations Dashboard</h1>
        <p className="text-muted-foreground">Strategic insights and performance metrics for stakeholders</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {keyMetrics.map((metric, index) => (
          <Card key={index} className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{metric.metric}</p>
                  <p className="text-2xl font-bold text-primary">{metric.value}</p>
                  <p className="text-xs text-green-600">{metric.change}</p>
                </div>
                <div className="text-primary">{metric.icon}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="financial" className="space-y-4">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="financial">Financials</TabsTrigger>
          <TabsTrigger value="market">Market Opportunity</TabsTrigger>
          <TabsTrigger value="investment">Investment History</TabsTrigger>
          <TabsTrigger value="competitive">Competitive Edge</TabsTrigger>
          <TabsTrigger value="exit">Exit Strategy</TabsTrigger>
          <TabsTrigger value="updates">Updates</TabsTrigger>
        </TabsList>

        <TabsContent value="financial" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Quarterly Performance
                </CardTitle>
                <CardDescription>Revenue growth and user acquisition metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {financialHighlights.map((quarter, index) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <h4 className="font-medium">{quarter.period}</h4>
                        <Badge className="bg-green-100 text-green-800">{quarter.growth}</Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-2 text-sm">
                        <div>
                          <p className="text-muted-foreground">Revenue</p>
                          <p className="font-bold">${(quarter.revenue / 1000000).toFixed(1)}M</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Users</p>
                          <p className="font-bold">{(quarter.users / 1000000).toFixed(1)}M</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">ARPU</p>
                          <p className="font-bold">${quarter.arpu}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5" />
                  Financial Projections
                </CardTitle>
                <CardDescription>Forward-looking revenue and growth estimates</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <p className="text-3xl font-bold text-green-600">$247M</p>
                    <p className="text-sm text-muted-foreground">Projected 2025 Revenue</p>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm">Revenue Growth (YoY)</span>
                      <span className="font-medium text-green-600">+189%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Gross Margin</span>
                      <span className="font-medium">87%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Operating Margin</span>
                      <span className="font-medium">73%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Net Profit Margin</span>
                      <span className="font-medium">68%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Cash Flow Positive</span>
                      <span className="font-medium text-green-600">Since Q2 2024</span>
                    </div>
                  </div>

                  <Alert>
                    <TrendingUp className="h-4 w-4" />
                    <AlertDescription>
                      On track for profitability leadership in dating industry with 68% net margins.
                    </AlertDescription>
                  </Alert>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="market" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Total Addressable Market Analysis
              </CardTitle>
              <CardDescription>Market size and penetration opportunities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {marketOpportunity.map((market, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="font-medium">{market.market}</h4>
                      <Badge variant="outline">{market.projection}</Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Market Size</p>
                        <p className="text-xl font-bold">${(market.size / 1000000000).toFixed(1)}B</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Our Share</p>
                        <p className="text-xl font-bold">{market.share}%</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Revenue</p>
                        <p className="text-xl font-bold">${((market.size * market.share / 100) / 1000000000).toFixed(1)}B</p>
                      </div>
                    </div>
                    <Progress value={market.share} className="h-2 mt-2" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="investment" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Briefcase className="h-5 w-5" />
                Investment History
              </CardTitle>
              <CardDescription>Funding rounds and valuation progression</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {investmentRounds.map((round, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="font-medium">{round.round}</h4>
                      <Badge variant={round.status === 'Completed' ? 'default' : 'secondary'}>
                        {round.status}
                      </Badge>
                    </div>
                    <div className="grid grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Date</p>
                        <p className="font-medium">{round.date}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Amount</p>
                        <p className="font-medium">${(round.amount / 1000000).toFixed(0)}M</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Valuation</p>
                        <p className="font-medium">${(round.valuation / 1000000000).toFixed(1)}B</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Lead Investor</p>
                        <p className="font-medium">{round.lead}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="competitive" className="space-y-4">
          <div className="grid gap-4">
            {competitiveAdvantages.map((advantage, index) => (
              <Card key={index}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <h4 className="font-medium">{advantage.advantage}</h4>
                      <p className="text-sm text-muted-foreground">{advantage.description}</p>
                    </div>
                    <div className="flex gap-2">
                      <Badge 
                        variant={advantage.impact === 'High' ? 'default' : 'secondary'}
                      >
                        {advantage.impact} Impact
                      </Badge>
                      <Badge 
                        className={
                          advantage.moat === 'Very Strong' ? 'bg-green-100 text-green-800' :
                          advantage.moat === 'Strong' ? 'bg-blue-100 text-blue-800' :
                          'bg-yellow-100 text-yellow-800'
                        }
                      >
                        {advantage.moat} Moat
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="exit" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="h-5 w-5" />
                Exit Strategy & Timeline
              </CardTitle>
              <CardDescription>Potential exit scenarios and valuations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {exitScenarios.map((scenario, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex justify-between items-center mb-2">
                      <h4 className="font-medium">{scenario.scenario}</h4>
                      <Badge 
                        variant={parseFloat(scenario.probability) > 50 ? 'default' : 'secondary'}
                      >
                        {scenario.probability} probability
                      </Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm text-muted-foreground">Timeline</p>
                        <p className="font-medium">{scenario.timeline}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Valuation Range</p>
                        <p className="font-medium">{scenario.valuation}</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Returns (10x+)</p>
                        <p className="font-medium text-green-600">Exceptional</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="updates" className="space-y-4">
          <div className="grid gap-4">
            {investorUpdates.map((update, index) => (
              <Card key={index}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h4 className="font-medium">{update.title}</h4>
                      <p className="text-sm text-muted-foreground">{update.summary}</p>
                    </div>
                    <div className="text-right">
                      <Badge variant="outline">{update.type}</Badge>
                      <p className="text-xs text-muted-foreground mt-1">{update.date}</p>
                    </div>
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