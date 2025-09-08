import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface ConciergePersonality {
  id: string;
  name: string;
  description: string;
  price: number;
  is_active: boolean;
  service_type?: string;
  avatar_url?: string;
  personality_type?: string;
  communication_style?: string;
  traits?: any;
  avatar_emoji?: string;
}

interface UserSelection {
  id: string;
  personality_id: string;
  is_active: boolean;
  selected_at: string;
  personality?: ConciergePersonality;
}

export function useConciergePersonality() {
  const [selectedPersonalities, setSelectedPersonalities] = useState<UserSelection[]>([]);
  const [activePersonality, setActivePersonality] = useState<ConciergePersonality | null>(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      fetchUserSelections();
    }
  }, [user]);

  const fetchUserSelections = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('user_concierge_selections')
        .select(`
          *,
          personality:concierge_personalities_public(*)
        `)
        .eq('user_id', user.id)
        .eq('is_active', true);

      if (error) throw error;
      
      const selections = (data || []).map((selection: any) => ({
        ...selection,
        personality: selection.personality || null
      }));
      setSelectedPersonalities(selections);
      
      // Set the first active personality as default
      if (selections.length > 0 && selections[0].personality) {
        setActivePersonality(selections[0].personality);
      }
    } catch (error) {
      console.error('Error fetching user selections:', error);
    } finally {
      setLoading(false);
    }
  };

  const switchPersonality = (personalityId: string) => {
    const selection = selectedPersonalities.find(s => s.personality_id === personalityId);
    if (selection?.personality) {
      setActivePersonality(selection.personality);
    }
  };

  const chargeForRequest = async (requestType: string, requestDetails: any = {}) => {
    if (!user || !activePersonality) return false;

    try {
      const { data, error } = await supabase.functions.invoke('concierge-create-charge', {
        body: {
          personality_id: activePersonality.id,
          request_type: requestType,
          request_details: requestDetails,
          amount: 1.00,
        }
      });

      if (error || data?.success === false) throw (error || new Error(data?.error || 'Charge failed'));
      return true;
    } catch (error) {
      console.error('Error charging for request:', error);
      return false;
    }
  };

  const hasSelectedPersonality = () => {
    return selectedPersonalities.length > 0;
  };

  return {
    selectedPersonalities,
    activePersonality,
    loading,
    switchPersonality,
    chargeForRequest,
    hasSelectedPersonality,
    refreshSelections: fetchUserSelections
  };
}