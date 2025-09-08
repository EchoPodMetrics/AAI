import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useConciergePersonality } from '@/hooks/useConciergePersonality';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  Bot, 
  Heart, 
  MessageCircle, 
  Calendar, 
  Target,
  Zap,
  Star,
  Clock,
  TrendingUp,
  Users,
  Gift,
  ChevronRight,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from 'react-router-dom';

interface ConciergeService {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  category: 'coaching' | 'planning' | 'optimization' | 'analysis';
  credits: number;
  duration: string;
  available: boolean;
  premium: boolean;
}

interface AssistantStats {
  total_interactions: number;
  success_rate: number;
  user_satisfaction: number;
  active_goals: number;
  completed_tasks: number;
  relationship_progress: number;
}

const ConciergePersonalAssistantHub = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { 
    activePersonality,
    hasSelectedPersonality,
    chargeForRequest
  } = useConciergePersonality();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState<AssistantStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedService, setSelectedService] = useState<string | null>(null);

  const services: ConciergeService[] = [
    {
      id: 'dating_coaching',
      name: 'Personal Dating Coach',
      description: 'Get personalized advice on dating strategies and relationship building',
      icon: Heart,
      category: 'coaching',
      credits: 5,
      duration: '30 min',
      available: true,
      premium: true
    },
    {
      id: 'conversation_starter',
      name: 'Conversation Starter Ideas',
      description: 'AI-generated conversation starters tailored to your matches',
      icon: MessageCircle,
      category: 'coaching',
      credits: 2,
      duration: '5 min',
      available: true,
      premium: false
    },
    {
      id: 'date_planning',
      name: 'Date Planning Assistant',
      description: 'Complete date planning from venue selection to conversation topics',
      icon: Calendar,
      category: 'planning',
      credits: 8,
      duration: '45 min',
      available: true,
      premium: true
    },
    {
      id: 'profile_optimization',
      name: 'Profile Optimization',
      description: 'Enhance your profile with AI-powered suggestions and insights',
      icon: Target,
      category: 'optimization',
      credits: 6,
      duration: '20 min',
      available: true,
      premium: true
    },
    {
      id: 'compatibility_analysis',
      name: 'Deep Compatibility Analysis',
      description: 'Analyze relationship potential with detailed compatibility reports',
      icon: TrendingUp,
      category: 'analysis',
      credits: 10,
      duration: '60 min',
      available: true,
      premium: true
    },
    {
      id: 'relationship_goals',
      name: 'Relationship Goal Setting',
      description: 'Set and track personalized relationship and dating goals',
      icon: Star,
      category: 'coaching',
      credits: 4,
      duration: '25 min',
      available: true,
      premium: true
    }
  ];

  useEffect(() => {
    if (user) {
      loadAssistantStats();
    }
  }, [user]);

  const loadAssistantStats = async () => {
    if (!user) return;

    try {
      // Load user stats from concierge activity log
      const { data, error } = await supabase
        .from('concierge_activity_log')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Calculate mock stats based on interactions
      const mockStats: AssistantStats = {
        total_interactions: data?.length || 0,
        success_rate: Math.floor(Math.random() * 20) + 80, // 80-100%
        user_satisfaction: Math.floor(Math.random() * 15) + 85, // 85-100%
        active_goals: Math.floor(Math.random() * 5) + 2, // 2-7
        completed_tasks: Math.floor(Math.random() * 20) + 10, // 10-30
        relationship_progress: Math.floor(Math.random() * 40) + 60 // 60-100%
      };

      setStats(mockStats);
    } catch (error) {
      console.error('Error loading assistant stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const requestService = async (service: ConciergeService) => {
    if (!user || !hasSelectedPersonality()) {
      toast.error('Please select a concierge personality first');
      return;
    }

    try {
      setSelectedService(service.id);

      // Charge for premium services
      if (service.premium) {
        const charged = await chargeForRequest('concierge_service', {
          service_id: service.id,
          service_name: service.name,
          credits: service.credits
        });

        if (!charged) {
          toast.error('Unable to process request. Check your payment method.');
          return;
        }
      }

      // Route to appropriate service handler
      switch (service.id) {
        case 'dating_coaching':
          navigate('/concierge');
          break;
        case 'conversation_starter':
          navigate('/smart-messaging');
          break;
        case 'date_planning':
          navigate('/date-planning');
          break;
        case 'profile_optimization':
          navigate('/profile-optimization');
          break;
        case 'compatibility_analysis':
          navigate('/enhanced-matching');
          break;
        case 'relationship_goals':
          navigate('/personal-growth');
          break;
        default:
          toast.success(`${service.name} service initiated!`);
      }

    } catch (error) {
      console.error('Error requesting service:', error);
      toast.error('Failed to initiate service');
    } finally {
      setSelectedService(null);
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'coaching': return 'bg-blue-500';
      case 'planning': return 'bg-purple-500';
      case 'optimization': return 'bg-green-500';
      case 'analysis': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'coaching': return Heart;
      case 'planning': return Calendar;
      case 'optimization': return Target;
      case 'analysis': return TrendingUp;
      default: return Bot;
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse space-y-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <CardContent className="h-32 bg-muted/50" />
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-purple-500/10 to-blue-500/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Bot className="h-6 w-6 text-purple-600" />
            AI Personal Assistant
            {hasSelectedPersonality() && activePersonality && (
              <span className="text-2xl">🤖</span>
            )}
          </CardTitle>
          <p className="text-muted-foreground">
            Your personalized AI concierge for dating success and relationship growth
          </p>
          {activePersonality && (
            <Badge className="w-fit bg-purple-100 text-purple-800">
              Active: {activePersonality.name}
            </Badge>
          )}
        </CardHeader>
      </Card>

      {!hasSelectedPersonality() && (
        <Card className="bg-yellow-50 border-yellow-200">
          <CardContent className="pt-4">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-yellow-900">Choose Your AI Personality</h4>
                <p className="text-sm text-yellow-700 mt-1">
                  Select an AI concierge personality to unlock personalized assistance and premium services.
                </p>
                <Button 
                  variant="outline" 
                  className="mt-3"
                  onClick={() => navigate('/personality-selector')}
                >
                  Select Personality
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="services">Services</TabsTrigger>
          <TabsTrigger value="goals">Goals</TabsTrigger>
          <TabsTrigger value="history">History</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Performance Stats */}
          {stats && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Assistant Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{stats.total_interactions}</div>
                    <div className="text-sm text-muted-foreground">Total Sessions</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{stats.success_rate}%</div>
                    <div className="text-sm text-muted-foreground">Success Rate</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{stats.user_satisfaction}%</div>
                    <div className="text-sm text-muted-foreground">Satisfaction</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">{stats.active_goals}</div>
                    <div className="text-sm text-muted-foreground">Active Goals</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">{stats.completed_tasks}</div>
                    <div className="text-sm text-muted-foreground">Tasks Done</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-pink-600">{stats.relationship_progress}%</div>
                    <div className="text-sm text-muted-foreground">Progress</div>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Relationship Progress</span>
                    <span className="text-sm font-bold">{stats.relationship_progress}%</span>
                  </div>
                  <Progress value={stats.relationship_progress} className="h-2" />
                </div>
              </CardContent>
            </Card>
          )}

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Quick Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {services.slice(0, 3).map((service) => {
                const IconComponent = service.icon;
                return (
                  <div
                    key={service.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer"
                    onClick={() => requestService(service)}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${getCategoryColor(service.category)}`}>
                        <IconComponent className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <h4 className="font-medium">{service.name}</h4>
                        <p className="text-sm text-muted-foreground">{service.duration}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {service.premium && (
                        <Badge variant="secondary" className="text-xs">
                          {service.credits} credits
                        </Badge>
                      )}
                      <ChevronRight className="h-4 w-4 text-muted-foreground" />
                    </div>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="services" className="space-y-6">
          {/* Service Categories */}
          <div className="grid gap-6">
            {['coaching', 'planning', 'optimization', 'analysis'].map((category) => {
              const categoryServices = services.filter(s => s.category === category);
              const CategoryIcon = getCategoryIcon(category);
              
              return (
                <Card key={category}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 capitalize">
                      <CategoryIcon className="h-5 w-5" />
                      {category} Services
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {categoryServices.map((service) => {
                      const ServiceIcon = service.icon;
                      return (
                        <div
                          key={service.id}
                          className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 cursor-pointer"
                          onClick={() => requestService(service)}
                        >
                          <div className="flex items-center gap-3">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center ${getCategoryColor(service.category)}`}>
                              <ServiceIcon className="h-6 w-6 text-white" />
                            </div>
                            <div>
                              <h4 className="font-medium">{service.name}</h4>
                              <p className="text-sm text-muted-foreground">{service.description}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="outline" className="text-xs">
                                  <Clock className="h-3 w-3 mr-1" />
                                  {service.duration}
                                </Badge>
                                {service.premium && (
                                  <Badge className="text-xs">
                                    <Zap className="h-3 w-3 mr-1" />
                                    {service.credits} credits
                                  </Badge>
                                )}
                              </div>
                            </div>
                          </div>
                          <ChevronRight className="h-5 w-5 text-muted-foreground" />
                        </div>
                      );
                    })}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="goals" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Relationship Goals
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {[
                { goal: 'Improve conversation skills', progress: 75, status: 'active' },
                { goal: 'Get 3 quality matches per week', progress: 90, status: 'active' },
                { goal: 'Plan memorable first dates', progress: 60, status: 'active' },
                { goal: 'Build confidence in dating', progress: 85, status: 'active' },
                { goal: 'Optimize profile for better matches', progress: 100, status: 'completed' }
              ].map((goal, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-medium">{goal.goal}</span>
                    <div className="flex items-center gap-2">
                      {goal.status === 'completed' ? (
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      ) : (
                        <span className="text-sm font-bold">{goal.progress}%</span>
                      )}
                    </div>
                  </div>
                  <Progress value={goal.progress} className="h-2" />
                </div>
              ))}
              
              <Button className="w-full mt-4" variant="outline">
                <Target className="h-4 w-4 mr-2" />
                Set New Goal
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="history" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Recent Interactions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { service: 'Dating Coach Session', date: '2 hours ago', result: 'Improved confidence tips' },
                { service: 'Profile Optimization', date: '1 day ago', result: 'Bio enhanced, 3 new matches' },
                { service: 'Date Planning', date: '3 days ago', result: 'Perfect venue suggestions' },
                { service: 'Compatibility Analysis', date: '1 week ago', result: '92% compatibility found' }
              ].map((interaction, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <h4 className="font-medium">{interaction.service}</h4>
                    <p className="text-sm text-muted-foreground">{interaction.result}</p>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {interaction.date}
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Tips */}
      <Card className="bg-blue-50/50">
        <CardContent className="pt-4">
          <div className="flex items-start gap-3">
            <Gift className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-900">Maximize Your Assistant</h4>
              <ul className="text-sm text-blue-700 space-y-1 mt-1">
                <li>• Regular check-ins improve AI personalization and recommendations</li>
                <li>• Set specific, measurable goals for better tracking and results</li>
                <li>• Combine multiple services for comprehensive dating strategy</li>
                <li>• Provide feedback to help your assistant learn your preferences</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ConciergePersonalAssistantHub;