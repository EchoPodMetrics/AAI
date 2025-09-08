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
  Users, 
  Heart, 
  MessageCircle, 
  Gift, 
  Target,
  TrendingUp,
  Calendar,
  Bell,
  Award,
  Zap,
  Star,
  Clock,
  Activity,
  Trophy,
  Sparkles,
  Mail
} from 'lucide-react';

interface EngagementCampaign {
  id: string;
  name: string;
  type: 'retention' | 'activation' | 'referral' | 'premium';
  status: 'active' | 'paused' | 'draft' | 'completed';
  targetAudience: string;
  startDate: string;
  endDate: string;
  participants: number;
  conversionRate: number;
  roi: number;
}

interface UserSegment {
  id: string;
  name: string;
  description: string;
  userCount: number;
  engagementScore: number;
  averageSessionTime: string;
  retentionRate: number;
  color: string;
}

interface GamificationElement {
  id: string;
  name: string;
  type: 'badge' | 'streak' | 'points' | 'level';
  description: string;
  enabled: boolean;
  completionRate: number;
  impact: 'high' | 'medium' | 'low';
}

export const UserEngagementHub: React.FC = () => {
  const [selectedSegment, setSelectedSegment] = useState<string>('all');
  const { toast } = useToast();

  // Mock data
  const campaigns: EngagementCampaign[] = [
    {
      id: '1',
      name: 'Valentine\'s Day Love Boost',
      type: 'activation',
      status: 'active',
      targetAudience: 'Inactive Users (7+ days)',
      startDate: '2024-02-01',
      endDate: '2024-02-14',
      participants: 2547,
      conversionRate: 23.5,
      roi: 340
    },
    {
      id: '2',
      name: 'Premium Upgrade Push',
      type: 'premium',
      status: 'active',
      targetAudience: 'High Engagement Users',
      startDate: '2024-01-15',
      endDate: '2024-01-31',
      participants: 890,
      conversionRate: 18.2,
      roi: 520
    },
    {
      id: '3',
      name: 'Friend Referral Rewards',
      type: 'referral',
      status: 'completed',
      targetAudience: 'All Active Users',
      startDate: '2024-01-01',
      endDate: '2024-01-15',
      participants: 1256,
      conversionRate: 12.8,
      roi: 280
    }
  ];

  const userSegments: UserSegment[] = [
    {
      id: 'new-users',
      name: 'New Users',
      description: 'Users registered in the last 7 days',
      userCount: 1247,
      engagementScore: 75,
      averageSessionTime: '12m 30s',
      retentionRate: 68,
      color: 'bg-blue-500'
    },
    {
      id: 'active-daters',
      name: 'Active Daters',
      description: 'Users with 5+ matches in last 30 days',
      userCount: 3456,
      engagementScore: 92,
      averageSessionTime: '28m 15s',
      retentionRate: 89,
      color: 'bg-green-500'
    },
    {
      id: 'premium-users',
      name: 'Premium Users',
      description: 'Paid subscription members',
      userCount: 892,
      engagementScore: 95,
      averageSessionTime: '35m 45s',
      retentionRate: 94,
      color: 'bg-purple-500'
    },
    {
      id: 'at-risk',
      name: 'At-Risk Users',
      description: 'Users with declining engagement',
      userCount: 456,
      engagementScore: 42,
      averageSessionTime: '4m 20s',
      retentionRate: 23,
      color: 'bg-red-500'
    }
  ];

  const gamificationElements: GamificationElement[] = [
    {
      id: '1',
      name: 'First Message Sender',
      type: 'badge',
      description: 'Send your first message to a match',
      enabled: true,
      completionRate: 78,
      impact: 'high'
    },
    {
      id: '2',
      name: 'Daily Login Streak',
      type: 'streak',
      description: 'Log in for consecutive days',
      enabled: true,
      completionRate: 45,
      impact: 'high'
    },
    {
      id: '3',
      name: 'Profile Completionist',
      type: 'badge',
      description: 'Complete 100% of your profile',
      enabled: true,
      completionRate: 65,
      impact: 'medium'
    },
    {
      id: '4',
      name: 'Conversation Master',
      type: 'level',
      description: 'Have meaningful conversations with matches',
      enabled: true,
      completionRate: 32,
      impact: 'high'
    },
    {
      id: '5',
      name: 'Super Liker',
      type: 'points',
      description: 'Use super likes strategically',
      enabled: false,
      completionRate: 23,
      impact: 'medium'
    }
  ];

  const handleToggleGamification = (id: string) => {
    toast({
      title: "Gamification Updated",
      description: "Gamification element has been toggled successfully."
    });
  };

  const handleLaunchCampaign = () => {
    toast({
      title: "Campaign Launched",
      description: "New engagement campaign has been launched successfully."
    });
  };

  const getCampaignTypeColor = (type: string) => {
    switch (type) {
      case 'retention': return 'bg-blue-500 text-white';
      case 'activation': return 'bg-green-500 text-white';
      case 'referral': return 'bg-purple-500 text-white';
      case 'premium': return 'bg-orange-500 text-white';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-green-600';
      case 'medium': return 'text-yellow-600';
      case 'low': return 'text-gray-600';
      default: return 'text-muted-foreground';
    }
  };

  const overallEngagement = Math.round(
    userSegments.reduce((sum, segment) => sum + segment.engagementScore, 0) / userSegments.length
  );

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">User Engagement Hub</h1>
          <p className="text-muted-foreground">
            Drive user engagement through targeted campaigns and gamification
          </p>
        </div>
        <Button onClick={handleLaunchCampaign}>
          <Zap className="h-4 w-4 mr-2" />
          Launch Campaign
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Activity className="h-5 w-5 text-blue-500" />
              <div>
                <div className="text-2xl font-bold">{overallEngagement}</div>
                <div className="text-sm text-muted-foreground">Engagement Score</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-green-500" />
              <div>
                <div className="text-2xl font-bold">6,051</div>
                <div className="text-sm text-muted-foreground">Active Users</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-purple-500" />
              <div>
                <div className="text-2xl font-bold">18.5%</div>
                <div className="text-sm text-muted-foreground">Conversion Rate</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Trophy className="h-5 w-5 text-orange-500" />
              <div>
                <div className="text-2xl font-bold">380%</div>
                <div className="text-sm text-muted-foreground">Avg ROI</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="campaigns" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
          <TabsTrigger value="segments">User Segments</TabsTrigger>
          <TabsTrigger value="gamification">Gamification</TabsTrigger>
          <TabsTrigger value="analytics">Engagement Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="campaigns" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Active Engagement Campaigns</CardTitle>
              <CardDescription>
                Targeted campaigns to boost user engagement and retention
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {campaigns.map((campaign) => (
                  <div key={campaign.id} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between mb-3">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold">{campaign.name}</h3>
                          <Badge className={getCampaignTypeColor(campaign.type)}>
                            {campaign.type}
                          </Badge>
                          <Badge className={getStatusColor(campaign.status)}>
                            {campaign.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Target: {campaign.targetAudience}
                        </p>
                        <div className="text-sm text-muted-foreground">
                          {new Date(campaign.startDate).toLocaleDateString()} - {new Date(campaign.endDate).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-muted-foreground">ROI</div>
                        <div className="text-lg font-bold text-green-600">
                          {campaign.roi}%
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <div className="text-muted-foreground">Participants</div>
                        <div className="font-semibold">{campaign.participants.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Conversion Rate</div>
                        <div className="font-semibold">{campaign.conversionRate}%</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Status</div>
                        <div className="font-semibold capitalize">{campaign.status}</div>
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
                Analyze user behavior patterns and engagement levels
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
                          {segment.description}
                        </p>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span>Users:</span>
                        <span className="font-semibold">{segment.userCount.toLocaleString()}</span>
                      </div>
                      
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Engagement Score:</span>
                          <span className="font-semibold">{segment.engagementScore}/100</span>
                        </div>
                        <Progress value={segment.engagementScore} className="h-2" />
                      </div>
                      
                      <div className="flex justify-between text-sm">
                        <span>Avg Session:</span>
                        <span className="font-semibold">{segment.averageSessionTime}</span>
                      </div>
                      
                      <div className="flex justify-between text-sm">
                        <span>Retention Rate:</span>
                        <span className="font-semibold">{segment.retentionRate}%</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="gamification" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Gamification Elements</CardTitle>
              <CardDescription>
                Boost engagement through achievements, badges, and rewards
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {gamificationElements.map((element) => (
                  <div key={element.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-3">
                      <div className="flex items-center justify-center w-10 h-10 bg-secondary rounded-lg">
                        {element.type === 'badge' && <Award className="h-5 w-5" />}
                        {element.type === 'streak' && <Zap className="h-5 w-5" />}
                        {element.type === 'points' && <Star className="h-5 w-5" />}
                        {element.type === 'level' && <Trophy className="h-5 w-5" />}
                      </div>
                      <div className="space-y-1">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold">{element.name}</h3>
                          <Badge variant="outline" className="capitalize">
                            {element.type}
                          </Badge>
                          <span className={`text-sm font-semibold ${getImpactColor(element.impact)}`}>
                            {element.impact} impact
                          </span>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {element.description}
                        </p>
                        <div className="text-xs text-muted-foreground">
                          Completion Rate: {element.completionRate}%
                        </div>
                      </div>
                    </div>
                    <Switch
                      checked={element.enabled}
                      onCheckedChange={() => handleToggleGamification(element.id)}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <MessageCircle className="h-5 w-5 text-blue-500" />
                  <h3 className="font-semibold">Messaging Activity</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Messages Sent:</span>
                    <span className="font-semibold">12,456 today</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Response Rate:</span>
                    <span className="text-green-600 font-semibold">78%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Avg Response Time:</span>
                    <span className="font-semibold">2h 15m</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Heart className="h-5 w-5 text-red-500" />
                  <h3 className="font-semibold">Matching Activity</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Likes Given:</span>
                    <span className="font-semibold">8,923 today</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Match Rate:</span>
                    <span className="text-green-600 font-semibold">23%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Super Likes:</span>
                    <span className="font-semibold">456 today</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Clock className="h-5 w-5 text-purple-500" />
                  <h3 className="font-semibold">Session Metrics</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Avg Session:</span>
                    <span className="font-semibold">18m 32s</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Daily Sessions:</span>
                    <span className="font-semibold">2.8 per user</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Bounce Rate:</span>
                    <span className="text-yellow-600 font-semibold">12%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Gift className="h-5 w-5 text-green-500" />
                  <h3 className="font-semibold">Premium Features</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Boost Usage:</span>
                    <span className="font-semibold">234 today</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Super Like Usage:</span>
                    <span className="font-semibold">89%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Read Receipts:</span>
                    <span className="text-green-600 font-semibold">67%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Target className="h-5 w-5 text-orange-500" />
                  <h3 className="font-semibold">Conversion Goals</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Profile Completion:</span>
                    <span className="text-green-600 font-semibold">82%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>First Message:</span>
                    <span className="font-semibold">67%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Premium Upgrade:</span>
                    <span className="text-yellow-600 font-semibold">15%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Sparkles className="h-5 w-5 text-pink-500" />
                  <h3 className="font-semibold">AI Features</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Smart Replies:</span>
                    <span className="font-semibold">1,234 used</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Photo Analysis:</span>
                    <span className="text-green-600 font-semibold">Active</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Match Predictions:</span>
                    <span className="font-semibold">89% accuracy</span>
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