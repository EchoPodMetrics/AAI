import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Heart, 
  X, 
  MessageCircle, 
  Info, 
  TrendingUp, 
  Target,
  Sparkles,
  Brain,
  Calendar,
  MapPin,
  Star,
  Lightbulb,
  AlertTriangle,
  Coffee,
  MoreHorizontal,
  Zap,
  Shield
} from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';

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
  reasons: string[];
  red_flags: string[];
  conversation_starters: string[];
  ai_insights?: {
    compatibilityAnalysis: string;
    personalityMatch: string;
    dateIdeas: string[];
    warningSignals: string[];
    confidenceScore: number;
  };
  quality_score: number;
}

interface MatchingInsights {
  averageCompatibility: number;
  topMatchingFactors: string[];
  suggestion: string;
}

const EnhancedDailyMatches = () => {
  const { user } = useAuth();
  const [matches, setMatches] = useState<EnhancedMatch[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [selectedMatch, setSelectedMatch] = useState<EnhancedMatch | null>(null);
  const [matchingInsights, setMatchingInsights] = useState<MatchingInsights | null>(null);
  const [subscriptionTier, setSubscriptionTier] = useState('Basic Concierge');
  const [hasEnhancedFeatures, setHasEnhancedFeatures] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchDailyMatches();
    }
  }, [user]);

  const fetchDailyMatches = async () => {
    try {
      setLoading(true);

      // Check for existing AI-enhanced matches first
      const { data: candidatePool, error: poolError } = await supabase
        .from('candidate_pools')
        .select('*')
        .eq('user_id', user?.id)
        .in('pool_type', ['daily_ai_enhanced', 'daily'])
        .gte('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false })
        .limit(1);

      if (poolError) throw poolError;

      if (candidatePool && candidatePool.length > 0) {
        const candidates = candidatePool[0].candidates as unknown as EnhancedMatch[];
        setMatches(candidates);
        
        // Calculate insights
        if (candidates.length > 0) {
          const insights = calculateMatchingInsights(candidates);
          setMatchingInsights(insights);
        }
      } else {
        // Generate new AI-enhanced matches
        await generateEnhancedMatches();
      }
    } catch (error) {
      console.error('Error fetching daily matches:', error);
      toast({
        title: "Error",
        description: "Failed to load your daily matches",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const generateEnhancedMatches = async () => {
    try {
      setGenerating(true);
      
      const { data, error } = await supabase.functions.invoke('enhanced-ai-matching', {
        body: { 
          maxCandidates: 10,
          useAI: true,
          enhancedMode: true
        }
      });

      if (error) throw error;

      if (data?.matches) {
        setMatches(data.matches);
        setMatchingInsights(data.matchingInsights);
        setSubscriptionTier(data.subscriptionTier);
        setHasEnhancedFeatures(data.enhancedFeatures);
        
        toast({
          title: "✨ Fresh Matches Generated!",
          description: data.message,
        });
      }
    } catch (error) {
      console.error('Error generating enhanced matches:', error);
      toast({
        title: "Generation Error",
        description: "Failed to generate AI-powered matches. Please try again.",
        variant: "destructive",
      });
    } finally {
      setGenerating(false);
    }
  };

  const handleInteraction = async (matchId: string, action: 'like' | 'pass' | 'super_like') => {
    try {
      if (!user) return;

      // Log the interaction
      await supabase.from('user_interactions').insert({
        user_id: user.id,
        target_user_id: matchId,
        interaction_type: action,
        interaction_data: { 
          timestamp: new Date().toISOString(),
          from_daily_matches: true,
          ai_enhanced: true
        }
      });

      // Remove from current view
      setMatches(prev => prev.filter(m => m.id !== matchId));

      const actionMessages = {
        like: { title: "Liked! 💝", description: "We'll let you know if it's a match!" },
        super_like: { title: "Super Liked! ⭐", description: "They'll see you liked them!" },
        pass: { title: "Passed", description: "Thanks for your feedback, we'll find better matches" }
      };

      toast(actionMessages[action]);
    } catch (error) {
      console.error('Error handling interaction:', error);
    }
  };

  const calculateMatchingInsights = (matches: EnhancedMatch[]): MatchingInsights => {
    const avgCompatibility = matches.reduce((sum, m) => sum + m.compatibility_with_you, 0) / matches.length;
    const topReasons = matches.flatMap(m => m.reasons).slice(0, 3);

    return {
      averageCompatibility: Math.round(avgCompatibility),
      topMatchingFactors: topReasons,
      suggestion: avgCompatibility > 70 
        ? "You have some excellent potential matches! Take time to read their profiles carefully."
        : "Focus on quality over quantity - even one great connection can change everything!"
    };
  };

  const getMatchQualityConfig = (quality: string) => {
    const configs = {
      high: { color: 'bg-green-500', icon: Star, label: 'High Match' },
      good: { color: 'bg-blue-500', icon: TrendingUp, label: 'Good Match' },
      potential: { color: 'bg-orange-500', icon: Target, label: 'Potential' }
    };
    return configs[quality] || configs.potential;
  };

  const MatchCard = ({ match }: { match: EnhancedMatch }) => {
    const qualityConfig = getMatchQualityConfig(match.match_quality);
    const QualityIcon = qualityConfig.icon;

    return (
      <Card className="overflow-hidden hover:shadow-lg transition-all duration-300">
        <CardHeader className="pb-4">
          <div className="flex items-start justify-between">
            <div className="flex items-center space-x-4">
              <Avatar className="h-16 w-16 ring-2 ring-primary/20">
                <AvatarImage src={match.photos?.[0]} />
                <AvatarFallback className="text-xl font-semibold">
                  {match.display_name.charAt(0)}
                </AvatarFallback>
              </Avatar>
              <div>
                <CardTitle className="flex items-center gap-2">
                  {match.display_name}, {match.age}
                  {hasEnhancedFeatures && (
                    <Badge variant="outline" className="text-xs">
                      <Sparkles className="h-3 w-3 mr-1" />
                      AI Enhanced
                    </Badge>
                  )}
                </CardTitle>
                <div className="flex items-center gap-1 text-muted-foreground">
                  <MapPin className="h-3 w-3" />
                  <span className="text-sm">{match.location}</span>
                </div>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <Badge className={qualityConfig.color}>
                <QualityIcon className="h-3 w-3 mr-1" />
                {qualityConfig.label}
              </Badge>
              <div className="flex items-center gap-1">
                <Shield className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs text-muted-foreground">{match.quality_score}% quality</span>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          <p className="text-sm leading-relaxed">{match.bio}</p>
          
          {match.interests && match.interests.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                <Heart className="h-4 w-4" />
                Interests
              </h4>
              <div className="flex flex-wrap gap-2">
                {match.interests.slice(0, 5).map((interest, idx) => (
                  <Badge key={idx} variant="outline" className="text-xs">
                    {interest}
                  </Badge>
                ))}
                {match.interests.length > 5 && (
                  <Badge variant="outline" className="text-xs">
                    +{match.interests.length - 5} more
                  </Badge>
                )}
              </div>
            </div>
          )}

          {/* Enhanced Compatibility Scores */}
          <div className="bg-gradient-to-r from-primary/5 to-primary/10 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Target className="h-4 w-4 text-blue-500" />
                <span className="text-sm font-medium">They match what you want</span>
              </div>
              <div className="flex items-center gap-2">
                <Progress value={match.compatibility_with_you} className="w-16" />
                <span className="text-sm font-bold">{match.compatibility_with_you}%</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-green-500" />
                <span className="text-sm font-medium">You match what they want</span>
              </div>
              <div className="flex items-center gap-2">
                <Progress value={match.you_compatibility_with_them} className="w-16" />
                <span className="text-sm font-bold">{match.you_compatibility_with_them}%</span>
              </div>
            </div>

            {match.ai_insights && (
              <div className="pt-2 border-t border-primary/20">
                <div className="flex items-start gap-2">
                  <Brain className="h-4 w-4 text-purple-500 mt-0.5" />
                  <div className="flex-1">
                    <p className="text-xs font-medium text-purple-700 mb-1">AI Personality Insight</p>
                    <p className="text-xs text-muted-foreground">{match.ai_insights.personalityMatch}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Match Reasons */}
          {match.reasons.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                <Lightbulb className="h-4 w-4 text-yellow-500" />
                Why this could work
              </h4>
              <div className="space-y-1">
                {match.reasons.slice(0, 3).map((reason, idx) => (
                  <p key={idx} className="text-xs text-muted-foreground flex items-start gap-1">
                    <span className="text-green-500">•</span>
                    {reason}
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Red Flags */}
          {match.red_flags.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-2 flex items-center gap-1">
                <AlertTriangle className="h-4 w-4 text-orange-500" />
                Keep in mind
              </h4>
              <div className="space-y-1">
                {match.red_flags.slice(0, 2).map((flag, idx) => (
                  <p key={idx} className="text-xs text-orange-600 flex items-start gap-1">
                    <span className="text-orange-500">•</span>
                    {flag}
                  </p>
                ))}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            <Button
              variant="outline"
              className="flex-1"
              onClick={() => handleInteraction(match.id, 'pass')}
            >
              <X className="h-4 w-4 mr-2" />
              Pass
            </Button>
            
            {hasEnhancedFeatures && (
              <Button
                variant="outline"
                className="px-3 border-yellow-300 text-yellow-700 hover:bg-yellow-50"
                onClick={() => handleInteraction(match.id, 'super_like')}
              >
                <Star className="h-4 w-4" />
              </Button>
            )}
            
            <Button
              className="flex-1 bg-gradient-to-r from-primary to-primary/80 hover:opacity-90"
              onClick={() => handleInteraction(match.id, 'like')}
            >
              <Heart className="h-4 w-4 mr-2" />
              Like
            </Button>
            
            <Button 
              variant="secondary"
              className="px-3"
              onClick={() => setSelectedMatch(match)}
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h2 className="text-3xl font-bold mb-2">Your Daily Matches</h2>
          <p className="text-muted-foreground">
            AI-powered connections chosen just for you
          </p>
        </div>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="h-64 bg-muted/50" />
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with Insights */}
      <div className="text-center space-y-4">
        <div>
          <h2 className="text-3xl font-bold mb-2 flex items-center justify-center gap-2">
            <Sparkles className="h-8 w-8 text-primary" />
            Your Daily Matches
          </h2>
          <p className="text-muted-foreground">
            AI-powered connections chosen just for you • {matches.length} matches today
          </p>
        </div>

        {/* Matching Insights */}
        {matchingInsights && (
          <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
            <CardContent className="p-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-blue-600">
                    {matchingInsights.averageCompatibility}%
                  </div>
                  <p className="text-xs text-blue-700">Average Compatibility</p>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-600">
                    {matches.filter(m => m.match_quality === 'high').length}
                  </div>
                  <p className="text-xs text-purple-700">High Quality Matches</p>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">
                    {hasEnhancedFeatures ? 'AI+' : 'Standard'}
                  </div>
                  <p className="text-xs text-green-700">Matching Level</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground mt-3 text-center">
                💡 {matchingInsights.suggestion}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Generate New Matches Button */}
        <div className="flex justify-center">
          <Button
            onClick={generateEnhancedMatches}
            disabled={generating}
            variant="outline"
            className="gap-2"
          >
            {generating ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
                Generating AI Matches...
              </>
            ) : (
              <>
                <Zap className="h-4 w-4" />
                Generate Fresh Matches
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Matches Grid */}
      {matches.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No matches yet today</h3>
            <p className="text-muted-foreground mb-4">
              Click "Generate Fresh Matches" to discover new connections with AI!
            </p>
            <Button onClick={generateEnhancedMatches} disabled={generating}>
              <Sparkles className="h-4 w-4 mr-2" />
              Generate AI Matches
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {matches.map((match) => (
            <MatchCard key={match.id} match={match} />
          ))}
        </div>
      )}

      {/* Enhanced Match Detail Modal would go here */}
      {selectedMatch && (
        <MatchDetailModal 
          match={selectedMatch} 
          onClose={() => setSelectedMatch(null)}
          hasEnhancedFeatures={hasEnhancedFeatures}
        />
      )}
    </div>
  );
};

// Match Detail Modal Component
const MatchDetailModal = ({ 
  match, 
  onClose, 
  hasEnhancedFeatures 
}: { 
  match: EnhancedMatch; 
  onClose: () => void;
  hasEnhancedFeatures: boolean;
}) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-background rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-start mb-4">
            <h3 className="text-xl font-bold">{match.display_name}</h3>
            <Button variant="ghost" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="ai-insights">AI Insights</TabsTrigger>
              <TabsTrigger value="conversation">Start Chat</TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview" className="mt-4 space-y-4">
              <div className="text-sm space-y-2">
                <p><strong>Age:</strong> {match.age}</p>
                <p><strong>Location:</strong> {match.location}</p>
                <p><strong>Bio:</strong> {match.bio}</p>
                <p><strong>Interests:</strong> {match.interests.join(', ')}</p>
              </div>
            </TabsContent>
            
            <TabsContent value="ai-insights" className="mt-4">
              {hasEnhancedFeatures && match.ai_insights ? (
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Compatibility Analysis</h4>
                    <p className="text-sm text-muted-foreground">{match.ai_insights.compatibilityAnalysis}</p>
                  </div>
                  
                  {match.ai_insights.dateIdeas.length > 0 && (
                    <div>
                      <h4 className="font-medium mb-2">Date Ideas</h4>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        {match.ai_insights.dateIdeas.map((idea, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <Coffee className="h-4 w-4 mt-0.5" />
                            {idea}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-8">
                  <Sparkles className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">
                    Upgrade to premium for AI-powered insights!
                  </p>
                </div>
              )}
            </TabsContent>
            
            <TabsContent value="conversation" className="mt-4">
              <div className="space-y-4">
                <h4 className="font-medium">Conversation Starters</h4>
                <div className="space-y-2">
                  {match.conversation_starters.map((starter, idx) => (
                    <Button
                      key={idx}
                      variant="outline"
                      className="w-full justify-start text-left h-auto p-3"
                    >
                      <MessageCircle className="h-4 w-4 mr-2 flex-shrink-0" />
                      <span className="text-sm">{starter}</span>
                    </Button>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
};

export default EnhancedDailyMatches;