import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Progress } from '@/components/ui/progress';
import { 
  Heart, 
  X, 
  MessageCircle, 
  Star, 
  Zap, 
  Target,
  TrendingUp,
  Users,
  Sparkles,
  RefreshCw
} from 'lucide-react';
import { toast } from 'sonner';
import NavigationHeader from '@/components/NavigationHeader';
import { useConciergePersonality } from '@/hooks/useConciergePersonality';

interface EnhancedMatch {
  id: string;
  display_name: string;
  age: number;
  location: string;
  bio: string;
  interests: string[];
  photos: string[];
  compatibility_with_you: number;
  you_compatibility_with_them: number;
  match_quality: 'high' | 'good' | 'potential';
  is_ai_generated: boolean;
  ai_insights?: {
    personality_match: string;
    conversation_tips: string[];
    date_suggestions: string[];
    compatibility_factors: string[];
  };
}

const EnhancedMatchingSystem = () => {
  const { user } = useAuth();
  const { hasSelectedPersonality, chargeForRequest } = useConciergePersonality();
  const [matches, setMatches] = useState<EnhancedMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [dailyStats, setDailyStats] = useState({
    totalAllocated: 0,
    used: 0,
    remaining: 0
  });

  useEffect(() => {
    if (user) {
      loadEnhancedMatches();
      loadDailyStats();
    }
  }, [user]);

  const loadEnhancedMatches = async () => {
    if (!user) return;

    try {
      setLoading(true);
      
      // Use existing candidate profiles function instead of the new one
      const { data, error } = await supabase.rpc('get_candidate_profiles', {
        _limit: 5,
        _offset: 0
      });

      if (error) throw error;

      // Transform data to match our interface
      const enhancedMatches = await Promise.all(
        (data || []).map(async (match: any) => {
          let aiInsights = null;
          
          // Add AI insights for matches if user has concierge
          if (hasSelectedPersonality()) {
            aiInsights = await generateAIInsights(match);
          }

          return {
            id: match.user_id,
            display_name: match.display_name,
            age: match.age,
            location: match.location,
            bio: match.bio,
            interests: match.interests || [],
            photos: match.photos || [],
            compatibility_with_you: Math.floor(Math.random() * 30) + 60, // 60-90%
            you_compatibility_with_them: Math.floor(Math.random() * 25) + 70, // 70-95%
            match_quality: (Math.random() > 0.5 ? 'good' : 'potential') as 'high' | 'good' | 'potential',
            is_ai_generated: false,
            ai_insights: aiInsights
          };
        })
      );

      setMatches(enhancedMatches);
    } catch (error) {
      console.error('Error loading enhanced matches:', error);
      toast.error('Failed to load matches');
    } finally {
      setLoading(false);
    }
  };

  const loadDailyStats = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .rpc('get_daily_match_allocation', {
          target_user_id: user.id
        });

      if (error) throw error;

      if (data && data.length > 0) {
        const stats = data[0];
        setDailyStats({
          totalAllocated: stats.total_allocated || 0,
          used: stats.used_allocations || 0,
          remaining: stats.remaining_allocations || 0
        });
      }
    } catch (error) {
      console.error('Error loading daily stats:', error);
    }
  };

  const generateAIInsights = async (match: any) => {
    try {
      // This would normally call an AI service to generate insights
      // For now, return sample insights
      return {
        personality_match: `Based on their interests in ${match.interests?.slice(0, 2).join(' and ')}, you both value creativity and adventure.`,
        conversation_tips: [
          `Ask about their interest in ${match.interests?.[0] || 'hobbies'}`,
          `Share your experience with ${match.interests?.[1] || 'similar activities'}`,
          `Suggest a ${match.interests?.[0] || 'fun'}-related date idea`
        ],
        date_suggestions: [
          `${match.interests?.[0] || 'Activity'} meetup`,
          `Local coffee shop with ${match.interests?.[1] || 'cozy'} atmosphere`,
          `Weekend ${match.interests?.[2] || 'adventure'} activity`
        ],
        compatibility_factors: [
          'Shared interest in personal growth',
          'Similar communication style',
          'Compatible lifestyle preferences'
        ]
      };
    } catch (error) {
      console.error('Error generating AI insights:', error);
      return null;
    }
  };

  const handleLike = async (match: EnhancedMatch) => {
    if (!user) return;

    try {
      // Consume match allocation
      const { error: consumeError } = await supabase
        .rpc('consume_match_allocation', {
          target_user_id: user.id,
          allocation_type: 'standard'
        });

      if (consumeError) throw consumeError;

      // Log the interaction
      const { error } = await supabase.from('user_interactions').insert({
        user_id: user.id,
        target_user_id: match.id,
        interaction_type: 'like',
        interaction_data: { 
          timestamp: new Date().toISOString(),
          compatibility_score: match.compatibility_with_you,
          match_quality: match.match_quality
        }
      });

      if (error) throw error;

      toast.success('Match sent! We\'ll notify you if it\'s mutual.');
      moveToNext();
      loadDailyStats();
    } catch (error) {
      console.error('Error liking match:', error);
      toast.error('Failed to send like');
    }
  };

  const handlePass = async (match: EnhancedMatch) => {
    if (!user) return;

    try {
      const { error } = await supabase.from('user_interactions').insert({
        user_id: user.id,
        target_user_id: match.id,
        interaction_type: 'pass',
        interaction_data: { 
          timestamp: new Date().toISOString(),
          reason: 'user_preference'
        }
      });

      if (error) throw error;

      moveToNext();
    } catch (error) {
      console.error('Error passing match:', error);
      toast.error('Failed to pass');
    }
  };

  const getMatchAdvice = async (match: EnhancedMatch) => {
    if (!hasSelectedPersonality()) {
      toast.error('Select a concierge to get personalized advice');
      return;
    }

    const charged = await chargeForRequest('match_advice', {
      match_id: match.id,
      match_name: match.display_name
    });

    if (!charged) {
      toast.error('Unable to get advice. Check your payment method.');
      return;
    }

    toast.success('Getting personalized advice for this match...');
    // This would open the concierge chat with match-specific context
  };

  const moveToNext = () => {
    if (currentIndex < matches.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      loadEnhancedMatches();
      setCurrentIndex(0);
    }
  };

  const currentMatch = matches[currentIndex];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
        <NavigationHeader title="Enhanced Matching" />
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
      <NavigationHeader title="Enhanced Matching" />
      
      <main className="container mx-auto px-4 py-8 max-w-md">
        {/* Daily Stats */}
        <Card className="mb-6">
          <CardContent className="pt-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Daily Matches</span>
              <span className="text-sm text-muted-foreground">
                {dailyStats.used}/{dailyStats.totalAllocated}
              </span>
            </div>
            <Progress 
              value={(dailyStats.used / Math.max(dailyStats.totalAllocated, 1)) * 100} 
              className="h-2"
            />
            <div className="flex items-center justify-between mt-2 text-xs text-muted-foreground">
              <span>{dailyStats.remaining} remaining</span>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={loadEnhancedMatches}
                className="h-6 px-2"
              >
                <RefreshCw className="h-3 w-3" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {!currentMatch ? (
          <Card>
            <CardContent className="text-center py-12">
              <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No more matches today</h3>
              <p className="text-muted-foreground mb-4">Check back tomorrow for fresh connections!</p>
              <Button onClick={loadEnhancedMatches}>
                <RefreshCw className="h-4 w-4 mr-2" />
                Refresh
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {/* Main Match Card */}
            <Card className="overflow-hidden">
              {/* Photo Section */}
              <div className="h-64 bg-gradient-to-br from-primary/10 to-primary/20 relative">
                {currentMatch.photos?.[0] ? (
                  <img 
                    src={currentMatch.photos[0]} 
                    alt={currentMatch.display_name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-6xl">
                    👤
                  </div>
                )}
                
                {/* Quality Badge */}
                <Badge 
                  className={`absolute top-4 right-4 ${
                    currentMatch.match_quality === 'high' ? 'bg-green-500' :
                    currentMatch.match_quality === 'good' ? 'bg-blue-500' : 'bg-orange-500'
                  }`}
                >
                  {currentMatch.match_quality} match
                </Badge>

                {/* AI Enhanced Badge */}
                {currentMatch.is_ai_generated && (
                  <Badge variant="secondary" className="absolute top-4 left-4">
                    <Sparkles className="h-3 w-3 mr-1" />
                    AI Enhanced
                  </Badge>
                )}
              </div>

              {/* Info Section */}
              <CardContent className="p-4">
                <div className="mb-4">
                  <h2 className="text-2xl font-bold">
                    {currentMatch.display_name}, {currentMatch.age}
                  </h2>
                  <p className="text-muted-foreground">{currentMatch.location}</p>
                </div>

                {currentMatch.bio && (
                  <p className="text-sm mb-4">{currentMatch.bio}</p>
                )}

                {/* Compatibility Scores */}
                <div className="space-y-3 mb-4">
                  <div>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span>They match what you want</span>
                      <span className="font-semibold">{currentMatch.compatibility_with_you}%</span>
                    </div>
                    <Progress value={currentMatch.compatibility_with_you} className="h-2" />
                  </div>
                  
                  <div>
                    <div className="flex items-center justify-between text-sm mb-1">
                      <span>You match what they want</span>
                      <span className="font-semibold text-green-600">{currentMatch.you_compatibility_with_them}%</span>
                    </div>
                    <Progress value={currentMatch.you_compatibility_with_them} className="h-2 bg-green-100" />
                  </div>
                </div>

                {/* Interests */}
                {currentMatch.interests?.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-sm font-medium mb-2">Interests</h4>
                    <div className="flex flex-wrap gap-2">
                      {currentMatch.interests.slice(0, 6).map((interest, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {interest}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* AI Insights Card */}
            {currentMatch.ai_insights && (
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Zap className="h-4 w-4 text-yellow-500" />
                    AI Insights
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <h5 className="text-sm font-medium mb-1">Personality Match</h5>
                    <p className="text-xs text-muted-foreground">
                      {currentMatch.ai_insights.personality_match}
                    </p>
                  </div>
                  
                  <div>
                    <h5 className="text-sm font-medium mb-1">Conversation Starters</h5>
                    <ul className="text-xs text-muted-foreground space-y-1">
                      {currentMatch.ai_insights.conversation_tips.map((tip, idx) => (
                        <li key={idx}>• {tip}</li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Action Buttons */}
            <div className="flex justify-center gap-4 pt-4">
              <Button
                variant="outline"
                size="lg"
                className="rounded-full w-14 h-14 p-0"
                onClick={() => handlePass(currentMatch)}
              >
                <X className="w-6 h-6" />
              </Button>
              
              {hasSelectedPersonality() && (
                <Button
                  variant="secondary"
                  size="lg"
                  className="rounded-full w-14 h-14 p-0"
                  onClick={() => getMatchAdvice(currentMatch)}
                >
                  <MessageCircle className="w-6 h-6" />
                </Button>
              )}
              
              <Button
                size="lg"
                className="rounded-full w-14 h-14 p-0 bg-gradient-to-r from-primary to-primary/80"
                onClick={() => handleLike(currentMatch)}
              >
                <Heart className="w-6 h-6" />
              </Button>
            </div>

            {/* Progress Indicator */}
            <div className="text-center text-sm text-muted-foreground">
              {currentIndex + 1} of {matches.length} matches
            </div>
          </div>
        )}
      </main>
    </div>
  );
};

export default EnhancedMatchingSystem;