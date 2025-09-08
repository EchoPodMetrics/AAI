import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, X, MessageCircle, Info, TrendingUp, Target } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface Match {
  id: string;
  display_name: string;
  age: number;
  location: string;
  bio: string;
  interests: string[];
  photos: string[];
  compatibility_with_you: number; // How well they match your preferences
  you_compatibility_with_them: number; // How well you match their preferences
  match_quality: 'high' | 'good' | 'potential';
  is_ai_generated?: boolean;
}

const DailyMatches = () => {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewedProfiles, setViewedProfiles] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  useEffect(() => {
    fetchDailyMatches();
  }, []);

  const fetchDailyMatches = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Get today's candidate pool
      const { data: candidatePool, error: poolError } = await supabase
        .from('candidate_pools')
        .select('*')
        .eq('user_id', user.id)
        .eq('pool_type', 'daily')
        .gte('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false })
        .limit(1);

      if (poolError) throw poolError;

      if (candidatePool && candidatePool.length > 0) {
        const candidates = candidatePool[0].candidates as any[];
        setMatches(candidates.slice(0, 5)); // Show up to 5 matches
      } else {
        // Generate daily matches if none exist
        await generateDailyMatches(user.id);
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

  const generateDailyMatches = async (userId: string) => {
    try {
      // Call the AI matching engine
      const { data, error } = await supabase.functions.invoke('ai-matching-engine', {
        body: { 
          userId,
          maxCandidates: 5,
          ensureMinimum: true // Ensure at least 1-5 matches with AI generation if needed
        }
      });

      if (error) throw error;

      if (data?.matches) {
        setMatches(data.matches);
      }
    } catch (error) {
      console.error('Error generating daily matches:', error);
      // Fallback: show sample matches to ensure user always has content
      setMatches(generateSampleMatches());
    }
  };

  const generateSampleMatches = (): Match[] => {
    return [
      {
        id: 'ai-1',
        display_name: 'Alex',
        age: 28,
        location: 'Nearby',
        bio: 'Love hiking and good conversations',
        interests: ['hiking', 'books', 'coffee'],
        photos: [],
        compatibility_with_you: 65,
        you_compatibility_with_them: 88,
        match_quality: 'potential',
        is_ai_generated: true
      },
      {
        id: 'ai-2', 
        display_name: 'Sam',
        age: 32,
        location: 'Your City',
        bio: 'Looking for genuine connections',
        interests: ['travel', 'music', 'cooking'],
        photos: [],
        compatibility_with_you: 78,
        you_compatibility_with_them: 82,
        match_quality: 'good',
        is_ai_generated: true
      }
    ];
  };

  const handleInteraction = async (matchId: string, action: 'like' | 'pass') => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      // Log the interaction
      await supabase.from('user_interactions').insert({
        user_id: user.id,
        target_user_id: matchId,
        interaction_type: action,
        interaction_data: { timestamp: new Date().toISOString() }
      });

      // Remove from current view
      setMatches(prev => prev.filter(m => m.id !== matchId));

      toast({
        title: action === 'like' ? "Liked!" : "Passed",
        description: action === 'like' ? 
          "We'll let you know if it's a match!" : 
          "Thanks for your feedback, we'll find better matches",
      });
    } catch (error) {
      console.error('Error handling interaction:', error);
    }
  };

  const getMatchQualityColor = (quality: string) => {
    switch (quality) {
      case 'high': return 'bg-green-500';
      case 'good': return 'bg-blue-500';
      case 'potential': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  const getCompatibilityMessage = (yourScore: number, theirScore: number) => {
    if (theirScore >= 80) {
      return `You're a ${theirScore}% match for what they want! The ball is in their court.`;
    } else if (theirScore >= 60) {
      return `You're a ${theirScore}% match for them. Could be worth exploring!`;
    } else {
      return `They're ${yourScore}% what you're looking for. Sometimes opposites attract!`;
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {[...Array(3)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="h-48 bg-muted/50" />
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-3xl font-bold mb-2">Your Daily Matches</h2>
        <p className="text-muted-foreground">
          Fresh connections chosen just for you. Remember, love works in mysterious ways!
        </p>
      </div>

      {matches.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold mb-2">No more matches today</h3>
            <p className="text-muted-foreground">Check back tomorrow for fresh connections!</p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {matches.map((match) => (
            <Card key={match.id} className="overflow-hidden">
              <CardHeader className="pb-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-4">
                    <Avatar className="h-16 w-16">
                      <AvatarImage src={match.photos?.[0]} />
                      <AvatarFallback className="text-xl">
                        {match.display_name.charAt(0)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="flex items-center gap-2">
                        {match.display_name}, {match.age}
                        {match.is_ai_generated && (
                          <Badge variant="secondary" className="text-xs">
                            AI Enhanced
                          </Badge>
                        )}
                      </CardTitle>
                      <p className="text-muted-foreground">{match.location}</p>
                    </div>
                  </div>
                  <Badge className={getMatchQualityColor(match.match_quality)}>
                    {match.match_quality}
                  </Badge>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                <p className="text-sm">{match.bio}</p>
                
                {match.interests && match.interests.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium mb-2">Interests</h4>
                    <div className="flex flex-wrap gap-2">
                      {match.interests.slice(0, 4).map((interest, idx) => (
                        <Badge key={idx} variant="outline" className="text-xs">
                          {interest}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* Dual Compatibility Scores */}
                <div className="bg-muted/50 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Target className="h-4 w-4 text-blue-500" />
                      <span className="text-sm font-medium">They match what you want</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-500 h-2 rounded-full" 
                          style={{ width: `${match.compatibility_with_you}%` }}
                        />
                      </div>
                      <span className="text-sm font-bold">{match.compatibility_with_you}%</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4 text-green-500" />
                      <span className="text-sm font-medium">You match what they want</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-16 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-500 h-2 rounded-full" 
                          style={{ width: `${match.you_compatibility_with_them}%` }}
                        />
                      </div>
                      <span className="text-sm font-bold">{match.you_compatibility_with_them}%</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2 pt-2 border-t">
                    <Info className="h-4 w-4 text-muted-foreground mt-0.5" />
                    <p className="text-xs text-muted-foreground">
                      {getCompatibilityMessage(match.compatibility_with_you, match.you_compatibility_with_them)}
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button
                    variant="outline"
                    className="flex-1"
                    onClick={() => handleInteraction(match.id, 'pass')}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Pass
                  </Button>
                  <Button
                    className="flex-1 bg-gradient-to-r from-love-red to-love-dark hover:opacity-90"
                    onClick={() => handleInteraction(match.id, 'like')}
                  >
                    <Heart className="h-4 w-4 mr-2" />
                    Like
                  </Button>
                  <Button variant="secondary">
                    <MessageCircle className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};

export default DailyMatches;