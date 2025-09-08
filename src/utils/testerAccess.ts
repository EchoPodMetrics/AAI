import { supabase } from '@/integrations/supabase/client';

export interface TesterStatus {
  user_id: string;
  tier: string;
  granted_at: string;
  expires_at?: string;
}

/**
 * Check if the current user has beta tester access
 * @returns Promise<TesterStatus | null> - Returns tester status if user has access, null otherwise
 */
export async function checkTesterAccess(): Promise<TesterStatus | null> {
  try {
    console.log('[TesterAccess] Checking tester access');
    
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      console.log('[TesterAccess] No authenticated user');
      return null;
    }

    const { data, error } = await supabase
      .from('my_tester_status')
      .select('*')
      .single();

    if (error) {
      // Not an error if no tester status found
      if (error.code === 'PGRST116') {
        console.log('[TesterAccess] No tester status found for user');
        return null;
      }
      console.error('[TesterAccess] Error checking tester status:', error);
      return null;
    }

    // Check if access has expired
    if (data.expires_at && new Date(data.expires_at) < new Date()) {
      console.log('[TesterAccess] Tester access has expired');
      return null;
    }

    console.log('[TesterAccess] Tester access confirmed:', data);
    return data;
  } catch (error) {
    console.error('[TesterAccess] Unexpected error:', error);
    return null;
  }
}

/**
 * Get the subscription status including tester access
 * This combines regular subscription check with tester access
 */
export async function getSubscriptionWithTesterAccess() {
  try {
    const { data: user } = await supabase.auth.getUser();
    if (!user.user) {
      return { subscribed: false, subscription_tier: null, hasTesterAccess: false };
    }

    // First check for tester access
    const testerStatus = await checkTesterAccess();
    if (testerStatus) {
      console.log('[TesterAccess] Using tester access instead of subscription');
      return {
        subscribed: true,
        subscription_tier: testerStatus.tier,
        hasTesterAccess: true,
        testerExpires: testerStatus.expires_at
      };
    }

    // Fall back to server-side subscription check with tester support
    const { data, error } = await supabase.functions.invoke('check-subscription-with-tester');
    
    if (error) {
      console.error('[TesterAccess] Error checking subscription:', error);
      return { subscribed: false, subscription_tier: null, hasTesterAccess: false };
    }

    return {
      ...data,
      hasTesterAccess: false
    };
  } catch (error) {
    console.error('[TesterAccess] Error in getSubscriptionWithTesterAccess:', error);
    return { subscribed: false, subscription_tier: null, hasTesterAccess: false };
  }
}