import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { 
  Activity, 
  Users, 
  MessageCircle, 
  Heart, 
  TrendingUp, 
  Eye,
  Clock,
  Globe,
  Zap,
  Target
} from 'lucide-react';

export function RealTimeAnalyticsDashboard() {
  const [activeUsers, setActiveUsers] = useState(8347);
  const [liveMatches, setLiveMatches] = useState(234);
  const [messagesPerMinute, setMessagesPerMinute] = useState(1847);

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setActiveUsers(prev => prev + Math.floor(Math.random() * 10) - 5);
      setLiveMatches(prev => Math.max(0, prev + Math.floor(Math.random() * 6) - 3));
      setMessagesPerMinute(prev => prev + Math.floor(Math.random() * 100) - 50);
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const realtimeMetrics = [
    { label: 'Active Users', value: activeUsers.toLocaleString(), change: '+3.2%', icon: <Users className="h-5 w-5" /> },
    { label: 'Live Matches', value: liveMatches.toLocaleString(), change: '+12.8%', icon: <Heart className="h-5 w-5" /> },
    { label: 'Messages/min', value: messagesPerMinute.toLocaleString(), change: '+7.4%', icon: <MessageCircle className="h-5 w-5" /> },
    { label: 'Conversion Rate', value: '4.7%', change: '+0.3%', icon: <Target className="h-5 w-5" /> },
  ];

  const geographicData = [
    { region: 'North America', users: 3420, percentage: 41, growth: '+5.2%' },
    { region: 'Europe', users: 2890, percentage: 35, growth: '+3.8%' },
    { region: 'Asia Pacific', users: 1543, percentage: 18, growth: '+8.9%' },
    { region: 'Latin America', users: 494, percentage: 6, growth: '+12.4%' },
  ];

  const behaviorInsights = [
    { metric: 'Avg Session Time', value: '24m 32s', trend: 'up', change: '+2m' },
    { metric: 'Profile Completion', value: '73.2%', trend: 'up', change: '+4.1%' },
    { metric: 'Daily Active Users', value: '15,847', trend: 'up', change: '+8.3%' },
    { metric: 'Message Response Rate', value: '67.8%', trend: 'down', change: '-1.2%' },
  ];

  const liveEvents = [
    { time: '14:32:15', event: 'New Match Created', users: 'Sarah & Mike', location: 'NYC' },
    { time: '14:32:08', event: 'Premium Subscription', users: 'Alex Chen', location: 'SF' },
    { time: '14:31:56', event: 'Profile Verification', users: 'Emma Watson', location: 'London' },
    { time: '14:31:42', event: 'Video Call Started', users: 'John & Lisa', location: 'LA' },
    { time: '14:31:38', event: 'Message Exchange', users: 'David & Anna', location: 'Berlin' },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Real-Time Analytics Dashboard</h1>
        <p className="text-muted-foreground">Live insights and performance metrics</p>
      </div>

      {/* Live Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {realtimeMetrics.map((metric, index) => (
          <Card key={index} className="relative">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{metric.label}</p>
                  <p className="text-2xl font-bold">{metric.value}</p>
                  <p className="text-xs text-green-600">{metric.change}</p>
                </div>
                <div className="text-primary">{metric.icon}</div>
              </div>
              <div className="absolute top-2 right-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="live" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="live">Live Events</TabsTrigger>
          <TabsTrigger value="behavior">User Behavior</TabsTrigger>
          <TabsTrigger value="geographic">Geographic</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="live" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Live Activity Stream
                </CardTitle>
                <CardDescription>Real-time user actions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {liveEvents.map((event, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium text-sm">{event.event}</p>
                        <p className="text-xs text-muted-foreground">{event.users}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">{event.location}</p>
                        <p className="text-xs font-mono">{event.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Performance Metrics
                </CardTitle>
                <CardDescription>System health indicators</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm">API Response Time</span>
                      <span className="text-sm font-medium">98ms</span>
                    </div>
                    <Progress value={92} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm">Database Performance</span>
                      <span className="text-sm font-medium">94%</span>
                    </div>
                    <Progress value={94} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm">Server Load</span>
                      <span className="text-sm font-medium">67%</span>
                    </div>
                    <Progress value={67} className="h-2" />
                  </div>
                  <div>
                    <div className="flex justify-between mb-2">
                      <span className="text-sm">Error Rate</span>
                      <span className="text-sm font-medium">0.03%</span>
                    </div>
                    <Progress value={3} className="h-2" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="behavior" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {behaviorInsights.map((insight, index) => (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-muted-foreground">{insight.metric}</p>
                      <p className="text-3xl font-bold">{insight.value}</p>
                    </div>
                    <div className="text-right">
                      <div className={`flex items-center gap-1 ${insight.trend === 'up' ? 'text-green-600' : 'text-red-600'}`}>
                        <TrendingUp className={`h-4 w-4 ${insight.trend === 'down' ? 'rotate-180' : ''}`} />
                        <span className="text-sm font-medium">{insight.change}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="geographic" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                Geographic Distribution
              </CardTitle>
              <CardDescription>User activity by region</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {geographicData.map((region, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex justify-between">
                      <span className="font-medium">{region.region}</span>
                      <span className="text-sm text-muted-foreground">
                        {region.users.toLocaleString()} users ({region.percentage}%)
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Progress value={region.percentage} className="h-2 flex-1" />
                      <Badge variant="outline">{region.growth}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Speed Metrics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">98ms</p>
                    <p className="text-sm text-muted-foreground">Avg Response Time</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-blue-600">2.1s</p>
                    <p className="text-sm text-muted-foreground">Page Load Time</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Engagement
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-purple-600">8.7</p>
                    <p className="text-sm text-muted-foreground">Pages per Session</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-orange-600">73%</p>
                    <p className="text-sm text-muted-foreground">Return Rate</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="h-5 w-5" />
                  Uptime
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">99.97%</p>
                    <p className="text-sm text-muted-foreground">This Month</p>
                  </div>
                  <div className="text-center">
                    <p className="text-2xl font-bold text-green-600">99.94%</p>
                    <p className="text-sm text-muted-foreground">All Time</p>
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