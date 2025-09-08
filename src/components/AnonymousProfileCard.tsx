import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { VerificationStatusBadge } from "./VerificationStatusBadge";
import { Heart, MessageCircle, MapPin, Users, Book } from "lucide-react";

interface AnonymousProfileCardProps {
  profile: {
    user_id: string;
    cloaked_name?: string;
    display_name?: string;
    age?: number;
    location?: string;
    bio?: string;
    interests?: string[];
    mbti_type?: string;
    love_language?: string;
    education_level?: string;
    profession?: string;
    height?: number;
    body_type?: string;
    verification_score: number;
    can_reveal_verification: boolean;
    has_revealed_verification: boolean;
    is_committed_to_meet: boolean;
  };
  onLike?: () => void;
  onMessage?: () => void;
  onRevealVerification?: () => void;
  onCommitToMeet?: () => void;
}

export function AnonymousProfileCard({ 
  profile, 
  onLike, 
  onMessage, 
  onRevealVerification,
  onCommitToMeet 
}: AnonymousProfileCardProps) {
  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold">
              {profile.cloaked_name || profile.display_name || "Anonymous Match"}
            </h3>
            <p className="text-sm text-muted-foreground">
              {profile.age ? `${profile.age} years old` : 'Age not disclosed'}
              {profile.location && ` • ${profile.location}`}
            </p>
          </div>
          
          <VerificationStatusBadge
            score={profile.verification_score}
            canReveal={profile.can_reveal_verification}
            hasRevealed={profile.has_revealed_verification}
            onReveal={onRevealVerification}
          />
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {profile.bio && (
          <div>
            <p className="text-sm text-muted-foreground">{profile.bio}</p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-4 text-sm">
          {profile.profession && (
            <div className="flex items-center gap-2">
              <Book className="h-4 w-4 text-muted-foreground" />
              <span>{profile.profession}</span>
            </div>
          )}
          
          {profile.education_level && (
            <div className="flex items-center gap-2">
              <Users className="h-4 w-4 text-muted-foreground" />
              <span>{profile.education_level}</span>
            </div>
          )}
        </div>

        {profile.interests && profile.interests.length > 0 && (
          <div>
            <p className="text-sm font-medium mb-2">Interests</p>
            <div className="flex flex-wrap gap-1">
              {profile.interests.slice(0, 6).map((interest, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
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

        <div className="flex gap-2 pt-4">
          <Button onClick={onLike} size="sm" className="flex-1">
            <Heart className="h-4 w-4 mr-2" />
            Like
          </Button>
          
          <Button onClick={onMessage} variant="outline" size="sm" className="flex-1">
            <MessageCircle className="h-4 w-4 mr-2" />
            Message
          </Button>
        </div>

        {!profile.is_committed_to_meet && (
          <Button onClick={onCommitToMeet} variant="outline" className="w-full">
            Commit to Meet
          </Button>
        )}

        {profile.is_committed_to_meet && (
          <div className="text-center py-2">
            <Badge variant="default" className="bg-green-600">
              Both Committed to Meet
            </Badge>
            <p className="text-xs text-muted-foreground mt-1">
              Personal information will be exchanged after first meeting
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}