import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Crown, 
  TrendingUp, 
  Heart, 
  MessageSquare, 
  Users,
  Sparkles,
  Target,
  Zap,
  Calendar,
  Eye
} from 'lucide-react';
import { Link } from 'react-router-dom';

interface PremiumFeature {
  name: string;
  description: string;
  icon: React.ReactNode;
  route: string;
  category: 'AI' | 'Analytics' | 'Social' | 'Optimization';
  status: 'active' | 'new' | 'popular';
}

interface UserStats {
  profileViews: number;
  matches: number;
  messages: number;
  responseRate: number;
}

export default function PremiumDashboard() {
  const [activeTab, setActiveTab] = useState('overview');

  const userStats: UserStats = {
    profileViews: 1247,
    matches: 89,
    messages: 156,
    responseRate: 72
  };

  const premiumFeatures: PremiumFeature[] = [
    {
      name: 'AI Conversation Starters',
      description: 'Get personalized conversation openers',
      icon: <MessageSquare className="h-5 w-5" />,
      route: '/conversation-starters',
      category: 'AI',
      status: 'popular'
    },
    {
      name: 'Profile Optimization Engine',
      description: 'AI-powered profile enhancement',
      icon: <Sparkles className="h-5 w-5" />,
      route: '/profile-optimization-engine',
      category: 'Optimization',
      status: 'active'
    },
    {
      name: 'Behavior Analytics',
      description: 'Deep insights into your dating patterns',
      icon: <TrendingUp className="h-5 w-5" />,
      route: '/behavior-analytics',
      category: 'Analytics',
      status: 'new'
    },
    {
      name: 'Social Integration',
      description: 'Connect your social media accounts',
      icon: <Users className="h-5 w-5" />,
      route: '/social-integration',
      category: 'Social',
      status: 'active'
    },
    {
      name: 'Date Planning Assistant',
      description: 'AI-curated date ideas for every occasion',
      icon: <Calendar className="h-5 w-5" />,
      route: '/date-planning-assistant',
      category: 'AI',
      status: 'popular'
    },
    {
      name: 'Relationship Coaching',
      description: 'Expert guidance and learning modules',
      icon: <Target className="h-5 w-5" />,
      route: '/relationship-coaching-hub',
      category: 'Optimization',
      status: 'active'
    }
  ];

  const achievements = [
    { title: 'Profile Perfectionist', description: '100% profile completion', unlocked: true },
    { title: 'Conversation Master', description: 'Send 50 messages', unlocked: true },
    { title: 'Match Maker', description: 'Get 25 matches', unlocked: false },
    { title: 'Social Butterfly', description: 'Connect 3 social accounts', unlocked: true }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'popular': return 'bg-orange-100 text-orange-800';
      case 'new': return 'bg-green-100 text-green-800';
      case 'active': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'AI': return 'bg-purple-100 text-purple-800';
      case 'Analytics': return 'bg-blue-100 text-blue-800';
      case 'Social': return 'bg-green-100 text-green-800';
      case 'Optimization': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-2 border-yellow-200 bg-gradient-to-r from-yellow-50 to-orange-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-yellow-800">
            <Crown className="h-6 w-6" />
            Premium Dashboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Eye className="h-5 w-5 text-blue-600 mr-1" />
                <div className="text-2xl font-bold">{userStats.profileViews}</div>
              </div>
              <div className="text-sm text-muted-foreground">Profile Views</div>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Heart className="h-5 w-5 text-red-600 mr-1" />
                <div className="text-2xl font-bold">{userStats.matches}</div>
              </div>
              <div className="text-sm text-muted-foreground">Total Matches</div>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <MessageSquare className="h-5 w-5 text-green-600 mr-1" />
                <div className="text-2xl font-bold">{userStats.messages}</div>
              </div>
              <div className="text-sm text-muted-foreground">Messages Sent</div>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center mb-2">
                <Zap className="h-5 w-5 text-yellow-600 mr-1" />
                <div className="text-2xl font-bold">{userStats.responseRate}%</div>
              </div>
              <div className="text-sm text-muted-foreground">Response Rate</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Features</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
          <TabsTrigger value="insights">AI Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {premiumFeatures.map((feature, index) => (
              <Card key={index} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                      {feature.icon}
                      <h3 className="font-medium">{feature.name}</h3>
                    </div>
                    <Badge className={`text-xs ${getStatusColor(feature.status)}`}>
                      {feature.status}
                    </Badge>
                  </div>
                  
                  <p className="text-sm text-muted-foreground mb-3">
                    {feature.description}
                  </p>
                  
                  <div className="flex justify-between items-center">
                    <Badge variant="outline" className={`text-xs ${getCategoryColor(feature.category)}`}>
                      {feature.category}
                    </Badge>
                    <Button asChild size="sm">
                      <Link to={feature.route}>
                        Try Now
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="achievements" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Your Achievements</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {achievements.map((achievement, index) => (
                <div key={index} className={`p-3 rounded-lg border ${
                  achievement.unlocked ? 'bg-green-50 border-green-200' : 'bg-gray-50 border-gray-200'
                }`}>
                  <div className="flex justify-between items-center">
                    <div>
                      <h4 className={`font-medium ${
                        achievement.unlocked ? 'text-green-900' : 'text-gray-600'
                      }`}>
                        {achievement.title}
                      </h4>
                      <p className={`text-sm ${
                        achievement.unlocked ? 'text-green-700' : 'text-gray-500'
                      }`}>
                        {achievement.description}
                      </p>
                    </div>
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      achievement.unlocked ? 'bg-green-200' : 'bg-gray-200'
                    }`}>
                      {achievement.unlocked ? (
                        <Crown className="h-4 w-4 text-green-600" />
                      ) : (
                        <div className="w-3 h-3 bg-gray-400 rounded-full" />
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <div className="grid gap-4">
            <Card className="border-l-4 border-l-blue-500">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Sparkles className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-blue-900">Profile Optimization Tip</h4>
                    <p className="text-sm text-blue-700">
                      Your profile views increased by 40% after adding lifestyle photos. 
                      Consider adding 2 more photos showing your hobbies.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-l-4 border-l-green-500">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <TrendingUp className="h-5 w-5 text-green-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-green-900">Matching Success</h4>
                    <p className="text-sm text-green-700">
                      Your match rate is 23% above average! Your conversation starters 
                      are particularly effective with users who share your interests.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card className="border-l-4 border-l-purple-500">
              <CardContent className="p-4">
                <div className="flex items-start gap-3">
                  <Target className="h-5 w-5 text-purple-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-purple-900">Activity Pattern</h4>
                    <p className="text-sm text-purple-700">
                      You're most successful when active between 7-9 PM on weekdays. 
                      Consider focusing your activity during these peak hours.
                    </p>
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