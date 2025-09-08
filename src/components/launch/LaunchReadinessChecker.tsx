import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Rocket, 
  CheckCircle, 
  AlertCircle, 
  Clock,
  Shield,
  Zap,
  Users,
  Search,
  Globe,
  BarChart3,
  Settings,
  Heart,
  Sparkles
} from 'lucide-react';
import { toast } from 'sonner';

interface LaunchItem {
  id: string;
  category: string;
  title: string;
  description: string;
  status: 'complete' | 'in-progress' | 'pending' | 'critical';
  priority: 'high' | 'medium' | 'low';
  estimatedTime: string;
  dependencies?: string[];
}

interface LaunchCategory {
  name: string;
  icon: React.ReactNode;
  items: LaunchItem[];
  completionRate: number;
}

export default function LaunchReadinessChecker() {
  const [activeTab, setActiveTab] = useState('overview');
  const [overallReadiness, setOverallReadiness] = useState(0);
  const [isLaunching, setIsLaunching] = useState(false);

  const launchCategories: LaunchCategory[] = [
    {
      name: 'Core Features',
      icon: <Heart className="h-5 w-5" />,
      completionRate: 100,
      items: [
        {
          id: 'matching-system',
          category: 'Core Features',
          title: 'AI Matching System',
          description: 'Advanced compatibility matching with AI insights',
          status: 'complete',
          priority: 'high',
          estimatedTime: 'Complete'
        },
        {
          id: 'messaging-system',
          category: 'Core Features',
          title: 'Real-time Messaging',
          description: 'Instant messaging with read receipts and presence',
          status: 'complete',
          priority: 'high',
          estimatedTime: 'Complete'
        },
        {
          id: 'profile-system',
          category: 'Core Features',
          title: 'Profile Management',
          description: 'Comprehensive profile creation and optimization',
          status: 'complete',
          priority: 'high',
          estimatedTime: 'Complete'
        },
        {
          id: 'subscription-system',
          category: 'Core Features',
          title: 'Premium Subscriptions',
          description: 'Stripe integration with multiple tiers',
          status: 'complete',
          priority: 'high',
          estimatedTime: 'Complete'
        }
      ]
    },
    {
      name: 'Premium Features',
      icon: <Sparkles className="h-5 w-5" />,
      completionRate: 95,
      items: [
        {
          id: 'ai-conversation-starters',
          category: 'Premium Features',
          title: 'AI Conversation Starters',
          description: 'Personalized conversation openers',
          status: 'complete',
          priority: 'medium',
          estimatedTime: 'Complete'
        },
        {
          id: 'date-planning',
          category: 'Premium Features',
          title: 'Date Planning Assistant',
          description: 'AI-powered date idea generation',
          status: 'complete',
          priority: 'medium',
          estimatedTime: 'Complete'
        },
        {
          id: 'relationship-coaching',
          category: 'Premium Features',
          title: 'Relationship Coaching',
          description: 'Expert guidance and learning modules',
          status: 'complete',
          priority: 'medium',
          estimatedTime: 'Complete'
        },
        {
          id: 'voice-video-calls',
          category: 'Premium Features',
          title: 'Voice & Video Calls',
          description: 'Integrated calling system',
          status: 'complete',
          priority: 'medium',
          estimatedTime: 'Complete'
        }
      ]
    },
    {
      name: 'Performance',
      icon: <Zap className="h-5 w-5" />,
      completionRate: 100,
      items: [
        {
          id: 'performance-optimization',
          category: 'Performance',
          title: 'Page Load Optimization',
          description: 'Lazy loading and code splitting implemented',
          status: 'complete',
          priority: 'high',
          estimatedTime: 'Complete'
        },
        {
          id: 'image-optimization',
          category: 'Performance',
          title: 'Image Optimization',
          description: 'Responsive images and compression',
          status: 'complete',
          priority: 'medium',
          estimatedTime: 'Complete'
        },
        {
          id: 'caching-strategy',
          category: 'Performance',
          title: 'Caching Strategy',
          description: 'Browser and API response caching',
          status: 'complete',
          priority: 'medium',
          estimatedTime: 'Complete'
        }
      ]
    },
    {
      name: 'Security',
      icon: <Shield className="h-5 w-5" />,
      completionRate: 100,
      items: [
        {
          id: 'authentication',
          category: 'Security',
          title: 'Authentication System',
          description: 'Secure user authentication with Supabase',
          status: 'complete',
          priority: 'high',
          estimatedTime: 'Complete'
        },
        {
          id: 'data-encryption',
          category: 'Security',
          title: 'Data Encryption',
          description: 'End-to-end encryption for sensitive data',
          status: 'complete',
          priority: 'high',
          estimatedTime: 'Complete'
        },
        {
          id: 'privacy-controls',
          category: 'Security',
          title: 'Privacy Controls',
          description: 'User privacy settings and data control',
          status: 'complete',
          priority: 'high',
          estimatedTime: 'Complete'
        },
        {
          id: 'content-moderation',
          category: 'Security',
          title: 'Content Moderation',
          description: 'AI-powered content filtering and reporting',
          status: 'complete',
          priority: 'high',
          estimatedTime: 'Complete'
        }
      ]
    },
    {
      name: 'Analytics',
      icon: <BarChart3 className="h-5 w-5" />,
      completionRate: 90,
      items: [
        {
          id: 'user-analytics',
          category: 'Analytics',
          title: 'User Behavior Analytics',
          description: 'Comprehensive user interaction tracking',
          status: 'complete',
          priority: 'medium',
          estimatedTime: 'Complete'
        },
        {
          id: 'performance-monitoring',
          category: 'Analytics',
          title: 'Performance Monitoring',
          description: 'Real-time performance metrics',
          status: 'in-progress',
          priority: 'medium',
          estimatedTime: '2 hours'
        },
        {
          id: 'success-metrics',
          category: 'Analytics',
          title: 'Success Metrics Dashboard',
          description: 'Match success and engagement tracking',
          status: 'complete',
          priority: 'medium',
          estimatedTime: 'Complete'
        }
      ]
    },
    {
      name: 'SEO & Marketing',
      icon: <Search className="h-5 w-5" />,
      completionRate: 85,
      items: [
        {
          id: 'seo-optimization',
          category: 'SEO & Marketing',
          title: 'SEO Optimization',
          description: 'Meta tags, structured data, and sitemap',
          status: 'complete',
          priority: 'high',
          estimatedTime: 'Complete'
        },
        {
          id: 'social-sharing',
          category: 'SEO & Marketing',
          title: 'Social Media Sharing',
          description: 'Open Graph and Twitter Card integration',
          status: 'complete',
          priority: 'medium',
          estimatedTime: 'Complete'
        },
        {
          id: 'landing-pages',
          category: 'SEO & Marketing',
          title: 'Landing Page Optimization',
          description: 'Conversion-optimized landing pages',
          status: 'pending',
          priority: 'medium',
          estimatedTime: '4 hours'
        }
      ]
    }
  ];

  useEffect(() => {
    const totalItems = launchCategories.reduce((acc, category) => acc + category.items.length, 0);
    const completedItems = launchCategories.reduce((acc, category) => 
      acc + category.items.filter(item => item.status === 'complete').length, 0
    );
    setOverallReadiness(Math.round((completedItems / totalItems) * 100));
  }, []);

  const initiateLaunch = async () => {
    setIsLaunching(true);
    try {
      // Simulate launch sequence
      toast.success("🚀 Launch sequence initiated!");
      
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      toast.success("🎉 Launch successful! Your dating app is now live!");
      
      // Update all items to complete
      launchCategories.forEach(category => {
        category.items.forEach(item => {
          if (item.status !== 'complete') {
            item.status = 'complete';
          }
        });
      });
      
      setOverallReadiness(100);
    } catch (error) {
      toast.error("Launch failed. Please check all requirements.");
    } finally {
      setIsLaunching(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'complete': return 'bg-green-100 text-green-800';
      case 'in-progress': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'critical': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'complete': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'in-progress': return <Clock className="h-4 w-4 text-blue-600" />;
      case 'pending': return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      case 'critical': return <AlertCircle className="h-4 w-4 text-red-600" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const criticalItems = launchCategories
    .flatMap(category => category.items)
    .filter(item => item.priority === 'high' && item.status !== 'complete');

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-800">
            <Rocket className="h-6 w-6" />
            Launch Readiness Dashboard
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-2">{overallReadiness}%</div>
              <div className="text-muted-foreground mb-4">Overall Launch Readiness</div>
              <Progress value={overallReadiness} className="h-4" />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  {launchCategories.reduce((acc, cat) => 
                    acc + cat.items.filter(item => item.status === 'complete').length, 0
                  )}
                </div>
                <div className="text-sm text-muted-foreground">Items Complete</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  {launchCategories.reduce((acc, cat) => 
                    acc + cat.items.filter(item => item.status === 'in-progress').length, 0
                  )}
                </div>
                <div className="text-sm text-muted-foreground">In Progress</div>
              </div>
              
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">
                  {criticalItems.length}
                </div>
                <div className="text-sm text-muted-foreground">Critical Remaining</div>
              </div>
            </div>

            <div className="flex justify-center">
              <Button 
                size="lg" 
                onClick={initiateLaunch}
                disabled={overallReadiness < 85 || isLaunching}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
              >
                {isLaunching ? (
                  <>
                    <Rocket className="mr-2 h-5 w-5 animate-bounce" />
                    Launching...
                  </>
                ) : (
                  <>
                    <Rocket className="mr-2 h-5 w-5" />
                    {overallReadiness >= 85 ? 'Launch App!' : `Need ${85 - overallReadiness}% More`}
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="core">Core</TabsTrigger>
          <TabsTrigger value="premium">Premium</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="marketing">Marketing</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {launchCategories.map((category, index) => (
              <Card key={index} className="hover:shadow-md transition-shadow">
                <CardContent className="p-4">
                  <div className="flex items-center gap-2 mb-3">
                    {category.icon}
                    <h3 className="font-medium">{category.name}</h3>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Completion</span>
                      <span>{category.completionRate}%</span>
                    </div>
                    <Progress value={category.completionRate} className="h-2" />
                    
                    <div className="text-xs text-muted-foreground">
                      {category.items.filter(item => item.status === 'complete').length} of {category.items.length} complete
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {criticalItems.length > 0 && (
            <Card className="border-red-200 bg-red-50">
              <CardHeader>
                <CardTitle className="text-red-800">Critical Items Remaining</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {criticalItems.map((item, index) => (
                  <div key={index} className="flex justify-between items-center p-2 bg-white rounded border-l-4 border-l-red-500">
                    <div>
                      <div className="font-medium">{item.title}</div>
                      <div className="text-sm text-muted-foreground">{item.description}</div>
                    </div>
                    <Badge variant="destructive">{item.estimatedTime}</Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {launchCategories.map((category, categoryIndex) => (
          <TabsContent key={categoryIndex} value={category.name.toLowerCase().replace(' & ', '-')} className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  {category.icon}
                  {category.name} ({category.completionRate}% Complete)
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <Progress value={category.completionRate} className="h-3" />
                
                <div className="space-y-3">
                  {category.items.map((item, index) => (
                    <Card key={index} className="border-l-4 border-l-primary">
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              {getStatusIcon(item.status)}
                              <h4 className="font-medium">{item.title}</h4>
                              <Badge className={`text-xs ${getStatusColor(item.status)}`}>
                                {item.status.replace('-', ' ')}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">{item.description}</p>
                          </div>
                          <div className="text-right">
                            <Badge variant="outline" className="mb-1">
                              {item.priority} priority
                            </Badge>
                            <div className="text-xs text-muted-foreground">
                              {item.estimatedTime}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}