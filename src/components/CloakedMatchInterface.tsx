import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  Heart, 
  MessageCircle, 
  Eye, 
  EyeOff, 
  Brain, 
  Target, 
  Users,
  Lightbulb,
  Calendar,
  MessageSquare,
  TrendingUp,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import MultiplayerLoveHateSwipe from './MultiplayerLoveHateSwipe';

interface CompatibilityScore {
  id: string;
  overall_compatibility_percentage: number;
  compatibility_breakdown: any;
  ai_analysis_report: any;
}

interface CloakedMatch {
  id: string;
  user_1_id: string;
  user_2_id: string;
  user_1_cloaked_name: string;
  user_2_cloaked_name: string;
  status: string;
  interaction_level: string;
  compatibility_score: CompatibilityScore;
  created_at: string;
}

export const CloakedMatchInterface = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [matches, setMatches] = useState<CloakedMatch[]>([]);
  const [selectedMatch, setSelectedMatch] = useState<CloakedMatch | null>(null);
  const [loading, setLoading] = useState(true);
  const [revealingMatch, setRevealingMatch] = useState<string | null>(null);
  const [showMultiplayerSwipe, setShowMultiplayerSwipe] = useState(false);

  useEffect(() => {
    if (user) {
      loadCloakedMatches();
    }
  }, [user]);

  const loadCloakedMatches = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('cloaked_matches')
        .select(`
          *,
          compatibility_score:compatibility_scores!compatibility_score_id(*)
        `)
        .or(`user_1_id.eq.${user.id},user_2_id.eq.${user.id}`)
        .eq('status', 'active')
        .order('created_at', { ascending: false });

      if (error) throw error;

      setMatches(data || []);
      if (data && data.length > 0 && !selectedMatch) {
        setSelectedMatch(data[0]);
      }
    } catch (error) {
      console.error('Error loading matches:', error);
      toast.error('Failed to load matches');
    } finally {
      setLoading(false);
    }
  };

  const handleRevealIdentity = async (matchId: string) => {
    setRevealingMatch(matchId);
    
    try {
      const { error } = await supabase
        .from('cloaked_matches')
        .update({ 
          interaction_level: 'revealed',
          revealed_at: new Date().toISOString()
        })
        .eq('id', matchId);

      if (error) throw error;

      toast.success('Identity revealed! Your match will be notified.');
      await loadCloakedMatches();
    } catch (error) {
      console.error('Error revealing identity:', error);
      toast.error('Failed to reveal identity');
    } finally {
      setRevealingMatch(null);
    }
  };

  const startConversation = async (match: CloakedMatch) => {
    const otherUserId = match.user_1_id === user?.id ? match.user_2_id : match.user_1_id;
    
    try {
      const { data, error } = await supabase.functions.invoke('get-conversations', {
        body: { other_user_id: otherUserId }
      });

      if (error) throw error;

      // Navigate to messages with the conversation
      toast.success('Starting conversation...');
    } catch (error) {
      console.error('Error starting conversation:', error);
      toast.error('Failed to start conversation');
    }
  };

  const getMyCloakedName = (match: CloakedMatch): string => {
    return match.user_1_id === user?.id ? match.user_1_cloaked_name : match.user_2_cloaked_name;
  };

  const getTheirCloakedName = (match: CloakedMatch): string => {
    return match.user_1_id === user?.id ? match.user_2_cloaked_name : match.user_1_cloaked_name;
  };

  const getCompatibilityColor = (percentage: number): string => {
    if (percentage >= 80) return 'text-green-600';
    if (percentage >= 65) return 'text-blue-600';
    if (percentage >= 50) return 'text-yellow-600';
    return 'text-orange-600';
  };

  if (!user) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold mb-4">Please sign in</h2>
        <p className="text-muted-foreground">You need to be signed in to view your matches.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-pulse">
          <div className="w-80 h-96 bg-muted rounded-lg mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your matches...</p>
        </div>
      </div>
    );
  }

  if (matches.length === 0) {
    return (
      <div className="text-center py-12">
        <Heart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
        <h2 className="text-2xl font-semibold mb-4">No Matches Yet</h2>
        <p className="text-muted-foreground mb-6">
          Keep using Love Hate Swipe to help our AI find your perfect matches!
        </p>
        <Button onClick={() => navigate('/love-hate-swipe')}>
          Continue Swiping
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Your AI Matches</h1>
        <p className="text-muted-foreground">
          AI Concierges have analyzed your compatibility and found these potential matches
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Matches List */}
        <div className="space-y-4">
          <h2 className="text-xl font-semibold flex items-center">
            <Users className="w-5 h-5 mr-2" />
            Your Matches ({matches.length})
          </h2>
          
          {matches.map((match) => (
            <Card 
              key={match.id}
              className={`p-4 cursor-pointer transition-all hover:shadow-md ${
                selectedMatch?.id === match.id ? 'ring-2 ring-primary' : ''
              }`}
              onClick={() => setSelectedMatch(match)}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">{getTheirCloakedName(match)}</h3>
                <Badge variant="secondary" className="flex items-center">
                  <Brain className="w-3 h-3 mr-1" />
                  {match.compatibility_score?.overall_compatibility_percentage}%
                </Badge>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Compatibility</span>
                  <span className={getCompatibilityColor(match.compatibility_score?.overall_compatibility_percentage || 0)}>
                    {match.compatibility_score?.overall_compatibility_percentage}%
                  </span>
                </div>
                <Progress 
                  value={match.compatibility_score?.overall_compatibility_percentage || 0} 
                  className="h-2"
                />
              </div>

              <div className="flex items-center justify-between mt-3 text-sm text-muted-foreground">
                <span className="flex items-center">
                  {match.interaction_level === 'anonymous' ? (
                    <><EyeOff className="w-3 h-3 mr-1" /> Anonymous</>
                  ) : (
                    <><Eye className="w-3 h-3 mr-1" /> Revealed</>
                  )}
                </span>
                <span>
                  {new Date(match.created_at).toLocaleDateString()}
                </span>
              </div>
            </Card>
          ))}
        </div>

        {/* Selected Match Details */}
        <div className="lg:col-span-2">
          {selectedMatch && (
            <Card className="p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-semibold mb-1">
                    {getTheirCloakedName(selectedMatch)}
                  </h2>
                  <p className="text-muted-foreground">
                    You appear as: {getMyCloakedName(selectedMatch)}
                  </p>
                </div>
                <div className="text-right">
                  <div className={`text-3xl font-bold ${getCompatibilityColor(selectedMatch.compatibility_score?.overall_compatibility_percentage || 0)}`}>
                    {selectedMatch.compatibility_score?.overall_compatibility_percentage}%
                  </div>
                  <p className="text-sm text-muted-foreground">Compatibility</p>
                </div>
              </div>

              <Tabs defaultValue="analysis" className="w-full">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="analysis">Analysis</TabsTrigger>
                  <TabsTrigger value="breakdown">Breakdown</TabsTrigger>
                  <TabsTrigger value="suggestions">Suggestions</TabsTrigger>
                  <TabsTrigger value="actions">Actions</TabsTrigger>
                </TabsList>

                <TabsContent value="analysis" className="space-y-4">
                  <div className="space-y-4">
                    <div>
                      <h3 className="font-semibold flex items-center mb-2">
                        <Brain className="w-4 h-4 mr-2" />
                        AI Analysis Summary
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {selectedMatch.compatibility_score?.ai_analysis_report?.executive_summary}
                      </p>
                    </div>

                    <Separator />

                    <div>
                      <h4 className="font-medium flex items-center mb-2">
                        <CheckCircle className="w-4 h-4 mr-2 text-green-600" />
                        Compatibility Strengths
                      </h4>
                      <ul className="space-y-1">
                        {selectedMatch.compatibility_score?.ai_analysis_report?.strengths?.map((strength: string, index: number) => (
                          <li key={index} className="text-sm text-muted-foreground flex items-start">
                            <span className="w-2 h-2 bg-green-500 rounded-full mt-2 mr-2 flex-shrink-0" />
                            {strength}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {selectedMatch.compatibility_score?.ai_analysis_report?.challenges?.length > 0 && (
                      <div>
                        <h4 className="font-medium flex items-center mb-2">
                          <AlertCircle className="w-4 h-4 mr-2 text-yellow-600" />
                          Areas to Explore
                        </h4>
                        <ul className="space-y-1">
                          {selectedMatch.compatibility_score?.ai_analysis_report?.challenges?.map((challenge: string, index: number) => (
                            <li key={index} className="text-sm text-muted-foreground flex items-start">
                              <span className="w-2 h-2 bg-yellow-500 rounded-full mt-2 mr-2 flex-shrink-0" />
                              {challenge}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="breakdown" className="space-y-4">
                  <div className="space-y-4">
                    <h3 className="font-semibold">Compatibility by Category</h3>
                    {selectedMatch.compatibility_score?.compatibility_breakdown && 
                      Object.entries(selectedMatch.compatibility_score.compatibility_breakdown).map(([category, data]: [string, any]) => (
                        <div key={category} className="space-y-2">
                          <div className="flex justify-between items-center">
                            <span className="text-sm font-medium capitalize">
                              {category.replace('_', ' ')}
                            </span>
                            <span className={`text-sm font-semibold ${getCompatibilityColor(data.score)}`}>
                              {data.score}%
                            </span>
                          </div>
                          <Progress value={data.score} className="h-2" />
                          <p className="text-xs text-muted-foreground">{data.category_summary}</p>
                        </div>
                      ))}
                  </div>
                </TabsContent>

                <TabsContent value="suggestions" className="space-y-4">
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-medium flex items-center mb-2">
                        <MessageSquare className="w-4 h-4 mr-2" />
                        Conversation Starters
                      </h4>
                      <ul className="space-y-2">
                        {selectedMatch.compatibility_score?.ai_analysis_report?.conversation_starters?.map((starter: string, index: number) => (
                          <li key={index} className="text-sm p-3 bg-muted rounded-lg">
                            "{starter}"
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-medium flex items-center mb-2">
                        <Calendar className="w-4 h-4 mr-2" />
                        Date Ideas
                      </h4>
                      <ul className="space-y-2">
                        {selectedMatch.compatibility_score?.ai_analysis_report?.date_suggestions?.map((suggestion: string, index: number) => (
                          <li key={index} className="text-sm p-3 bg-muted rounded-lg flex items-start">
                            <Lightbulb className="w-4 h-4 mr-2 mt-0.5 text-yellow-500" />
                            {suggestion}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </TabsContent>

                <TabsContent value="actions" className="space-y-4">
                  <div className="space-y-4">
                    <div className="p-4 bg-muted rounded-lg">
                      <h4 className="font-medium mb-2">Current Status: Anonymous</h4>
                      <p className="text-sm text-muted-foreground mb-4">
                        You're both interacting anonymously. You can start chatting or reveal your identity when ready.
                      </p>
                    </div>

                    <div className="space-y-3">
                      <Button 
                        className="w-full" 
                        onClick={() => startConversation(selectedMatch)}
                      >
                        <MessageCircle className="w-4 h-4 mr-2" />
                        Start Anonymous Chat
                      </Button>

                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => setShowMultiplayerSwipe(true)}
                      >
                        <Users className="w-4 h-4 mr-2" />
                        Play Love Hate Swipe Together
                      </Button>

                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => handleRevealIdentity(selectedMatch.id)}
                        disabled={revealingMatch === selectedMatch.id}
                      >
                        <Eye className="w-4 h-4 mr-2" />
                        {revealingMatch === selectedMatch.id ? 'Revealing...' : 'Reveal Your Identity'}
                      </Button>

                      {selectedMatch.compatibility_score?.overall_compatibility_percentage >= 80 && (
                        <Button 
                          variant="default"
                          className="w-full bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600"
                        >
                          <Heart className="w-4 h-4 mr-2" />
                          Ask Them Out
                        </Button>
                      )}
                    </div>

                    <div className="text-xs text-muted-foreground space-y-1">
                      <p>• Both identities remain hidden until one of you chooses to reveal</p>
                      <p>• You can chat anonymously to get to know each other first</p>
                      <p>• High compatibility matches unlock special dating features</p>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </Card>
          )}
        </div>
      </div>
      
      {/* Multiplayer Swipe Modal */}
      {showMultiplayerSwipe && selectedMatch && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <MultiplayerLoveHateSwipe 
                matchId={selectedMatch.id}
                onClose={() => setShowMultiplayerSwipe(false)}
              />
            </div>
          </Card>
        </div>
      )}
    </div>
  );
};