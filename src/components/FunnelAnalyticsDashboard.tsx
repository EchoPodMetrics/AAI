import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { TrendingUp, Users, MessageCircle, CreditCard, RefreshCw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, FunnelChart, Funnel, Cell } from 'recharts';

interface FunnelStep {
  name: string;
  users: number;
  percentage: number;
  conversionRate?: number;
}

interface AIFeatureUsage {
  feature: string;
  usage_count: number;
  success_rate: number;
  avg_cost_per_use: number;
}

export const FunnelAnalyticsDashboard: React.FC = () => {
  const [funnelData, setFunnelData] = useState<FunnelStep[]>([]);
  const [aiFeatures, setAiFeatures] = useState<AIFeatureUsage[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const loadFunnelData = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('funnel-analytics');
      if (error) throw error;

      setFunnelData(data.funnel || []);
      setAiFeatures(data.ai_features || []);
      
      toast({
        title: "Analytics Updated",
        description: "Funnel and AI feature analytics refreshed",
      });
    } catch (error) {
      console.error('Failed to load funnel data:', error);
      toast({
        title: "Load Failed",
        description: "Could not load analytics data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFunnelData();
  }, []);

  const funnelColors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#8dd1e1'];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Funnel Analytics</h1>
          <p className="text-muted-foreground">Track user journey and AI feature adoption</p>
        </div>
        <Button onClick={loadFunnelData} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Loading...' : 'Refresh'}
        </Button>
      </div>

      {/* Funnel Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {funnelData.map((step, index) => (
          <Card key={step.name}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{step.name}</CardTitle>
              {index === 0 && <Users className="h-4 w-4 text-blue-500" />}
              {index === 1 && <TrendingUp className="h-4 w-4 text-green-500" />}
              {index === 2 && <MessageCircle className="h-4 w-4 text-yellow-500" />}
              {index === 3 && <CreditCard className="h-4 w-4 text-purple-500" />}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{step.users.toLocaleString()}</div>
              <p className="text-xs text-muted-foreground">
                {step.percentage.toFixed(1)}% of signups
                {step.conversionRate && (
                  <span className="block">
                    {step.conversionRate.toFixed(1)}% conversion
                  </span>
                )}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Funnel Visualization */}
      <Card>
        <CardHeader>
          <CardTitle>Conversion Funnel</CardTitle>
          <CardDescription>User journey from signup to subscription</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={funnelData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value: number) => [value.toLocaleString(), 'Users']} />
              <Bar dataKey="users" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Conversion Rates */}
      <Card>
        <CardHeader>
          <CardTitle>Step-by-Step Conversion Rates</CardTitle>
          <CardDescription>Percentage of users completing each step</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {funnelData.map((step, index) => (
              <div key={step.name} className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>{step.name}</span>
                  <span>{step.conversionRate?.toFixed(1) || step.percentage.toFixed(1)}%</span>
                </div>
                <Progress 
                  value={step.conversionRate || step.percentage} 
                  className="h-2" 
                />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* AI Feature Usage */}
      <Card>
        <CardHeader>
          <CardTitle>AI Feature Adoption</CardTitle>
          <CardDescription>Usage and success rates of AI-powered features</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {aiFeatures.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No AI feature data available</p>
            ) : (
              aiFeatures.map(feature => (
                <div key={feature.feature} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="font-medium capitalize">{feature.feature.replace('_', ' ')}</div>
                    <div className="text-sm text-muted-foreground">
                      {feature.usage_count.toLocaleString()} uses • 
                      {feature.success_rate.toFixed(1)}% success rate
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-medium">${feature.avg_cost_per_use.toFixed(3)}</div>
                    <div className="text-sm text-muted-foreground">avg cost</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* AI Feature Costs */}
      <Card>
        <CardHeader>
          <CardTitle>AI Feature Cost Analysis</CardTitle>
          <CardDescription>Cost per use for each AI feature</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={aiFeatures} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="feature" />
              <YAxis />
              <Tooltip 
                formatter={(value: number) => [`$${value.toFixed(3)}`, 'Cost per Use']}
                labelFormatter={(label) => label.replace('_', ' ')}
              />
              <Bar dataKey="avg_cost_per_use" fill="#82ca9d" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};