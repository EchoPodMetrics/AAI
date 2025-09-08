import { useState, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface SwipeItem {
  id: string;
  category: string;
  item_name: string;
  image_url: string;
  display_name: string;
  description?: string;
}

interface SwipeSession {
  id: string;
  swipes_used: number;
  swipes_purchased: number;
  expires_at: string;
}

export const useLoveHateSwipe = () => {
  const { user } = useAuth();
  const [currentItems, setCurrentItems] = useState<SwipeItem[]>([]);
  const [swipesRemaining, setSwipesRemaining] = useState(0);
  const [loading, setLoading] = useState(true);
  const [subscriptionTier, setSubscriptionTier] = useState<string>('free');
  const [currentSession, setCurrentSession] = useState<SwipeSession | null>(null);

  const checkSubscriptionTier = useCallback(async () => {
    if (!user) return 'free';
    
    try {
      const { data: subscriber } = await supabase
        .from('subscribers')
        .select('subscribed, subscription_tier')
        .eq('user_id', user.id)
        .single();
      
      if (subscriber?.subscribed) {
        return subscriber.subscription_tier || 'basic';
      }
      
      return 'free';
    } catch (error) {
      console.error('Error checking subscription:', error);
      return 'free';
    }
  }, [user]);

  const getCurrentSession = useCallback(async () => {
    if (!user) return null;
    
    try {
      const { data: session } = await supabase
        .from('swipe_sessions')
        .select('*')
        .eq('user_id', user.id)
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false })
        .limit(1)
        .single();
      
      return session;
    } catch (error) {
      return null;
    }
  }, [user]);

  const generateSwipeItems = useCallback(async () => {
    if (!user) return [];
    
    // Get user's existing preferences to avoid duplicates
    const { data: existingPrefs } = await supabase
      .from('swipe_preferences')
      .select('category, item_name')
      .eq('user_id', user.id);
    
    const existingItems = existingPrefs?.map(p => `${p.category}_${p.item_name}`) || [];
    
    try {
      // Call edge function to generate AI-driven items based on user data gaps
      const { data: aiItems, error } = await supabase.functions.invoke('generate-swipe-items', {
        body: { 
          user_id: user.id,
          exclude_items: existingItems,
          batch_size: 20
        }
      });
      
      if (error) throw error;
      return aiItems?.items || [];
      
    } catch (error) {
      console.error('Error generating swipe items:', error);
      
      // Fallback to static items if AI generation fails
      return getStaticSwipeItems().filter(item => 
        !existingItems.includes(`${item.category}_${item.item_name}`)
      ).slice(0, 20);
    }
  }, [user]);

  const getStaticSwipeItems = (): SwipeItem[] => {
    return [
      // Substances
      { id: '1', category: 'substances', item_name: 'smoking', display_name: 'Smoking Cigarettes', image_url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop', description: 'Regular cigarette smoking' },
      { id: '2', category: 'substances', item_name: 'vaping', display_name: 'Vaping', image_url: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400&h=400&fit=crop', description: 'E-cigarettes and vaping devices' },
      { id: '3', category: 'substances', item_name: 'wine', display_name: 'Wine Drinking', image_url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop', description: 'Enjoying wine regularly' },
      { id: '4', category: 'substances', item_name: 'beer', display_name: 'Beer Drinking', image_url: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?w=400&h=400&fit=crop', description: 'Regular beer consumption' },
      { id: '5', category: 'substances', item_name: 'cannabis', display_name: 'Cannabis Use', image_url: 'https://images.unsplash.com/photo-1566040595550-2c9c14d40974?w=400&h=400&fit=crop', description: 'Recreational cannabis use' },
      
      // Food
      { id: '6', category: 'food', item_name: 'steak', display_name: 'Red Meat', image_url: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?w=400&h=400&fit=crop', description: 'Enjoying steaks and red meat' },
      { id: '7', category: 'food', item_name: 'vegan', display_name: 'Vegan Diet', image_url: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=400&h=400&fit=crop', description: 'Plant-based eating only' },
      { id: '8', category: 'food', item_name: 'spicy', display_name: 'Spicy Food', image_url: 'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=400&fit=crop', description: 'Hot and spicy cuisine' },
      { id: '9', category: 'food', item_name: 'sushi', display_name: 'Raw Fish/Sushi', image_url: 'https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?w=400&h=400&fit=crop', description: 'Japanese sushi and sashimi' },
      { id: '10', category: 'food', item_name: 'cheese', display_name: 'Strong Cheese', image_url: 'https://images.unsplash.com/photo-1486297678162-eb2a19b0a32d?w=400&h=400&fit=crop', description: 'Aged and strong cheeses' },
      
      // Activities
      { id: '11', category: 'activities', item_name: 'clubbing', display_name: 'Clubbing/Nightlife', image_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop', description: 'Late night club scene' },
      { id: '12', category: 'activities', item_name: 'hiking', display_name: 'Hiking', image_url: 'https://images.unsplash.com/photo-1551698618-1dfe5d97d256?w=400&h=400&fit=crop', description: 'Outdoor hiking adventures' },
      { id: '13', category: 'activities', item_name: 'gaming', display_name: 'Video Gaming', image_url: 'https://images.unsplash.com/photo-1493711662062-fa541adb3fc8?w=400&h=400&fit=crop', description: 'Playing video games regularly' },
      { id: '14', category: 'activities', item_name: 'gym', display_name: 'Gym Workouts', image_url: 'https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=400&fit=crop', description: 'Regular gym exercise' },
      
      // Lifestyle
      { id: '15', category: 'lifestyle', item_name: 'tattoos', display_name: 'Tattoos', image_url: 'https://images.unsplash.com/photo-1598300042247-d088f8ab3a91?w=400&h=400&fit=crop', description: 'Body art and tattoos' },
      { id: '16', category: 'lifestyle', item_name: 'early_riser', display_name: 'Early Rising', image_url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=400&fit=crop', description: 'Waking up very early' },
      { id: '17', category: 'lifestyle', item_name: 'night_owl', display_name: 'Night Owl', image_url: 'https://images.unsplash.com/photo-1494253109108-2e30c049369b?w=400&h=400&fit=crop', description: 'Staying up very late' },
      { id: '18', category: 'lifestyle', item_name: 'minimalism', display_name: 'Minimalist Living', image_url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=400&h=400&fit=crop', description: 'Minimal possessions lifestyle' },
      
      // Entertainment
      { id: '19', category: 'entertainment', item_name: 'horror', display_name: 'Horror Movies', image_url: 'https://images.unsplash.com/photo-1489599904221-c5db5656868c?w=400&h=400&fit=crop', description: 'Scary and horror films' },
      { id: '20', category: 'entertainment', item_name: 'reality_tv', display_name: 'Reality TV', image_url: 'https://images.unsplash.com/photo-1522869635100-9f4c5e86aa37?w=400&h=400&fit=crop', description: 'Reality television shows' },
    ];
  };

  const initializeSwipeSession = useCallback(async () => {
    if (!user) return;
    
    setLoading(true);
    
    try {
      // Check subscription tier
      const tier = await checkSubscriptionTier();
      setSubscriptionTier(tier);
      
      // Get current session
      const session = await getCurrentSession();
      setCurrentSession(session);
      
      // Calculate remaining swipes
      if (tier === 'premium' || tier === 'enterprise') {
        setSwipesRemaining(999999); // Unlimited
      } else if (session) {
        const remaining = session.swipes_purchased - session.swipes_used;
        setSwipesRemaining(Math.max(0, remaining));
      } else {
        setSwipesRemaining(0);
      }
      
      // Load items if user has swipes
      if (tier === 'premium' || tier === 'enterprise' || (session && session.swipes_purchased > session.swipes_used)) {
        const items = await generateSwipeItems();
        setCurrentItems(items);
      }
      
    } catch (error) {
      console.error('Error initializing swipe session:', error);
      toast.error('Failed to load swipe session');
    } finally {
      setLoading(false);
    }
  }, [user, checkSubscriptionTier, getCurrentSession, generateSwipeItems]);

  const recordSwipe = useCallback(async (itemId: string, preference: string) => {
    if (!user) return;
    
    const currentItem = currentItems.find(item => item.id === itemId);
    if (!currentItem) return;
    
    try {
      // Record the preference
      await supabase
        .from('swipe_preferences')
        .upsert({
          user_id: user.id,
          category: currentItem.category,
          item_name: currentItem.item_name,
          preference_type: preference,
          image_url: currentItem.image_url
        });
      
      // Update session swipe count (unless unlimited)
      if (subscriptionTier !== 'premium' && subscriptionTier !== 'enterprise' && currentSession?.id) {
        await supabase
          .from('swipe_sessions')
          .update({ 
            swipes_used: currentSession.swipes_used + 1 
          })
          .eq('id', currentSession.id);
        
        setSwipesRemaining(prev => Math.max(0, prev - 1));
        setCurrentSession(prev => prev ? { ...prev, swipes_used: prev.swipes_used + 1 } : null);
      }
      
    } catch (error) {
      console.error('Error recording swipe:', error);
      throw error;
    }
  }, [user, currentItems, currentSession, subscriptionTier]);

  const purchaseSwipes = useCallback(async (count: number) => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase.functions.invoke('purchase-swipe-session', {
        body: { 
          swipe_count: count,
          user_id: user.id 
        }
      });
      
      if (error) throw error;
      
      // Refresh session
      await initializeSwipeSession();
      
      toast.success(`Successfully purchased ${count} swipes!`);
      
    } catch (error) {
      console.error('Error purchasing swipes:', error);
      toast.error('Failed to purchase swipes');
    }
  }, [user, initializeSwipeSession]);

  const loadNextBatch = useCallback(async () => {
    if (!user) return;
    
    try {
      const items = await generateSwipeItems();
      setCurrentItems(items);
    } catch (error) {
      console.error('Error loading next batch:', error);
      toast.error('Failed to load more items');
    }
  }, [user, generateSwipeItems]);

  return {
    currentItems,
    swipesRemaining,
    loading,
    subscriptionTier,
    currentSession,
    initializeSwipeSession,
    recordSwipe,
    purchaseSwipes,
    loadNextBatch,
  };
};