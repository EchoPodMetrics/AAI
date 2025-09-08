import React, { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Heart, MessageCircle, Check, Eye } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface PrivacyFirstProfileCardProps {
  profile: {
    user_id: string;
    cloaked_name?: string;
    age?: number;
    region?: string;
    bio?: string;
    interests?: string[];
    photos?: string[];
    avatar_url?: string;
  };
  matchId?: string;
  matchStatus?: 'matched' | 'met_in_person' | 'revealed';
  userConfirmed?: boolean;
  otherConfirmed?: boolean;
  onLike?: () => void;
  onMessage?: () => void;
}

export function PrivacyFirstProfileCard({ 
  profile, 
  matchId, 
  matchStatus = 'matched',
  userConfirmed = false,
  otherConfirmed = false,
  onLike, 
  onMessage 
}: PrivacyFirstProfileCardProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const [isRevealing, setIsRevealing] = useState(false);
  const [revealedPhotoUrl, setRevealedPhotoUrl] = useState<string | null>(null);
  const [localUserConfirmed, setLocalUserConfirmed] = useState(userConfirmed);
  const { toast } = useToast();

  const canReveal = matchStatus === 'met_in_person' || matchStatus === 'revealed';
  const bothConfirmed = localUserConfirmed && otherConfirmed;

  // Generate initials for avatar
  const getInitials = (name?: string) => {
    if (!name) return '?';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  const handleConfirmMet = async () => {
    if (!matchId) {
      toast({
        title: "Error",
        description: "No match ID available",
        variant: "destructive"
      });
      return;
    }

    setIsConfirming(true);
    try {
      const { data, error } = await supabase.functions.invoke('confirm-met-in-person', {
        body: { match_id: matchId }
      });

      if (error) throw error;

      setLocalUserConfirmed(true);
      toast({
        title: "Confirmed! ✅",
        description: data.message || "Confirmation saved",
        variant: "default"
      });
    } catch (error) {
      console.error('Error confirming meeting:', error);
      toast({
        title: "Error",
        description: "Failed to confirm meeting. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsConfirming(false);
    }
  };

  const handleRevealPhoto = async () => {
    if (!profile.user_id) return;

    setIsRevealing(true);
    try {
      const { data, error } = await supabase.functions.invoke('get-profile-photo-signed-url', {
        body: { target_user_id: profile.user_id }
      });

      if (error) throw error;

      if (data?.url) {
        setRevealedPhotoUrl(data.url);
        toast({
          title: "Photo Revealed! 📸",
          description: `Photo will be available for ${Math.floor((data.expires_in_seconds || 600) / 60)} minutes`,
          variant: "default"
        });
      }
    } catch (error) {
      console.error('Error revealing photo:', error);
      toast({
        title: "Error",
        description: "Failed to reveal photo. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsRevealing(false);
    }
  };

  // Clear revealed photo when it should expire
  useEffect(() => {
    if (revealedPhotoUrl) {
      // Clear after 10 minutes
      const timer = setTimeout(() => {
        setRevealedPhotoUrl(null);
      }, 10 * 60 * 1000);
      
      return () => clearTimeout(timer);
    }
  }, [revealedPhotoUrl]);

  return (
    <Card data-testid="profile-card" className="w-full max-w-sm mx-auto">
      <CardContent className="p-6">
        {/* Avatar Section - Privacy First */}
        <div className="flex flex-col items-center mb-4">
          {revealedPhotoUrl ? (
            <img
              data-testid="real-face-photo"
              src={revealedPhotoUrl}
              alt="Profile (revealed)"
              className="w-24 h-24 rounded-full object-cover border-2 border-primary"
              referrerPolicy="no-referrer"
              onError={() => setRevealedPhotoUrl(null)}
            />
          ) : (
            <Avatar data-testid="avatar-silhouette" className="w-24 h-24">
              <AvatarFallback className="text-2xl font-bold bg-gradient-to-br from-primary/20 to-secondary/20">
                {getInitials(profile.cloaked_name)}
              </AvatarFallback>
            </Avatar>
          )}
          
          {/* Photo Reveal Button */}
          {matchId && canReveal && (
            <Button
              data-testid="btn-reveal-photo"
              variant="outline"
              size="sm"
              className="mt-2"
              onClick={handleRevealPhoto}
              disabled={isRevealing || !bothConfirmed}
            >
              <Eye className="w-4 h-4 mr-1" />
              {isRevealing ? 'Revealing...' : 'Reveal Photo'}
            </Button>
          )}
        </div>

        {/* Profile Info */}
        <div className="text-center mb-4">
          <h3 className="text-lg font-semibold">
            {profile.cloaked_name || 'Anonymous'}
          </h3>
          {profile.age && (
            <p className="text-muted-foreground">{profile.age} years old</p>
          )}
          {profile.region && (
            <p className="text-sm text-muted-foreground">{profile.region}</p>
          )}
        </div>

        {/* Bio */}
        {profile.bio && (
          <p className="text-sm text-muted-foreground mb-4 text-center">
            {profile.bio}
          </p>
        )}

        {/* Interests */}
        {profile.interests && profile.interests.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-4 justify-center">
            {profile.interests.slice(0, 3).map((interest, index) => (
              <Badge key={index} variant="secondary" className="text-xs">
                {interest}
              </Badge>
            ))}
          </div>
        )}

        {/* Match Actions */}
        <div className="space-y-2">
          {/* Confirm Met Button */}
          {matchId && !localUserConfirmed && (
            <Button
              data-testid="btn-i-met-them"
              variant="default"
              size="sm"
              className="w-full"
              onClick={handleConfirmMet}
              disabled={isConfirming}
            >
              <Check className="w-4 h-4 mr-1" />
              {isConfirming ? 'Confirming...' : 'I met them in person'}
            </Button>
          )}

          {/* Confirmation Status */}
          {matchId && (
            <div className="text-xs text-center text-muted-foreground">
              {localUserConfirmed && otherConfirmed && (
                <span className="text-green-600">✅ Both confirmed - photos available!</span>
              )}
              {localUserConfirmed && !otherConfirmed && (
                <span className="text-amber-600">⏳ Waiting for their confirmation</span>
              )}
              {!localUserConfirmed && (
                <span>📱 Confirm after meeting to unlock photos</span>
              )}
            </div>
          )}

          {/* Standard Actions */}
          {!matchId && (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="flex-1" onClick={onLike}>
                <Heart className="w-4 h-4 mr-1" />
                Like
              </Button>
              <Button variant="outline" size="sm" className="flex-1" onClick={onMessage}>
                <MessageCircle className="w-4 h-4 mr-1" />
                Message
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}