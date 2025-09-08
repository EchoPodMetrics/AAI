import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useConciergePersonality } from '@/hooks/useConciergePersonality';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  Heart, 
  Brain, 
  Sparkles, 
  Target, 
  TrendingUp,
  Zap,
  Users,
  BookOpen,
  Activity,
  Clock,
  CheckCircle,
  Star
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface WellnessGoal {
  id: string;
  title: string;
  description: string;
  category: 'mental_health' | 'physical_wellness' | 'relationships' | 'career' | 'personal_growth';
  progress: number;
  target_value: number;
  current_value: number;
  deadline: string;
  status: 'active' | 'completed' | 'paused';
}

interface LifeMetrics {
  wellness_score: number;
  relationship_health: number;
  personal_growth: number;
  stress_level: number;
  life_satisfaction: number;
  daily_streak: number;
}

interface CompanionService {
  id: string;
  name: string;
  description: string;
  icon: React.ComponentType<any>;
  category: 'coaching' | 'therapy' | 'wellness' | 'productivity';
  duration: string;
  credits: number;
  available: boolean;
}

const LifeCompanionHub = () => {
  const { user } = useAuth();
  const { hasSelectedPersonality, chargeForRequest, activePersonality } = useConciergePersonality();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [goals, setGoals] = useState<WellnessGoal[]>([]);
  const [metrics, setMetrics] = useState<LifeMetrics | null>(null);
  const [loading, setLoading] = useState(true);

  const companionServices: CompanionService[] = [
    {
      id: 'life_coaching',
      name: 'Life Coaching Session',
      description: 'Personalized guidance for achieving your life goals and aspirations',
      icon: Target,
      category: 'coaching',
      duration: '45 min',
      credits: 8,
      available: true
    },
    {
      id: 'wellness_check',
      name: 'Wellness Check-in',
      description: 'Regular wellness assessment and personalized improvement suggestions',
      icon: Heart,
      category: 'wellness',
      duration: '20 min',
      credits: 4,
      available: true
    },
    {
      id: 'stress_management',
      name: 'Stress Management',
      description: 'Learn coping strategies and stress reduction techniques',
      icon: Brain,
      category: 'therapy',
      duration: '30 min',
      credits: 6,
      available: true
    }
  ];

  useEffect(() => {
    if (user) {
      loadWellnessData();
    }
  }, [user]);

  const loadWellnessData = async () => {
    if (!user) return;

    try {
      setLoading(true);

      // Mock wellness goals
      const mockGoals: WellnessGoal[] = [
        {
          id: '1',
          title: 'Daily Self-Confidence Practice',
          description: 'Build self-confidence through daily affirmations and positive self-talk',
          category: 'mental_health',
          progress: 75,
          target_value: 30,
          current_value: 22,
          deadline: '2024-02-15',
          status: 'active'
        },
        {
          id: '2',
          title: 'Healthy Communication Skills',
          description: 'Improve communication in relationships and social interactions',
          category: 'relationships',
          progress: 60,
          target_value: 10,
          current_value: 6,
          deadline: '2024-02-28',
          status: 'active'
        }
      ];

      setGoals(mockGoals);

      // Generate mock life metrics
      const mockMetrics: LifeMetrics = {
        wellness_score: Math.floor(Math.random() * 20) + 75,
        relationship_health: Math.floor(Math.random() * 25) + 70,
        personal_growth: Math.floor(Math.random() * 30) + 65,
        stress_level: Math.floor(Math.random() * 40) + 20,
        life_satisfaction: Math.floor(Math.random() * 25) + 70,
        daily_streak: Math.floor(Math.random() * 20) + 5
      };

      setMetrics(mockMetrics);

    } catch (error) {
      console.error('Error loading wellness data:', error);
      toast.error('Failed to load wellness data');
    } finally {
      setLoading(false);
    }
  };

  const requestCompanionService = async (service: CompanionService) => {
    if (!user || !hasSelectedPersonality()) {
      toast.error('Please select a concierge personality first');
      return;
    }

    try {
      const charged = await chargeForRequest('life_companion_service', {
        service_id: service.id,
        service_name: service.name,
        credits: service.credits,
        category: service.category
      });

      if (!charged) {
        toast.error('Unable to process request. Check your payment method.');
        return;
      }

      const { data, error } = await supabase.functions.invoke('life-companion-assistant', {
        body: { 
          userId: user.id,
          serviceType: service.id,
          serviceName: service.name,
          personality: activePersonality,
          requestData: { goals, metrics }
        }
      });

      if (error) throw error;

      toast.success(`${service.name} session initiated successfully!`);

    } catch (error) {
      console.error('Error requesting companion service:', error);
      toast.error('Failed to initiate service');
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
      <Card className="bg-gradient-to-r from-purple-500/10 to-pink-500/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Sparkles className="h-6 w-6 text-purple-600" />
            Life Companion Hub
            {hasSelectedPersonality() && <span className="text-2xl">🌟</span>}
          </CardTitle>
          <p className="text-muted-foreground">
            Your AI wellness companion for holistic life improvement and personal growth
          </p>
        </CardHeader>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="services">Services</TabsTrigger>
          <TabsTrigger value="goals">Goals</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Life Metrics Dashboard */}
          {metrics && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="h-5 w-5" />
                  Life Wellness Dashboard
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-primary">{metrics.wellness_score}%</div>
                    <div className="text-sm text-muted-foreground">Overall Wellness</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-pink-600">{metrics.relationship_health}%</div>
                    <div className="text-sm text-muted-foreground">Relationship Health</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{metrics.personal_growth}%</div>
                    <div className="text-sm text-muted-foreground">Personal Growth</div>
                  </div>
                </div>
                <Progress value={metrics.wellness_score} className="h-2" />
              </CardContent>
            </Card>
          )}

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Quick Wellness Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {companionServices.map((service) => {
                const ServiceIcon = service.icon;
                return (
                  <div
                    key={service.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer"
                    onClick={() => requestCompanionService(service)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center">
                        <ServiceIcon className="h-5 w-5 text-white" />
                      </div>
                      <div>
                        <h4 className="font-medium">{service.name}</h4>
                        <p className="text-sm text-muted-foreground">{service.duration}</p>
                      </div>
                    </div>
                    <Badge variant="secondary" className="text-xs">
                      {service.credits} credits
                    </Badge>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="services" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Life Companion Services</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {companionServices.map((service) => {
                const ServiceIcon = service.icon;
                return (
                  <div
                    key={service.id}
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 cursor-pointer"
                    onClick={() => requestCompanionService(service)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-primary rounded-full flex items-center justify-center">
                        <ServiceIcon className="h-6 w-6 text-white" />
                      </div>
                      <div>
                        <h4 className="font-medium">{service.name}</h4>
                        <p className="text-sm text-muted-foreground">{service.description}</p>
                        <Badge variant="outline" className="text-xs mt-1">
                          <Clock className="h-3 w-3 mr-1" />
                          {service.duration}
                        </Badge>
                      </div>
                    </div>
                    <Badge className="text-xs">
                      <Zap className="h-3 w-3 mr-1" />
                      {service.credits} credits
                    </Badge>
                  </div>
                );
              })}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="goals" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Wellness Goals
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {goals.map((goal) => (
                <div key={goal.id} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium">{goal.title}</h4>
                    <Badge variant="secondary">{goal.status}</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-3">{goal.description}</p>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span>Progress: {goal.current_value}/{goal.target_value}</span>
                      <span className="font-bold">{goal.progress}%</span>
                    </div>
                    <Progress value={goal.progress} className="h-2" />
                  </div>
                </div>
              ))}
              <Button className="w-full">
                <Target className="h-4 w-4 mr-2" />
                Create New Goal
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Tips */}
      <Card className="bg-blue-50/50">
        <CardContent className="pt-4">
          <div className="flex items-start gap-3">
            <BookOpen className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-900">Wellness Tips</h4>
              <ul className="text-sm text-blue-700 space-y-1 mt-1">
                <li>• Regular check-ins improve AI personalization</li>
                <li>• Set specific, measurable goals for better tracking</li>
                <li>• Combine multiple wellness services for holistic improvement</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LifeCompanionHub;