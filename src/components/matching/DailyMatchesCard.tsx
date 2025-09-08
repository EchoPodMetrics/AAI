import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { useDailyMatches, type DailyMatch } from "@/hooks/useDailyMatches";
import { Heart, X, Star, MapPin, GraduationCap, Briefcase, Calendar } from "lucide-react";

interface DailyMatchesCardProps {
  match: DailyMatch;
  onAction?: (matchId: string, action: 'like' | 'pass' | 'super_like') => void;
}

export default function DailyMatchesCard({ match, onAction }: DailyMatchesCardProps) {
  const [currentAction, setCurrentAction] = useState<string | null>(null);
  const { likeMatch, passMatch, superLikeMatch } = useDailyMatches();

  const profile = match.profile || {};
  
  const handleAction = async (action: 'like' | 'pass' | 'super_like') => {
    setCurrentAction(action);
    
    try {
      switch (action) {
        case 'like':
          await likeMatch(match.id);
          break;
        case 'pass':
          await passMatch(match.id);
          break;
        case 'super_like':
          await superLikeMatch(match.id);
          break;
      }
      
      onAction?.(match.id, action);
    } catch (error) {
      console.error("Action error:", error);
    } finally {
      setCurrentAction(null);
    }
  };

  const getCompatibilityColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-orange-600";
  };

  const getCompatibilityLabel = (score: number) => {
    if (score >= 90) return "Excellent Match";
    if (score >= 80) return "Great Match";
    if (score >= 70) return "Good Match";
    if (score >= 60) return "Fair Match";
    return "Potential Match";
  };

  return (
    <Card className="w-full max-w-sm mx-auto overflow-hidden hover:shadow-lg transition-all duration-300">
      <div className="relative">
        {/* Profile Image */}
        <div className="aspect-[3/4] bg-gradient-to-br from-primary/20 to-secondary/20 relative overflow-hidden">
          <Avatar className="w-full h-full rounded-none">
            <AvatarImage 
              src={profile.avatar_url || `https://api.dicebear.com/7.x/avataaars/svg?seed=${match.matched_user_id}`}
              className="object-cover"
            />
            <AvatarFallback className="text-6xl rounded-none">
              👤
            </AvatarFallback>
          </Avatar>
          
          {/* Super Like indicator */}
          {match.status === 'super_liked' && (
            <div className="absolute top-4 left-4">
              <Badge className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white">
                <Star className="w-3 h-3 mr-1" />
                Super Like
              </Badge>
            </div>
          )}
          
          {/* Compatibility Score */}
          <div className="absolute top-4 right-4">
            <div className="bg-white/90 backdrop-blur-sm rounded-full p-2 text-center min-w-[60px]">
              <div className={`text-lg font-bold ${getCompatibilityColor(match.compatibility_score)}`}>
                {match.compatibility_score}%
              </div>
              <div className="text-xs text-muted-foreground -mt-1">
                Match
              </div>
            </div>
          </div>
        </div>
      </div>

      <CardContent className="p-4 space-y-4">
        {/* Profile Info */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xl font-semibold">
              {profile.display_name || profile.first_name || `User ${match.matched_user_id.slice(-4)}`}
            </h3>
            {profile.age && (
              <Badge variant="secondary">
                <Calendar className="w-3 h-3 mr-1" />
                {profile.age}
              </Badge>
            )}
          </div>
          
          <div className="space-y-1 text-sm text-muted-foreground">
            {profile.city && (
              <div className="flex items-center">
                <MapPin className="w-3 h-3 mr-1" />
                {profile.city}
              </div>
            )}
            
            {profile.occupation && (
              <div className="flex items-center">
                <Briefcase className="w-3 h-3 mr-1" />
                {profile.occupation}
              </div>
            )}
            
            {profile.education_level && (
              <div className="flex items-center">
                <GraduationCap className="w-3 h-3 mr-1" />
                {profile.education_level}
              </div>
            )}
          </div>
        </div>

        {/* Compatibility Analysis */}
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium">Compatibility</span>
            <span className={`text-sm font-medium ${getCompatibilityColor(match.compatibility_score)}`}>
              {getCompatibilityLabel(match.compatibility_score)}
            </span>
          </div>
          
          <Progress 
            value={match.compatibility_score} 
            className="h-2"
          />
          
          {match.match_factors && match.match_factors.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {match.match_factors.slice(0, 3).map((factor, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {factor}
                </Badge>
              ))}
            </div>
          )}
        </div>

        {/* Bio */}
        {profile.bio && (
          <div>
            <p className="text-sm text-muted-foreground line-clamp-2">
              {profile.bio}
            </p>
          </div>
        )}

        {/* Interests */}
        {profile.interests && Array.isArray(profile.interests) && profile.interests.length > 0 && (
          <div>
            <div className="flex flex-wrap gap-1">
              {profile.interests.slice(0, 4).map((interest: string, index: number) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {interest}
                </Badge>
              ))}
              {profile.interests.length > 4 && (
                <Badge variant="outline" className="text-xs">
                  +{profile.interests.length - 4} more
                </Badge>
              )}
            </div>
          </div>
        )}
      </CardContent>

      {/* Action Buttons */}
      {match.status === 'pending' && (
        <div className="p-4 pt-0">
          <div className="flex justify-center space-x-4">
            <Button
              variant="outline"
              size="lg"
              className="rounded-full w-12 h-12 p-0 border-2 hover:bg-red-50 hover:border-red-300"
              onClick={() => handleAction('pass')}
              disabled={currentAction === 'pass'}
            >
              <X className="w-5 h-5 text-red-500" />
            </Button>
            
            <Button
              variant="outline"
              size="lg"
              className="rounded-full w-12 h-12 p-0 border-2 hover:bg-yellow-50 hover:border-yellow-300"
              onClick={() => handleAction('super_like')}
              disabled={currentAction === 'super_like'}
            >
              <Star className="w-5 h-5 text-yellow-500" />
            </Button>
            
            <Button
              variant="outline"
              size="lg"
              className="rounded-full w-12 h-12 p-0 border-2 hover:bg-green-50 hover:border-green-300"
              onClick={() => handleAction('like')}
              disabled={currentAction === 'like'}
            >
              <Heart className="w-5 h-5 text-green-500" />
            </Button>
          </div>
          
          <div className="flex justify-center space-x-4 mt-2 text-xs text-muted-foreground">
            <span>Pass</span>
            <span>Super Like</span>
            <span>Like</span>
          </div>
        </div>
      )}
      
      {match.status !== 'pending' && (
        <div className="p-4 pt-0 text-center">
          <Badge 
            variant={match.status === 'liked' || match.status === 'super_liked' ? 'default' : 'secondary'}
            className="capitalize"
          >
            {match.status === 'super_liked' ? 'Super Liked' : match.status}
          </Badge>
        </div>
      )}
    </Card>
  );
}