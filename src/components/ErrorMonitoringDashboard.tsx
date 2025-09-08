import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AlertTriangle, Bug, Zap, TrendingUp, RefreshCw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface ErrorData {
  id: string;
  error_type: string;
  error_message: string;
  severity: string;
  count: number;
  first_seen: string;
  last_seen: string;
  component_name?: string;
  page_path?: string;
}

interface AIUsageData {
  date: string;
  openai_requests: number;
  openai_cost: number;
  elevenlabs_requests: number;
  elevenlabs_cost: number;
  total_cost: number;
}

export const ErrorMonitoringDashboard: React.FC = () => {
  const [errors, setErrors] = useState<ErrorData[]>([]);
  const [aiUsage, setAiUsage] = useState<AIUsageData[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const loadData = async () => {
    setLoading(true);
    try {
      // Load error data
      const { data: errorData, error: errorError } = await supabase.functions.invoke('error-analytics');
      if (errorError) throw errorError;
      
      // Load AI usage data
      const { data: usageData, error: usageError } = await supabase.functions.invoke('ai-cost-tracker');
      if (usageError) throw usageError;
      
      setErrors(errorData?.errors || []);
      setAiUsage(usageData?.usage || []);
      
      toast({
        title: "Data Refreshed",
        description: "Error monitoring and AI usage data updated",
      });
    } catch (error) {
      console.error('Failed to load monitoring data:', error);
      toast({
        title: "Load Failed",
        description: "Could not load monitoring data",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const totalErrors = errors.reduce((sum, e) => sum + e.count, 0);
  const criticalErrors = errors.filter(e => e.severity === 'critical');
  const todaysCost = aiUsage[aiUsage.length - 1]?.total_cost || 0;
  const avgDailyCost = aiUsage.length > 0 ? 
    aiUsage.reduce((sum, day) => sum + day.total_cost, 0) / aiUsage.length : 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Error Monitoring & AI Costs</h1>
          <p className="text-muted-foreground">Track system health and AI usage costs</p>
        </div>
        <Button onClick={loadData} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Loading...' : 'Refresh'}
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Errors (24h)</CardTitle>
            <Bug className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">{totalErrors}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Issues</CardTitle>
            <AlertTriangle className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-500">{criticalErrors.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's AI Cost</CardTitle>
            <Zap className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-500">${todaysCost.toFixed(2)}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Daily Cost</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">${avgDailyCost.toFixed(2)}</div>
          </CardContent>
        </Card>
      </div>

      {/* AI Cost Chart */}
      <Card>
        <CardHeader>
          <CardTitle>AI Usage Costs (Last 7 Days)</CardTitle>
          <CardDescription>Daily breakdown of OpenAI and ElevenLabs costs</CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={aiUsage}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip formatter={(value: number) => [`$${value.toFixed(2)}`, 'Cost']} />
              <Line type="monotone" dataKey="openai_cost" stroke="#8884d8" name="OpenAI" />
              <Line type="monotone" dataKey="elevenlabs_cost" stroke="#82ca9d" name="ElevenLabs" />
              <Line type="monotone" dataKey="total_cost" stroke="#ffc658" name="Total" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Recent Errors */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Errors</CardTitle>
          <CardDescription>Last 24 hours of system errors</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {errors.length === 0 ? (
              <p className="text-muted-foreground text-center py-8">No errors recorded in the last 24 hours</p>
            ) : (
              errors.map(error => (
                <div key={error.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      <Badge 
                        variant={error.severity === 'critical' ? 'destructive' : 
                                error.severity === 'error' ? 'default' : 'secondary'}
                      >
                        {error.severity}
                      </Badge>
                      <span className="font-medium">{error.error_type}</span>
                      <span className="text-sm text-muted-foreground">({error.count}x)</span>
                    </div>
                    <div className="text-sm text-muted-foreground">{error.error_message}</div>
                    {error.component_name && (
                      <div className="text-xs text-muted-foreground mt-1">
                        Component: {error.component_name} | Page: {error.page_path}
                      </div>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Last: {new Date(error.last_seen).toLocaleTimeString()}
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* AI Usage Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>OpenAI Usage</CardTitle>
            <CardDescription>Daily API requests and costs</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {aiUsage.slice(-3).map(day => (
                <div key={day.date} className="flex justify-between">
                  <span className="text-sm">{day.date}</span>
                  <div className="text-sm">
                    {day.openai_requests} reqs • ${day.openai_cost.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>ElevenLabs Usage</CardTitle>
            <CardDescription>Daily voice synthesis costs</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {aiUsage.slice(-3).map(day => (
                <div key={day.date} className="flex justify-between">
                  <span className="text-sm">{day.date}</span>
                  <div className="text-sm">
                    {day.elevenlabs_requests} reqs • ${day.elevenlabs_cost.toFixed(2)}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};