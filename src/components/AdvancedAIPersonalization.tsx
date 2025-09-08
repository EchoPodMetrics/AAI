import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Brain, 
  Users, 
  Target, 
  TrendingUp, 
  Eye, 
  Heart,
  Zap,
  Settings,
  BarChart3,
  Lightbulb,
  Sparkles,
  Cpu
} from 'lucide-react';

export function AdvancedAIPersonalization() {
  const [aiModels, setAiModels] = useState([
    { name: 'Behavioral Prediction AI', accuracy: 94.7, status: 'active', users: '847K' },
    { name: 'Preference Learning ML', accuracy: 91.2, status: 'active', users: '523K' },
    { name: 'Emotional Intelligence AI', accuracy: 89.8, status: 'training', users: '312K' },
    { name: 'Communication Style AI', accuracy: 96.1, status: 'active', users: '721K' },
  ]);

  const personalizationMetrics = [
    { label: 'Active AI Models', value: '4/4', icon: <Brain className="h-5 w-5" />, change: '+100%' },
    { label: 'Personalized Users', value: '847K', icon: <Users className="h-5 w-5" />, change: '+23%' },
    { label: 'Match Accuracy', value: '94.7%', icon: <Target className="h-5 w-5" />, change: '+8.2%' },
    { label: 'User Satisfaction', value: '97.3%', icon: <Heart className="h-5 w-5" />, change: '+5.1%' },
  ];

  const userSegments = [
    { segment: 'Career-Focused Professionals', users: 234567, engagement: 87, revenue: '$2.4M' },
    { segment: 'Creative & Artistic Types', users: 189234, engagement: 91, revenue: '$1.8M' },
    { segment: 'Fitness & Wellness Enthusiasts', users: 156789, engagement: 89, revenue: '$1.9M' },
    { segment: 'Tech & Innovation Leaders', users: 134567, engagement: 93, revenue: '$2.1M' },
    { segment: 'Travel & Adventure Seekers', users: 178234, engagement: 85, revenue: '$1.7M' },
  ];

  const aiInsights = [
    { 
      insight: 'Users with similar music taste have 73% higher match success rate',
      impact: 'High',
      action: 'Enhanced Spotify integration deployed',
      category: 'Compatibility'
    },
    { 
      insight: 'Evening conversations convert 2.3x better than morning chats',
      impact: 'Medium',
      action: 'Optimal timing notifications implemented',
      category: 'Engagement'
    },
    { 
      insight: 'Photo backgrounds predict personality traits with 89% accuracy',
      impact: 'High',
      action: 'Visual personality analysis activated',
      category: 'Psychology'
    },
    { 
      insight: 'Users sharing similar fitness routines show 65% higher LTV',
      impact: 'Medium',
      action: 'Fitness compatibility scoring enhanced',
      category: 'Revenue'
    },
  ];

  const personalizedFeatures = [
    { feature: 'Dynamic UI Themes', description: 'AI-generated themes based on personality', adoption: 78 },
    { feature: 'Smart Conversation Starters', description: 'Personalized icebreakers using ML', adoption: 85 },
    { feature: 'Adaptive Matching Algorithm', description: 'Self-learning preference system', adoption: 92 },
    { feature: 'Mood-Based Recommendations', description: 'Emotional state-aware suggestions', adoption: 67 },
    { feature: 'Behavioral Nudges', description: 'Personalized engagement prompts', adoption: 73 },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Advanced AI Personalization Engine</h1>
        <p className="text-muted-foreground">Next-generation machine learning for hyper-personalized dating experiences</p>
      </div>

      {/* AI Overview Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {personalizationMetrics.map((metric, index) => (
          <Card key={index}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-muted-foreground">{metric.label}</p>
                  <p className="text-2xl font-bold">{metric.value}</p>
                  <p className="text-xs text-green-600">{metric.change}</p>
                </div>
                <div className="text-primary">{metric.icon}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="models" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="models">AI Models</TabsTrigger>
          <TabsTrigger value="segments">User Segments</TabsTrigger>
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
          <TabsTrigger value="features">Smart Features</TabsTrigger>
          <TabsTrigger value="optimization">Optimization</TabsTrigger>
        </TabsList>

        <TabsContent value="models" className="space-y-4">
          <div className="grid gap-4">
            {aiModels.map((model, index) => (
              <Card key={index}>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Cpu className="h-5 w-5" />
                      {model.name}
                    </CardTitle>
                    <Badge variant={model.status === 'active' ? 'default' : 'secondary'}>
                      {model.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Accuracy</p>
                      <p className="text-2xl font-bold">{model.accuracy}%</p>
                      <Progress value={model.accuracy} className="h-2 mt-1" />
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Active Users</p>
                      <p className="text-2xl font-bold">{model.users}</p>
                    </div>
                    <div className="flex items-center justify-end">
                      <Button size="sm" variant="outline">
                        <Settings className="h-4 w-4 mr-2" />
                        Configure
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="segments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                AI-Generated User Segments
              </CardTitle>
              <CardDescription>Machine learning-based user categorization and targeting</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {userSegments.map((segment, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex-1">
                      <h4 className="font-medium">{segment.segment}</h4>
                      <p className="text-sm text-muted-foreground">{segment.users.toLocaleString()} users</p>
                    </div>
                    <div className="grid grid-cols-2 gap-8 text-center">
                      <div>
                        <p className="text-sm text-muted-foreground">Engagement</p>
                        <p className="text-lg font-bold">{segment.engagement}%</p>
                      </div>
                      <div>
                        <p className="text-sm text-muted-foreground">Revenue</p>
                        <p className="text-lg font-bold">{segment.revenue}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Lightbulb className="h-5 w-5" />
                AI-Discovered Insights
              </CardTitle>
              <CardDescription>Machine learning insights driving platform optimization</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {aiInsights.map((insight, index) => (
                  <Alert key={index}>
                    <Brain className="h-4 w-4" />
                    <AlertDescription className="flex items-center justify-between">
                      <div className="flex-1">
                        <p className="font-medium">{insight.insight}</p>
                        <p className="text-sm text-muted-foreground mt-1">{insight.action}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">{insight.category}</Badge>
                        <Badge 
                          variant={insight.impact === 'High' ? 'default' : 'secondary'}
                        >
                          {insight.impact} Impact
                        </Badge>
                      </div>
                    </AlertDescription>
                  </Alert>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="features" className="space-y-4">
          <div className="grid gap-4">
            {personalizedFeatures.map((feature, index) => (
              <Card key={index}>
                <CardContent className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-medium">{feature.feature}</h4>
                      <p className="text-sm text-muted-foreground">{feature.description}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold">{feature.adoption}%</p>
                      <p className="text-xs text-muted-foreground">Adoption</p>
                    </div>
                  </div>
                  <Progress value={feature.adoption} className="h-2" />
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="optimization" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5" />
                  Real-Time Optimization
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm">Model Training Speed</span>
                    <span className="text-sm font-medium">2.3x faster</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Prediction Latency</span>
                    <span className="text-sm font-medium">12ms avg</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm">Data Processing</span>
                    <span className="text-sm font-medium">847K events/sec</span>
                  </div>
                </div>
                <Button className="w-full" variant="outline">
                  <Sparkles className="h-4 w-4 mr-2" />
                  Optimize All Models
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Performance Impact
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <p className="text-4xl font-bold text-green-600">+47%</p>
                  <p className="text-sm text-muted-foreground">Match Success Rate</p>
                </div>
                <div className="grid grid-cols-2 gap-4 text-center">
                  <div>
                    <p className="text-2xl font-bold">+31%</p>
                    <p className="text-xs text-muted-foreground">User Engagement</p>
                  </div>
                  <div>
                    <p className="text-2xl font-bold">+58%</p>
                    <p className="text-xs text-muted-foreground">Revenue per User</p>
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