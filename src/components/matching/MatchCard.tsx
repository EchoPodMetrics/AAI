import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, MessageCircle, MapPin, Briefcase, GraduationCap, X } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface Match {
  id: string;
  name: string;
  age: number;
  location: string;
  profession?: string;
  education?: string;
  bio?: string;
  photos: string[];
  compatibility_score: number;
  distance?: number;
  shared_interests?: string[];
  verification_status?: string;
}

interface MatchCardProps {
  match: Match;
  onLike: (matchId: string) => void;
  onPass: (matchId: string) => void;
  onMessage: (matchId: string) => void;
}

export default function MatchCard({ match, onLike, onPass, onMessage }: MatchCardProps) {
  const primaryPhoto = match.photos?.[0] || '';
  const compatibilityColor = match.compatibility_score >= 80 ? 'bg-green-500' : 
                           match.compatibility_score >= 60 ? 'bg-yellow-500' : 'bg-gray-400';

  return (
    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 border-muted">
      {/* Photo Section */}
      <div className="relative">
        <div className="aspect-[3/4] bg-muted">
          {primaryPhoto ? (
            <img 
              src={primaryPhoto} 
              alt={`${match.name}'s photo`}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-secondary/20">
              <Avatar className="w-20 h-20">
                <AvatarFallback className="text-2xl">
                  {match.name.split(' ').map(n => n[0]).join('').slice(0, 2)}
                </AvatarFallback>
              </Avatar>
            </div>
          )}
        </div>

        {/* Compatibility Badge */}
        <div className="absolute top-3 right-3">
          <Badge className={`${compatibilityColor} text-white font-semibold`}>
            {match.compatibility_score}% match
          </Badge>
        </div>

        {/* Verification Badge */}
        {match.verification_status === 'verified' && (
          <div className="absolute top-3 left-3">
            <Badge variant="secondary" className="bg-blue-500 text-white">
              ✓ Verified
            </Badge>
          </div>
        )}
      </div>

      {/* Content Section */}
      <CardContent className="p-4 space-y-3">
        {/* Name and Age */}
        <div className="flex items-center justify-between">
          <h3 className="text-xl font-semibold">{match.name}, {match.age}</h3>
          {match.distance && (
            <div className="flex items-center text-sm text-muted-foreground">
              <MapPin className="w-4 h-4 mr-1" />
              {match.distance}km away
            </div>
          )}
        </div>

        {/* Location */}
        <div className="flex items-center text-sm text-muted-foreground">
          <MapPin className="w-4 h-4 mr-2" />
          {match.location}
        </div>

        {/* Profession */}
        {match.profession && (
          <div className="flex items-center text-sm text-muted-foreground">
            <Briefcase className="w-4 h-4 mr-2" />
            {match.profession}
          </div>
        )}

        {/* Education */}
        {match.education && (
          <div className="flex items-center text-sm text-muted-foreground">
            <GraduationCap className="w-4 h-4 mr-2" />
            {match.education}
          </div>
        )}

        {/* Bio */}
        {match.bio && (
          <p className="text-sm text-muted-foreground line-clamp-3">
            {match.bio}
          </p>
        )}

        {/* Shared Interests */}
        {match.shared_interests && match.shared_interests.length > 0 && (
          <div className="flex flex-wrap gap-1">
            {match.shared_interests.slice(0, 3).map((interest, index) => (
              <Badge key={index} variant="outline" className="text-xs">
                {interest}
              </Badge>
            ))}
            {match.shared_interests.length > 3 && (
              <Badge variant="outline" className="text-xs">
                +{match.shared_interests.length - 3} more
              </Badge>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => onPass(match.id)}
            className="flex-1 border-red-200 text-red-600 hover:bg-red-50"
          >
            <X className="w-4 h-4 mr-1" />
            Pass
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => onMessage(match.id)}
            className="flex-1"
          >
            <MessageCircle className="w-4 h-4 mr-1" />
            Message
          </Button>
          <Button
            size="sm"
            onClick={() => onLike(match.id)}
            className="flex-1 bg-gradient-to-r from-pink-500 to-red-500 hover:from-pink-600 hover:to-red-600"
          >
            <Heart className="w-4 h-4 mr-1" />
            Like
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}