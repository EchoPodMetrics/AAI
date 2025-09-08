import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface Match {
  id: string;
  user_a: string;
  user_b: string;
  status: 'matched' | 'met_in_person' | 'revealed';
  a_confirm_met: boolean;
  b_confirm_met: boolean;
  created_at: string;
}

export const usePhotoReveal = () => {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const confirmMeeting = async (matchId: string) => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('confirm-met-in-person', {
        body: { match_id: matchId }
      });

      if (error) throw error;

      toast({
        title: "Meeting Confirmed! ✅",
        description: data.message || "Confirmation saved successfully",
        variant: "default"
      });

      return { success: true, data };
    } catch (error: any) {
      console.error('Error confirming meeting:', error);
      toast({
        title: "Confirmation Failed",
        description: error.message || "Failed to confirm meeting. Please try again.",
        variant: "destructive"
      });
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  const revealPhoto = async (targetUserId: string) => {
    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('get-profile-photo-signed-url', {
        body: { target_user_id: targetUserId }
      });

      if (error) throw error;

      if (data?.url) {
        toast({
          title: "Photo Revealed! 📸",
          description: `Photo available for ${Math.floor((data.expires_in_seconds || 600) / 60)} minutes`,
          variant: "default"
        });
      }

      return { success: true, data };
    } catch (error: any) {
      console.error('Error revealing photo:', error);
      toast({
        title: "Photo Reveal Failed",
        description: error.message || "Failed to reveal photo. Please try again.",
        variant: "destructive"
      });
      return { success: false, error };
    } finally {
      setIsLoading(false);
    }
  };

  const getUserMatches = async () => {
    try {
      const { data: matches, error } = await supabase
        .from('user_matches')
        .select('*')
        .or(`user_a.eq.${(await supabase.auth.getUser()).data.user?.id},user_b.eq.${(await supabase.auth.getUser()).data.user?.id}`)
        .order('created_at', { ascending: false });

      if (error) throw error;

      return { success: true, data: matches };
    } catch (error: any) {
      console.error('Error fetching matches:', error);
      return { success: false, error };
    }
  };

  return {
    confirmMeeting,
    revealPhoto,
    getUserMatches,
    isLoading
  };
};