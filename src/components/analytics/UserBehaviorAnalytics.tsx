import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  TrendingUp, 
  Eye, 
  Heart, 
  MessageSquare, 
  Calendar,
  Clock,
  Target,
  Users
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';

interface AnalyticsData {
  period: string;
  profileViews: number;
  likes: number;
  messages: number;
  matches: number;
}

export default function UserBehaviorAnalytics() {
  const [timeFrame, setTimeFrame] = useState('week');

  const analyticsData: AnalyticsData[] = [
    { period: 'Mon', profileViews: 45, likes: 12, messages: 8, matches: 3 },
    { period: 'Tue', profileViews: 52, likes: 15, messages: 12, matches: 5 },
    { period: 'Wed', profileViews: 38, likes: 9, messages: 6, matches: 2 },
    { period: 'Thu', profileViews: 61, likes: 18, messages: 15, matches: 7 },
    { period: 'Fri', profileViews: 73, likes: 22, messages: 19, matches: 9 },
    { period: 'Sat', profileViews: 89, likes: 28, messages: 24, matches: 12 },
    { period: 'Sun', profileViews: 67, likes: 20, messages: 16, matches: 6 }
  ];

  const engagementData = [
    { name: 'Profile Views', value: 425, color: '#8884d8' },
    { name: 'Likes Given', value: 124, color: '#82ca9d' },
    { name: 'Messages Sent', value: 100, color: '#ffc658' },
    { name: 'Matches Made', value: 44, color: '#ff7c7c' }
  ];

  const peakHours = [
    { hour: '6AM', activity: 15 },
    { hour: '9AM', activity: 35 },
    { hour: '12PM', activity: 60 },
    { hour: '3PM', activity: 45 },
    { hour: '6PM', activity: 85 },
    { hour: '9PM', activity: 95 },
    { hour: '12AM', activity: 40 }
  ];

  const insights = [
    {
      title: "Peak Activity Time",
      value: "9PM - 11PM",
      change: "+23%",
      trend: "up",
      description: "Your most active period for getting matches"
    },
    {
      title: "Response Rate",
      value: "68%",
      change: "+15%",
      trend: "up", 
      description: "People respond to your messages"
    },
    {
      title: "Profile Completion",
      value: "85%",
      change: "+5%",
      trend: "up",
      description: "Complete for better match quality"
    },
    {
      title: "Match Success Rate",
      value: "12%",
      change: "-3%",
      trend: "down",
      description: "Likes that turn into matches"
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Your Dating Analytics</h2>
        <Badge variant="secondary">Last 7 Days</Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {insights.map((insight, index) => (
          <Card key={index}>
            <CardContent className="p-4">
              <div className="flex justify-between items-start mb-2">
                <div className="text-sm text-muted-foreground">{insight.title}</div>
                <div className={`flex items-center text-xs ${
                  insight.trend === 'up' ? 'text-green-600' : 'text-red-600'
                }`}>
                  <TrendingUp className={`h-3 w-3 mr-1 ${
                    insight.trend === 'down' ? 'rotate-180' : ''
                  }`} />
                  {insight.change}
                </div>
              </div>
              <div className="text-2xl font-bold mb-1">{insight.value}</div>
              <div className="text-xs text-muted-foreground">{insight.description}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs value={timeFrame} onValueChange={setTimeFrame} className="space-y-4">
        <TabsList>
          <TabsTrigger value="week">This Week</TabsTrigger>
          <TabsTrigger value="month">This Month</TabsTrigger>
          <TabsTrigger value="year">This Year</TabsTrigger>
        </TabsList>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Activity Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={analyticsData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="period" />
                  <YAxis />
                  <Tooltip />
                  <Line 
                    type="monotone" 
                    dataKey="profileViews" 
                    stroke="#8884d8" 
                    name="Profile Views"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="likes" 
                    stroke="#82ca9d" 
                    name="Likes"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="messages" 
                    stroke="#ffc658" 
                    name="Messages"
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Engagement Breakdown</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={engagementData}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    dataKey="value"
                  >
                    {engagementData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="grid grid-cols-2 gap-2 mt-4">
                {engagementData.map((item, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: item.color }}
                    />
                    <span>{item.name}: {item.value}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Peak Activity Hours</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={peakHours}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="activity" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </Tabs>

      <Card>
        <CardHeader>
          <CardTitle>AI Insights & Recommendations</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-3">
            <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
              <Target className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-blue-900">Optimize Your Active Hours</h4>
                <p className="text-sm text-blue-700">You get 40% more matches when active between 8-10PM. Consider being online during these peak hours.</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
              <Eye className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-green-900">Profile Photo Performance</h4>
                <p className="text-sm text-green-700">Your photos with outdoor activities get 65% more profile views. Consider adding more lifestyle photos.</p>
              </div>
            </div>
            
            <div className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg">
              <MessageSquare className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-yellow-900">Message Response Strategy</h4>
                <p className="text-sm text-yellow-700">Messages sent within 2 hours of matching have a 85% higher response rate.</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}