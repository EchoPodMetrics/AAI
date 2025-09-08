import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface DailyMatch {
  id: string;
  user_id: string;
  matched_user_id: string;
  compatibility_score: number;
  match_type: string;
  status: string;
  created_at: string;
  profile: any;
  match_factors?: string[];
}

export const useDailyMatches = () => {
  const [loading, setLoading] = useState(false);
  const [matches, setMatches] = useState<DailyMatch[]>([]);
  const [lastGenerated, setLastGenerated] = useState<string | null>(null);
  const { toast } = useToast();

  const generateDailyMatches = async (matchCount: number = 5, preferences: any = {}) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('daily-match-engine', {
        body: {
          action: 'generate_daily_matches',
          match_count: matchCount,
          preferences
        }
      });

      if (error) throw error;

      setMatches(data.matches || []);
      setLastGenerated(data.generated_at);
      
      toast({
        title: "New Daily Matches! 🌟",
        description: `Found ${data.matches?.length || 0} potential matches for you today.`,
      });

      return data;
    } catch (error) {
      toast({
        title: "Match Generation Failed",
        description: "Unable to generate matches. Please try again later.",
        variant: "destructive",
      });
      console.error("Generate matches error:", error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getDailyMatches = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('daily-match-engine', {
        body: { action: 'get_daily_matches' }
      });

      if (error) throw error;

      setMatches(data.matches || []);
      return data.matches;
    } catch (error) {
      console.error("Get daily matches error:", error);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const likeMatch = async (matchId: string) => {
    try {
      const { error } = await supabase
        .from('matches')
        .update({ status: 'liked' })
        .eq('id', matchId);

      if (error) throw error;

      // Update local state
      setMatches(prev => prev.map(match => 
        match.id === matchId ? { ...match, status: 'liked' } : match
      ));

      toast({
        title: "Match Liked! 💕",
        description: "We'll let you know if they like you back!",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Unable to process like. Please try again.",
        variant: "destructive",
      });
      console.error("Like match error:", error);
    }
  };

  const passMatch = async (matchId: string) => {
    try {
      const { error } = await supabase
        .from('matches')
        .update({ status: 'passed' })
        .eq('id', matchId);

      if (error) throw error;

      // Update local state
      setMatches(prev => prev.map(match => 
        match.id === matchId ? { ...match, status: 'passed' } : match
      ));

      toast({
        title: "Match Passed",
        description: "Don't worry, there are more great matches waiting!",
      });
    } catch (error) {
      toast({
        title: "Error", 
        description: "Unable to process pass. Please try again.",
        variant: "destructive",
      });
      console.error("Pass match error:", error);
    }
  };

  const superLikeMatch = async (matchId: string) => {
    try {
      const { error } = await supabase
        .from('matches')
        .update({ 
          status: 'super_liked',
          match_type: 'super_like'
        })
        .eq('id', matchId);

      if (error) throw error;

      // Update local state
      setMatches(prev => prev.map(match => 
        match.id === matchId ? { ...match, status: 'super_liked' } : match
      ));

      toast({
        title: "Super Like Sent! ⭐",
        description: "Your super like stands out from the crowd!",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Unable to send super like. Please try again.",
        variant: "destructive",
      });
      console.error("Super like error:", error);
    }
  };

  const getMatchStats = async () => {
    try {
      const { data: stats, error } = await supabase
        .from('matches')
        .select('status')
        .eq('user_id', (await supabase.auth.getUser()).data.user?.id);

      if (error) throw error;

      const totalMatches = stats?.length || 0;
      const likes = stats?.filter(s => s.status === 'liked').length || 0;
      const superLikes = stats?.filter(s => s.status === 'super_liked').length || 0;
      const mutual = stats?.filter(s => s.status === 'mutual').length || 0;

      return {
        total: totalMatches,
        likes,
        super_likes: superLikes,
        mutual_matches: mutual,
        success_rate: totalMatches > 0 ? Math.round((mutual / totalMatches) * 100) : 0
      };
    } catch (error) {
      console.error("Get match stats error:", error);
      return null;
    }
  };

  const clearMatches = () => {
    setMatches([]);
    setLastGenerated(null);
  };

  return {
    loading,
    matches,
    lastGenerated,
    generateDailyMatches,
    getDailyMatches,
    likeMatch,
    passMatch,
    superLikeMatch,
    getMatchStats,
    clearMatches,
  };
};