import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, X, MessageCircle, MapPin, User, Camera, Star } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { FilteredPhotoDisplay } from "@/components/FilteredPhotoDisplay";
import { useNavigate } from "react-router-dom";

interface UserProfile {
  id: string;
  user_id: string;
  display_name: string;
  age: number;
  location: string;
  bio: string;
  photos: string[];
  interests: string[];
  profession: string;
  education_level: string;
  profile_completion_score: number;
}

interface Match {
  id: string;
  profile: UserProfile;
  compatibility_score: number;
  mutual_interests: string[];
}

export default function BasicMatchingSystem() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [currentMatch, setCurrentMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      fetchMatches();
    }
  }, [user]);

  const fetchMatches = async () => {
    if (!user) return;

    try {
      setLoading(true);
      
      // Get user's own profile for matching logic
      const { data: userProfile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (profileError) {
        console.error('Error fetching user profile:', profileError);
        // If user doesn't have a profile, redirect to profile creation
        if (profileError.code === 'PGRST116') {
          toast({
            title: "Complete Your Profile",
            description: "Please complete your profile to start matching",
            variant: "destructive"
          });
          return;
        }
        throw profileError;
      }

      // Fetch potential matches (other users' profiles)
      const { data: potentialMatches, error: matchError } = await supabase
        .from('profiles')
        .select('*')
        .neq('user_id', user.id)
        .gt('profile_completion_score', 50) // Only match with users who have completed profiles
        .limit(10);

      if (matchError) throw matchError;

      // Calculate compatibility scores and create match objects
      const processedMatches = (potentialMatches || []).map((profile: UserProfile): Match => {
        const compatibilityScore = calculateCompatibilityScore(userProfile, profile);
        const mutualInterests = findMutualInterests(userProfile.interests || [], profile.interests || []);
        
        return {
          id: `${user.id}-${profile.user_id}`,
          profile,
          compatibility_score: compatibilityScore,
          mutual_interests: mutualInterests
        };
      });

      // Sort by compatibility score
      const sortedMatches = processedMatches.sort((a, b) => b.compatibility_score - a.compatibility_score);
      
      setMatches(sortedMatches);
      setCurrentMatch(sortedMatches[0] || null);
    } catch (error) {
      console.error('Error fetching matches:', error);
      toast({
        title: "Error",
        description: "Failed to load matches",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const calculateCompatibilityScore = (userProfile: UserProfile, otherProfile: UserProfile): number => {
    let score = 0;

    // Age compatibility (closer ages = higher score)
    const ageDiff = Math.abs((userProfile.age || 25) - (otherProfile.age || 25));
    if (ageDiff <= 2) score += 30;
    else if (ageDiff <= 5) score += 20;
    else if (ageDiff <= 10) score += 10;

    // Location compatibility (same location = higher score)
    if (userProfile.location && otherProfile.location) {
      if (userProfile.location.toLowerCase().includes(otherProfile.location.toLowerCase()) ||
          otherProfile.location.toLowerCase().includes(userProfile.location.toLowerCase())) {
        score += 25;
      }
    }

    // Education compatibility
    if (userProfile.education_level === otherProfile.education_level) {
      score += 15;
    }

    // Interests compatibility
    const mutualInterests = findMutualInterests(userProfile.interests || [], otherProfile.interests || []);
    score += mutualInterests.length * 5; // 5 points per mutual interest

    // Profile completion bonus
    if (otherProfile.profile_completion_score >= 80) {
      score += 10;
    }

    return Math.min(score, 100); // Cap at 100%
  };

  const findMutualInterests = (interests1: string[], interests2: string[]): string[] => {
    return interests1.filter(interest => 
      interests2.some(otherInterest => 
        interest.toLowerCase() === otherInterest.toLowerCase()
      )
    );
  };

  const handleSwipe = async (liked: boolean) => {
    if (!currentMatch || !user) return;

    setActionLoading(true);
    try {
      // Record the swipe decision
      const { error } = await supabase
        .from('user_swipes')
        .insert({
          swiper_id: user.id,
          swiped_id: currentMatch.profile.user_id,
          liked: liked,
          swiped_at: new Date().toISOString()
        });

      if (error && error.code !== '23505') { // Ignore duplicate key errors
        throw error;
      }

      // If liked, check for mutual match
      if (liked) {
        const { data: mutualSwipe, error: mutualError } = await supabase
          .from('user_swipes')
          .select('*')
          .eq('swiper_id', currentMatch.profile.user_id)
          .eq('swiped_id', user.id)
          .eq('liked', true)
          .maybeSingle();

        if (mutualError && mutualError.code !== 'PGRST116') {
          throw mutualError;
        }

        if (mutualSwipe) {
          // It's a match! Create a conversation
          const { error: conversationError } = await supabase
            .from('conversations')
            .insert({
              user1_id: user.id,
              user2_id: currentMatch.profile.user_id,
              status: 'active',
              created_at: new Date().toISOString()
            });

          if (conversationError && conversationError.code !== '23505') {
            throw conversationError;
          }

          toast({
            title: "🎉 It's a Match!",
            description: `You and ${currentMatch.profile.display_name} liked each other!`,
            duration: 5000
          });
        }
      }

      // Move to next match
      const currentIndex = matches.findIndex(match => match.id === currentMatch.id);
      const nextMatch = matches[currentIndex + 1] || null;
      setCurrentMatch(nextMatch);

      if (!nextMatch) {
        toast({
          title: "No More Matches",
          description: "Check back later for new potential matches!",
        });
      }
    } catch (error) {
      console.error('Error handling swipe:', error);
      toast({
        title: "Error",
        description: "Failed to process your decision",
        variant: "destructive"
      });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-8">
        <h2 className="text-2xl font-bold mb-4">Sign in to start matching</h2>
        <Button onClick={() => navigate('/signup')}>
          Get Started
        </Button>
      </div>
    );
  }

  if (!currentMatch) {
    return (
      <div className="text-center py-8">
        <Heart className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
        <h2 className="text-2xl font-bold mb-4">No more matches</h2>
        <p className="text-muted-foreground mb-6">
          Check back later for new potential connections!
        </p>
        <Button onClick={fetchMatches}>
          Refresh Matches
        </Button>
      </div>
    );
  }

  const { profile, compatibility_score, mutual_interests } = currentMatch;

  return (
    <div className="container mx-auto px-4 py-8 max-w-md">
      <div className="text-center mb-6">
        <h1 className="text-2xl font-bold mb-2">Discover Connections</h1>
        <p className="text-muted-foreground">
          {matches.length} potential matches found
        </p>
      </div>

      <Card className="relative overflow-hidden">
        {/* Photos */}
        <div className="relative aspect-[3/4] bg-gradient-to-b from-transparent to-black/20">
          {/* Show only non-human photos to matches */}
          <FilteredPhotoDisplay
            userId={profile.user_id}
            className="w-full h-full"
            showPlaceholder={true}
          />
          
          {/* Compatibility Score Badge */}
          <Badge className="absolute top-4 right-4 bg-primary text-primary-foreground">
            {compatibility_score}% Match
          </Badge>
        </div>

        <CardHeader className="pb-4">
          <div className="flex items-center gap-2">
            <CardTitle className="text-xl">
              {profile.display_name}, {profile.age}
            </CardTitle>
            {compatibility_score >= 80 && (
              <Star className="w-5 h-5 text-yellow-500 fill-yellow-500" />
            )}
          </div>
          
          {profile.location && (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <MapPin className="w-4 h-4" />
              {profile.location}
            </div>
          )}

          {profile.profession && (
            <div className="flex items-center gap-1 text-sm text-muted-foreground">
              <User className="w-4 h-4" />
              {profile.profession}
            </div>
          )}
        </CardHeader>

        <CardContent className="space-y-4">
          {profile.bio && (
            <p className="text-sm">{profile.bio}</p>
          )}

          {mutual_interests.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-2">Shared Interests</h4>
              <div className="flex flex-wrap gap-1">
                {mutual_interests.map((interest) => (
                  <Badge key={interest} variant="secondary" className="text-xs">
                    {interest}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {profile.interests && profile.interests.length > 0 && (
            <div>
              <h4 className="text-sm font-medium mb-2">Interests</h4>
              <div className="flex flex-wrap gap-1">
                {profile.interests.slice(0, 6).map((interest) => (
                  <Badge key={interest} variant="outline" className="text-xs">
                    {interest}
                  </Badge>
                ))}
                {profile.interests.length > 6 && (
                  <Badge variant="outline" className="text-xs">
                    +{profile.interests.length - 6} more
                  </Badge>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-4 pt-4">
            <Button
              variant="outline"
              size="lg"
              className="flex-1"
              onClick={() => handleSwipe(false)}
              disabled={actionLoading}
            >
              <X className="w-5 h-5 mr-2" />
              Pass
            </Button>
            
            <Button
              size="lg"
              className="flex-1"
              onClick={() => handleSwipe(true)}
              disabled={actionLoading}
            >
              <Heart className="w-5 h-5 mr-2" />
              Like
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}