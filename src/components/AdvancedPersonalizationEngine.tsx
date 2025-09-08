import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { 
  Brain,
  Target,
  User,
  Heart,
  TrendingUp,
  Eye,
  Zap,
  Settings,
  BarChart3,
  Users,
  MessageSquare,
  Star,
  Clock,
  Activity,
  Sparkles,
  Filter,
  Sliders,
  CheckCircle,
  AlertTriangle,
  Lightbulb,
  Palette
} from 'lucide-react';

interface PersonalizationRule {
  id: string;
  name: string;
  type: 'content' | 'matching' | 'ui' | 'notifications';
  status: 'active' | 'inactive' | 'testing';
  description: string;
  targetAudience: string;
  effectiveness: number;
  impressions: number;
  conversions: number;
  createdDate: string;
}

interface UserSegment {
  id: string;
  name: string;
  size: number;
  criteria: string[];
  avgEngagement: number;
  conversionRate: number;
  personalizedFeatures: string[];
  color: string;
}

interface PersonalizationMetric {
  category: string;
  baseline: number;
  personalized: number;
  improvement: number;
  significance: number;
}

interface ABTestResult {
  id: string;
  name: string;
  feature: string;
  status: 'running' | 'completed' | 'paused';
  participants: number;
  conversionRate: number;
  confidenceLevel: number;
  winner?: 'control' | 'personalized';
  startDate: string;
  endDate?: string;
}

export const AdvancedPersonalizationEngine: React.FC = () => {
  const [selectedSegment, setSelectedSegment] = useState('all');
  const { toast } = useToast();

  // Mock data
  const personalizationRules: PersonalizationRule[] = [
    {
      id: '1',
      name: 'Age-Based Match Preferences',
      type: 'matching',
      status: 'active',
      description: 'Adjust match algorithm based on user age preferences',
      targetAudience: 'Users 25-35',
      effectiveness: 23.5,
      impressions: 125000,
      conversions: 29375,
      createdDate: '2024-01-10T00:00:00Z'
    },
    {
      id: '2',
      name: 'Interest-Based Content Feed',
      type: 'content',
      status: 'active',
      description: 'Personalize content feed based on user interests and behavior',
      targetAudience: 'All Active Users',
      effectiveness: 18.9,
      impressions: 456000,
      conversions: 86184,
      createdDate: '2024-01-08T00:00:00Z'
    },
    {
      id: '3',
      name: 'Dynamic UI Themes',
      type: 'ui',
      status: 'testing',
      description: 'Adapt UI colors and layout based on user preferences',
      targetAudience: 'Premium Users',
      effectiveness: 12.4,
      impressions: 28900,
      conversions: 3584,
      createdDate: '2024-01-12T00:00:00Z'
    },
    {
      id: '4',
      name: 'Smart Notification Timing',
      type: 'notifications',
      status: 'active',
      description: 'Send notifications at optimal times for each user',
      targetAudience: 'Mobile Users',
      effectiveness: 31.2,
      impressions: 234000,
      conversions: 73008,
      createdDate: '2024-01-05T00:00:00Z'
    }
  ];

  const userSegments: UserSegment[] = [
    {
      id: '1',
      name: 'Young Professionals',
      size: 15600,
      criteria: ['Age 25-35', 'College Educated', 'Urban Location'],
      avgEngagement: 78.5,
      conversionRate: 23.4,
      personalizedFeatures: ['Match Algorithm', 'Content Feed', 'Notifications'],
      color: 'bg-blue-500'
    },
    {
      id: '2',
      name: 'Creative Types',
      size: 8900,
      criteria: ['Interest in Arts', 'Social Media Active', 'Photo Focused'],
      avgEngagement: 89.2,
      conversionRate: 28.7,
      personalizedFeatures: ['UI Themes', 'Content Feed', 'Photo Suggestions'],
      color: 'bg-purple-500'
    },
    {
      id: '3',
      name: 'Fitness Enthusiasts',
      size: 12300,
      criteria: ['Fitness Interest', 'Outdoor Activities', 'Health Conscious'],
      avgEngagement: 82.1,
      conversionRate: 25.9,
      personalizedFeatures: ['Match Algorithm', 'Activity Suggestions'],
      color: 'bg-green-500'
    },
    {
      id: '4',
      name: 'Introverted Users',
      size: 6700,
      criteria: ['Low Social Activity', 'Text Preference', 'Evening Active'],
      avgEngagement: 65.4,
      conversionRate: 19.8,
      personalizedFeatures: ['Gentle Prompts', 'Conversation Starters'],
      color: 'bg-orange-500'
    }
  ];

  const personalizationMetrics: PersonalizationMetric[] = [
    {
      category: 'Match Success Rate',
      baseline: 18.5,
      personalized: 24.7,
      improvement: 33.5,
      significance: 99.2
    },
    {
      category: 'User Engagement',
      baseline: 45.2,
      personalized: 67.8,
      improvement: 50.0,
      significance: 97.8
    },
    {
      category: 'Message Response Rate',
      baseline: 32.1,
      personalized: 41.9,
      improvement: 30.5,
      significance: 95.4
    },
    {
      category: 'Premium Conversion',
      baseline: 8.3,
      personalized: 12.7,
      improvement: 53.0,
      significance: 98.1
    }
  ];

  const abTestResults: ABTestResult[] = [
    {
      id: '1',
      name: 'Personalized Onboarding Flow',
      feature: 'User Onboarding',
      status: 'completed',
      participants: 5000,
      conversionRate: 68.5,
      confidenceLevel: 95.2,
      winner: 'personalized',
      startDate: '2024-01-01T00:00:00Z',
      endDate: '2024-01-08T00:00:00Z'
    },
    {
      id: '2',
      name: 'Smart Match Recommendations',
      feature: 'Matching Algorithm',
      status: 'running',
      participants: 2500,
      conversionRate: 24.7,
      confidenceLevel: 87.3,
      startDate: '2024-01-10T00:00:00Z'
    },
    {
      id: '3',
      name: 'Dynamic Content Ordering',
      feature: 'Content Feed',
      status: 'completed',
      participants: 7500,
      conversionRate: 34.2,
      confidenceLevel: 99.1,
      winner: 'personalized',
      startDate: '2023-12-20T00:00:00Z',
      endDate: '2023-12-27T00:00:00Z'
    }
  ];

  const handleToggleRule = (id: string) => {
    toast({
      title: "Personalization Rule Updated",
      description: "Personalization rule has been toggled successfully."
    });
  };

  const handleCreateRule = () => {
    toast({
      title: "Personalization Rule Created",
      description: "New personalization rule has been created and is ready for testing."
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': case 'completed': return 'bg-green-100 text-green-800';
      case 'testing': case 'running': return 'bg-blue-100 text-blue-800';
      case 'inactive': case 'paused': return 'bg-gray-100 text-gray-800';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'content': return 'bg-blue-500 text-white';
      case 'matching': return 'bg-pink-500 text-white';
      case 'ui': return 'bg-purple-500 text-white';
      case 'notifications': return 'bg-orange-500 text-white';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'content': return <BarChart3 className="h-4 w-4" />;
      case 'matching': return <Heart className="h-4 w-4" />;
      case 'ui': return <Palette className="h-4 w-4" />;
      case 'notifications': return <MessageSquare className="h-4 w-4" />;
      default: return <Settings className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Advanced Personalization Engine</h1>
          <p className="text-muted-foreground">
            Create personalized experiences using machine learning and user behavior
          </p>
        </div>
        <Button onClick={handleCreateRule}>
          <Sparkles className="h-4 w-4 mr-2" />
          Create Rule
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Brain className="h-5 w-5 text-blue-500" />
              <div>
                <div className="text-2xl font-bold">{personalizationRules.length}</div>
                <div className="text-sm text-muted-foreground">Active Rules</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-green-500" />
              <div>
                <div className="text-2xl font-bold">{userSegments.reduce((sum, s) => sum + s.size, 0).toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Segmented Users</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-purple-500" />
              <div>
                <div className="text-2xl font-bold">42.1%</div>
                <div className="text-sm text-muted-foreground">Avg Improvement</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-orange-500" />
              <div>
                <div className="text-2xl font-bold">97.1%</div>
                <div className="text-sm text-muted-foreground">Confidence Level</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="rules" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="rules">Personalization Rules</TabsTrigger>
          <TabsTrigger value="segments">User Segments</TabsTrigger>
          <TabsTrigger value="metrics">Performance Metrics</TabsTrigger>
          <TabsTrigger value="experiments">A/B Experiments</TabsTrigger>
        </TabsList>

        <TabsContent value="rules" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Personalization Rules</CardTitle>
              <CardDescription>
                Configure and manage ML-powered personalization rules
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {personalizationRules.map((rule) => (
                  <div key={rule.id} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between mb-3">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold">{rule.name}</h3>
                          <Badge className={getTypeColor(rule.type)}>
                            {getTypeIcon(rule.type)}
                            <span className="ml-1">{rule.type}</span>
                          </Badge>
                          <Badge className={getStatusColor(rule.status)}>
                            {rule.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {rule.description}
                        </p>
                        <div className="text-sm text-muted-foreground">
                          Target: {rule.targetAudience} • Created: {new Date(rule.createdDate).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={rule.status === 'active'}
                          onCheckedChange={() => handleToggleRule(rule.id)}
                        />
                        <Button size="sm" variant="outline">
                          <Settings className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <div className="text-muted-foreground">Effectiveness</div>
                        <div className="font-semibold text-green-600">+{rule.effectiveness}%</div>
                        <Progress value={rule.effectiveness} className="h-1 mt-1" />
                      </div>
                      <div>
                        <div className="text-muted-foreground">Impressions</div>
                        <div className="font-semibold">{rule.impressions.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Conversions</div>
                        <div className="font-semibold">{rule.conversions.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Conversion Rate</div>
                        <div className="font-semibold">
                          {((rule.conversions / rule.impressions) * 100).toFixed(1)}%
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="segments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>User Segments</CardTitle>
              <CardDescription>
                AI-generated user segments for targeted personalization
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {userSegments.map((segment) => (
                  <div key={segment.id} className="p-4 border rounded-lg">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className={`w-4 h-4 rounded-full ${segment.color}`} />
                      <div>
                        <h3 className="font-semibold">{segment.name}</h3>
                        <p className="text-sm text-muted-foreground">
                          {segment.size.toLocaleString()} users
                        </p>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div>
                        <div className="text-sm font-medium mb-1">Criteria</div>
                        <div className="flex flex-wrap gap-1">
                          {segment.criteria.map((criterion) => (
                            <Badge key={criterion} variant="outline" className="text-xs">
                              {criterion}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <div className="text-muted-foreground">Engagement</div>
                          <div className="font-semibold">{segment.avgEngagement}%</div>
                          <Progress value={segment.avgEngagement} className="h-1 mt-1" />
                        </div>
                        <div>
                          <div className="text-muted-foreground">Conversion</div>
                          <div className="font-semibold">{segment.conversionRate}%</div>
                          <Progress value={segment.conversionRate} className="h-1 mt-1" />
                        </div>
                      </div>
                      
                      <div>
                        <div className="text-sm font-medium mb-1">Personalized Features</div>
                        <div className="flex flex-wrap gap-1">
                          {segment.personalizedFeatures.map((feature) => (
                            <Badge key={feature} className="text-xs">
                              {feature}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="metrics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Personalization Performance</CardTitle>
              <CardDescription>
                Compare baseline vs personalized performance across key metrics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {personalizationMetrics.map((metric, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold">{metric.category}</h3>
                      <div className="flex items-center space-x-2">
                        <Badge className="bg-green-500 text-white">
                          +{metric.improvement.toFixed(1)}% improvement
                        </Badge>
                        <Badge variant="outline">
                          {metric.significance}% confidence
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <div className="text-sm text-muted-foreground">Baseline</div>
                        <div className="text-2xl font-bold">{metric.baseline}%</div>
                        <Progress value={metric.baseline} className="h-2 mt-1" />
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Personalized</div>
                        <div className="text-2xl font-bold text-green-600">{metric.personalized}%</div>
                        <Progress value={metric.personalized} className="h-2 mt-1" />
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">Statistical Significance</div>
                        <div className="text-2xl font-bold">{metric.significance}%</div>
                        <Progress value={metric.significance} className="h-2 mt-1" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="experiments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>A/B Testing Experiments</CardTitle>
              <CardDescription>
                Test personalization features against control groups
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {abTestResults.map((test) => (
                  <div key={test.id} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between mb-3">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold">{test.name}</h3>
                          <Badge className={getStatusColor(test.status)}>
                            {test.status}
                          </Badge>
                          {test.winner && (
                            <Badge className="bg-green-500 text-white">
                              Winner: {test.winner}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Feature: {test.feature}
                        </p>
                        <div className="text-sm text-muted-foreground">
                          Started: {new Date(test.startDate).toLocaleDateString()}
                          {test.endDate && (
                            <> • Ended: {new Date(test.endDate).toLocaleDateString()}</>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <div className="text-muted-foreground">Participants</div>
                        <div className="font-semibold">{test.participants.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Conversion Rate</div>
                        <div className="font-semibold">{test.conversionRate}%</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Confidence Level</div>
                        <div className="font-semibold">{test.confidenceLevel}%</div>
                        <Progress value={test.confidenceLevel} className="h-1 mt-1" />
                      </div>
                      <div>
                        <div className="text-muted-foreground">Status</div>
                        <div className="font-semibold capitalize">{test.status}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};