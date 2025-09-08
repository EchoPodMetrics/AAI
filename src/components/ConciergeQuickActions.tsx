import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { 
  MessageCircle, 
  X, 
  Sparkles, 
  Heart,
  Calendar,
  MapPin,
  Phone,
  Clock,
  Star,
  TrendingUp,
  Users,
  Zap,
  AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useConciergePersonality } from '@/hooks/useConciergePersonality';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';

interface ConciergeQuickActionsProps {
  onClose: () => void;
  context?: string;
}

const ConciergeQuickActions: React.FC<ConciergeQuickActionsProps> = ({ 
  onClose, 
  context = 'general' 
}) => {
  const { user } = useAuth();
  const { activePersonality, hasSelectedPersonality } = useConciergePersonality();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);

  useEffect(() => {
    if (user) {
      loadRecentActivity();
    }
  }, [user]);

  const loadRecentActivity = async () => {
    try {
      const { data, error } = await supabase
        .from('concierge_activity_log')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) throw error;
      setRecentActivity(data || []);
    } catch (error) {
      console.error('Error loading recent activity:', error);
    }
  };

  const quickActions = [
    {
      id: 'profile_review',
      title: 'Review My Profile',
      description: 'Get AI feedback on your dating profile',
      icon: Star,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
      action: async () => {
        await executeQuickAction('profile_review', 'Review and optimize my dating profile for better matches');
      }
    },
    {
      id: 'match_analysis',
      title: 'Analyze My Matches',
      description: 'Deep dive into compatibility patterns',
      icon: Heart,
      color: 'text-pink-600',
      bgColor: 'bg-pink-100',
      action: async () => {
        await executeQuickAction('match_analysis', 'Analyze my recent matches and provide compatibility insights');
      }
    },
    {
      id: 'conversation_help',
      title: 'Conversation Starter',
      description: 'Get personalized ice breakers',
      icon: MessageCircle,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      action: async () => {
        await executeQuickAction('conversation_help', 'Help me start great conversations with my matches');
      }
    },
    {
      id: 'date_planning',
      title: 'Plan a Date',
      description: 'Creative date ideas for any situation',
      icon: Calendar,
      color: 'text-green-600',
      bgColor: 'bg-green-100',
      action: async () => {
        await executeQuickAction('date_planning', 'Help me plan an amazing date that will create a great connection');
      }
    },
    {
      id: 'compatibility_check',
      title: 'Compatibility Check',
      description: 'Analyze specific match compatibility',
      icon: TrendingUp,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100',
      action: async () => {
        await executeQuickAction('compatibility_check', 'Analyze the compatibility potential with my current matches');
      }
    },
    {
      id: 'dating_strategy',
      title: 'Dating Strategy',
      description: 'Personalized approach recommendations',
      icon: Zap,
      color: 'text-orange-600',
      bgColor: 'bg-orange-100',
      action: async () => {
        await executeQuickAction('dating_strategy', 'Create a personalized dating strategy based on my goals and preferences');
      }
    }
  ];

  const executeQuickAction = async (actionType: string, prompt: string) => {
    if (!hasSelectedPersonality()) {
      toast.error('Please select a concierge personality first');
      return;
    }

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('chat-with-concierge', {
        body: {
          message: prompt,
          systemPrompt: `You are ${activePersonality?.name}, providing quick actionable advice for ${actionType}. Be specific, practical, and encouraging.`,
          conversationHistory: ''
        }
      });

      if (error) throw error;

      // Log the quick action
      await supabase
        .from('concierge_activity_log')
        .insert({
          user_id: user?.id,
          action: `quick_action_${actionType}`,
          details: {
            action_type: actionType,
            prompt,
            response_generated: true,
            timestamp: new Date().toISOString()
          }
        });

      toast.success(`${activePersonality?.name} has your ${actionType} advice ready!`);
      
      // You could expand this to show the response in a modal or navigate to a detailed view
      console.log('AI Response:', data?.response);
      
    } catch (error) {
      console.error('Error executing quick action:', error);
      toast.error('Failed to get advice. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const formatActivityTime = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl max-h-[90vh] flex flex-col">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-primary/10 rounded-full">
              <Sparkles className="h-6 w-6 text-primary" />
            </div>
            <div>
              <CardTitle className="text-xl">Quick Actions</CardTitle>
              <p className="text-sm text-muted-foreground">
                {hasSelectedPersonality() 
                  ? `${activePersonality?.name} is ready to help`
                  : 'Select a concierge to get started'
                }
              </p>
            </div>
          </div>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </CardHeader>
        
        <CardContent className="flex-1 overflow-hidden">
          <ScrollArea className="h-full">
            {!hasSelectedPersonality() ? (
              <div className="text-center py-8">
                <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="font-semibold mb-2">No Concierge Selected</h3>
                <p className="text-muted-foreground mb-4">
                  Please select a concierge personality to access quick actions and personalized assistance.
                </p>
                <Button onClick={() => navigate('/subscription')}>
                  Select Your AI Personas
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Quick Actions Grid */}
                <div>
                  <h3 className="font-semibold mb-3">Quick Actions</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {quickActions.map((action) => {
                      const Icon = action.icon;
                      return (
                        <Card 
                          key={action.id}
                          className="cursor-pointer hover:shadow-md transition-all hover:scale-105"
                          onClick={action.action}
                        >
                          <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                              <div className={cn(
                                "p-2 rounded-full",
                                action.bgColor
                              )}>
                                <Icon className={cn("h-4 w-4", action.color)} />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className="font-medium text-sm">{action.title}</h4>
                                <p className="text-xs text-muted-foreground mt-1">
                                  {action.description}
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      );
                    })}
                  </div>
                </div>

                {/* Recent Activity */}
                {recentActivity.length > 0 && (
                  <>
                    <Separator />
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center gap-2">
                        <Clock className="h-4 w-4" />
                        Recent Activity
                      </h3>
                      <div className="space-y-2">
                        {recentActivity.map((activity, index) => (
                          <div key={index} className="flex items-center gap-3 p-2 bg-muted/50 rounded">
                            <div className="w-2 h-2 bg-primary rounded-full"></div>
                            <div className="flex-1">
                              <p className="text-sm">{activity.action.replace(/_/g, ' ')}</p>
                              <p className="text-xs text-muted-foreground">
                                {formatActivityTime(activity.created_at)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </>
                )}

                {/* Context-Specific Actions */}
                {context === 'dating' && (
                  <>
                    <Separator />
                    <div>
                      <h3 className="font-semibold mb-3">Dating Focus</h3>
                      <div className="grid grid-cols-2 gap-2">
                        <Button variant="outline" size="sm" className="justify-start">
                          <Heart className="h-3 w-3 mr-2" />
                          Match Insights
                        </Button>
                        <Button variant="outline" size="sm" className="justify-start">
                          <MessageCircle className="h-3 w-3 mr-2" />
                          Message Help
                        </Button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
};

export default ConciergeQuickActions;