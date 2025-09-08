import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useConciergePersonality } from '@/hooks/useConciergePersonality';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { 
  MessageCircle, 
  Heart, 
  User, 
  Calendar, 
  Star, 
  Zap,
  Target,
  TrendingUp,
  Users,
  BookOpen,
  Sparkles
} from 'lucide-react';
import { toast } from 'sonner';
import NavigationHeader from '@/components/NavigationHeader';
import ConciergeChat from '@/components/ConciergeChat';
import { useNavigate } from 'react-router-dom';

interface QuickAction {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  context: string;
  cost: number;
  category: 'dating' | 'profile' | 'growth' | 'strategy';
}

const ConciergeHubPage = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { activePersonality, hasSelectedPersonality, loading, chargeForRequest } = useConciergePersonality();
  const [chatOpen, setChatOpen] = useState(false);
  const [chatContext, setChatContext] = useState('general');
  const [initialMessage, setInitialMessage] = useState('');

  const quickActions: QuickAction[] = [
    {
      id: 'profile_review',
      title: 'Profile Review',
      description: 'Get feedback on your dating profile and photos',
      icon: User,
      context: 'profile_optimization',
      cost: 1,
      category: 'profile'
    },
    {
      id: 'dating_strategy',
      title: 'Dating Strategy',
      description: 'Personalized advice for your dating approach',
      icon: Target,
      context: 'dating_strategy',
      cost: 1,
      category: 'strategy'
    },
    {
      id: 'conversation_starters',
      title: 'Conversation Help',
      description: 'Get amazing ice breakers and conversation ideas',
      icon: MessageCircle,
      context: 'conversation_help',
      cost: 1,
      category: 'dating'
    },
    {
      id: 'date_planning',
      title: 'Date Planning',
      description: 'Plan the perfect date based on your match',
      icon: Calendar,
      context: 'date_planning',
      cost: 1,
      category: 'dating'
    },
    {
      id: 'confidence_boost',
      title: 'Confidence Boost',
      description: 'Overcome dating anxiety and build self-confidence',
      icon: Zap,
      context: 'confidence_building',
      cost: 1,
      category: 'growth'
    },
    {
      id: 'match_analysis',
      title: 'Match Analysis',
      description: 'Analyze your matches and compatibility scores',
      icon: TrendingUp,
      context: 'match_analysis',
      cost: 1,
      category: 'strategy'
    }
  ];

  const handleQuickAction = async (action: QuickAction) => {
    if (!hasSelectedPersonality()) {
      toast.error('Please select a concierge personality first');
      navigate('/subscription');
      return;
    }

    const charged = await chargeForRequest(action.id, { 
      title: action.title,
      category: action.category 
    });

    if (!charged) {
      toast.error('Unable to process request. Please check your payment method.');
      return;
    }

    setChatContext(action.context);
    setInitialMessage(`I'd like help with ${action.title.toLowerCase()}. ${action.description}`);
    setChatOpen(true);
  };

  const startGeneralChat = async () => {
    if (!hasSelectedPersonality()) {
      toast.error('Please select a concierge personality first');
      navigate('/subscription');
      return;
    }

    setChatContext('general');
    setInitialMessage('');
    setChatOpen(true);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'dating': return Heart;
      case 'profile': return User;
      case 'growth': return Sparkles;
      case 'strategy': return Target;
      default: return MessageCircle;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'dating': return 'bg-red-100 text-red-700 border-red-200';
      case 'profile': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'growth': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'strategy': return 'bg-green-100 text-green-700 border-green-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
        <NavigationHeader title="Concierge Hub" />
        <main className="container mx-auto px-4 py-8">
          <div className="flex justify-center items-center min-h-[400px]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
      <NavigationHeader title="Concierge Hub" />
      
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold mb-2">Your Personal Concierge</h1>
          <p className="text-muted-foreground">
            Get personalized dating advice, profile help, and relationship coaching
          </p>
        </div>

        {/* Active Concierge */}
        {activePersonality ? (
          <Card className="mb-8 bg-gradient-to-r from-primary/5 to-primary/10 border-primary/20">
            <CardHeader>
              <div className="flex items-center gap-4">
                <Avatar className="h-16 w-16 bg-gradient-to-r from-primary to-primary/80">
                  <AvatarFallback className="text-white text-2xl">
                    {activePersonality.avatar_emoji}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <CardTitle className="text-xl">{activePersonality.name}</CardTitle>
                  <p className="text-muted-foreground">{activePersonality.description}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Badge variant="secondary">{activePersonality.communication_style}</Badge>
                    <Badge variant="outline">$1 per request</Badge>
                  </div>
                </div>
                <Button onClick={startGeneralChat} className="flex items-center gap-2">
                  <MessageCircle className="h-4 w-4" />
                  Start Chat
                </Button>
              </div>
            </CardHeader>
          </Card>
        ) : (
          <Card className="mb-8 border-orange-200 bg-orange-50">
            <CardContent className="text-center py-8">
              <div className="text-4xl mb-4">🤖</div>
              <h3 className="text-lg font-semibold mb-2">No Concierge Selected</h3>
              <p className="text-muted-foreground mb-4">
                Choose a concierge personality to get personalized dating advice
              </p>
              <Button onClick={() => navigate('/subscription')}>
                Select Your AI Personas
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Star className="h-5 w-5 text-yellow-500" />
            Quick Actions
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickActions.map((action) => {
              const IconComponent = action.icon;
              const CategoryIcon = getCategoryIcon(action.category);
              
              return (
                <Card 
                  key={action.id}
                  className="cursor-pointer hover:shadow-md transition-shadow"
                  onClick={() => handleQuickAction(action)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-primary/10 text-primary">
                          <IconComponent className="h-5 w-5" />
                        </div>
                        <div>
                          <CardTitle className="text-base">{action.title}</CardTitle>
                        </div>
                      </div>
                      <Badge 
                        variant="outline" 
                        className={`text-xs ${getCategoryColor(action.category)}`}
                      >
                        <CategoryIcon className="h-3 w-3 mr-1" />
                        {action.category}
                      </Badge>
                    </div>
                  </CardHeader>
                  
                  <CardContent className="pt-0">
                    <p className="text-sm text-muted-foreground mb-3">
                      {action.description}
                    </p>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1 text-sm font-medium">
                        <span>${action.cost}</span>
                        <span className="text-xs text-muted-foreground">per request</span>
                      </div>
                      
                      {!hasSelectedPersonality() && (
                        <Badge variant="secondary" className="text-xs">
                          Requires concierge
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Additional Services */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5" />
                Personal Growth
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                Explore tarot readings, astrology reports, and personality quizzes
                to enhance your self-awareness and dating success.
              </p>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => navigate('/personal-growth')}
              >
                Explore Growth Services
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Your Matches
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground mb-4">
                View your daily matches and get personalized advice on how
                to approach each connection.
              </p>
              <Button 
                variant="outline" 
                className="w-full"
                onClick={() => navigate('/matches')}
              >
                View Matches
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>

      {/* Chat Modal */}
      <ConciergeChat
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        context={chatContext}
        initialMessage={initialMessage}
      />
    </div>
  );
};

export default ConciergeHubPage;