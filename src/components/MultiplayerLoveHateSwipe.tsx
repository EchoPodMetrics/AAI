import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Heart, X, Minus, Meh, Users, Sparkles } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface SwipeItem {
  id: string;
  category: string;
  item_name: string;
  image_url: string;
  display_name: string;
  description?: string;
}

interface MultiplayerSession {
  id: string;
  match_id: string;
  participant_1_id: string;
  participant_2_id: string;
  current_item_index: number;
  items: SwipeItem[];
  participant_1_swipes: Record<string, string>;
  participant_2_swipes: Record<string, string>;
  is_active: boolean;
}

interface MultiplayerLoveHateSwipeProps {
  matchId: string;
  onClose: () => void;
}

export default function MultiplayerLoveHateSwipe({ matchId, onClose }: MultiplayerLoveHateSwipeProps) {
  const { user } = useAuth();
  const [session, setSession] = useState<MultiplayerSession | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mySwipes, setMySwipes] = useState<Record<string, string>>({});
  const [partnerSwipes, setPartnerSwipes] = useState<Record<string, string>>({});
  const [waitingForPartner, setWaitingForPartner] = useState(false);

  const swipeOptions = [
    { value: 'love', label: 'Love', icon: Heart, color: 'text-pink-500', bgColor: 'bg-pink-50' },
    { value: 'hate', label: 'Hate', icon: X, color: 'text-red-500', bgColor: 'bg-red-50' },
    { value: 'indifferent', label: 'Meh', icon: Meh, color: 'text-gray-500', bgColor: 'bg-gray-50' },
    { value: 'not_for_me', label: 'Not for me', icon: Minus, color: 'text-orange-500', bgColor: 'bg-orange-50' },
  ];

  useEffect(() => {
    if (!user) return;
    initializeSession();
    subscribeToSessionUpdates();
  }, [user, matchId]);

  const initializeSession = async () => {
    try {
      // Check for existing session
      const { data: existingSession } = await supabase
        .from('multiplayer_swipe_sessions')
        .select('*')
        .eq('match_id', matchId)
        .eq('is_active', true)
        .single();

      if (existingSession) {
        setSession(existingSession);
        setCurrentIndex(existingSession.current_item_index);
        setMySwipes(user?.id === existingSession.participant_1_id ? 
          existingSession.participant_1_swipes : existingSession.participant_2_swipes);
        setPartnerSwipes(user?.id === existingSession.participant_1_id ? 
          existingSession.participant_2_swipes : existingSession.participant_1_swipes);
      } else {
        // Create new session
        await createNewSession();
      }
    } catch (error) {
      console.error('Error initializing session:', error);
      toast.error('Failed to start multiplayer session');
    } finally {
      setLoading(false);
    }
  };

  const createNewSession = async () => {
    try {
      // Generate swipe items
      const { data: items, error } = await supabase.functions.invoke('generate-swipe-items', {
        body: { count: 10, categories: ['lifestyle', 'food', 'activities', 'travel'] }
      });

      if (error) throw error;

      const sessionData = {
        match_id: matchId,
        current_item_index: 0,
        items: items || [],
        participant_1_swipes: {},
        participant_2_swipes: {},
        is_active: true
      };

      const { data: newSession, error: sessionError } = await supabase
        .from('multiplayer_swipe_sessions')
        .insert(sessionData)
        .select()
        .single();

      if (sessionError) throw sessionError;
      setSession(newSession);
    } catch (error) {
      console.error('Error creating session:', error);
      toast.error('Failed to create multiplayer session');
    }
  };

  const subscribeToSessionUpdates = () => {
    if (!user) return;

    const channel = supabase
      .channel(`multiplayer-swipe-${matchId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'multiplayer_swipe_sessions',
          filter: `match_id=eq.${matchId}`
        },
        (payload) => {
          const updatedSession = payload.new as MultiplayerSession;
          setSession(updatedSession);
          setCurrentIndex(updatedSession.current_item_index);
          
          const isParticipant1 = user.id === updatedSession.participant_1_id;
          setMySwipes(isParticipant1 ? 
            updatedSession.participant_1_swipes : updatedSession.participant_2_swipes);
          setPartnerSwipes(isParticipant1 ? 
            updatedSession.participant_2_swipes : updatedSession.participant_1_swipes);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const handleSwipe = async (itemId: string, preference: string) => {
    if (!session || !user) return;

    const newMySwipes = { ...mySwipes, [itemId]: preference };
    setMySwipes(newMySwipes);

    // Update session in database
    const isParticipant1 = user.id === session.participant_1_id;
    const updateData = {
      [isParticipant1 ? 'participant_1_swipes' : 'participant_2_swipes']: newMySwipes
    };

    try {
      const { error } = await supabase
        .from('multiplayer_swipe_sessions')
        .update(updateData)
        .eq('id', session.id);

      if (error) throw error;

      // Check if both participants have swiped on this item
      const partnerHasSwipedOnItem = partnerSwipes[itemId];
      if (partnerHasSwipedOnItem) {
        // Both swiped, move to next item after a brief delay
        setTimeout(() => {
          handleNextItem();
        }, 1500);
      } else {
        setWaitingForPartner(true);
      }

      toast.success(`You selected: ${preference}`);
    } catch (error) {
      console.error('Error recording swipe:', error);
      toast.error('Failed to record swipe');
    }
  };

  const handleNextItem = async () => {
    if (!session) return;

    const nextIndex = currentIndex + 1;
    if (nextIndex >= session.items.length) {
      // Session complete
      await completeSession();
      return;
    }

    try {
      const { error } = await supabase
        .from('multiplayer_swipe_sessions')
        .update({ current_item_index: nextIndex })
        .eq('id', session.id);

      if (error) throw error;
      setWaitingForPartner(false);
    } catch (error) {
      console.error('Error moving to next item:', error);
    }
  };

  const completeSession = async () => {
    if (!session) return;

    try {
      await supabase
        .from('multiplayer_swipe_sessions')
        .update({ is_active: false })
        .eq('id', session.id);

      // Calculate compatibility based on matching swipes
      const compatibilityResults = calculateCompatibility();
      toast.success(`Session complete! Compatibility: ${compatibilityResults.percentage}%`);
      
      // Close after showing results
      setTimeout(() => {
        onClose();
      }, 3000);
    } catch (error) {
      console.error('Error completing session:', error);
    }
  };

  const calculateCompatibility = () => {
    if (!session) return { percentage: 0, matches: 0, total: 0 };

    const items = session.items;
    let matches = 0;
    let total = 0;

    items.forEach(item => {
      const mySwipe = mySwipes[item.id];
      const partnerSwipe = partnerSwipes[item.id];
      
      if (mySwipe && partnerSwipe) {
        total++;
        if (mySwipe === partnerSwipe) {
          matches++;
        }
      }
    });

    const percentage = total > 0 ? Math.round((matches / total) * 100) : 0;
    return { percentage, matches, total };
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center space-y-4">
          <Sparkles className="w-8 h-8 mx-auto animate-pulse text-primary" />
          <p className="text-muted-foreground">Setting up multiplayer session...</p>
        </div>
      </div>
    );
  }

  if (!session || currentIndex >= session.items.length) {
    const results = calculateCompatibility();
    return (
      <div className="text-center space-y-6 p-8">
        <div className="space-y-2">
          <Sparkles className="w-12 h-12 mx-auto text-primary" />
          <h3 className="text-xl font-semibold">Session Complete!</h3>
        </div>
        
        <div className="space-y-4">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary">{results.percentage}%</div>
            <p className="text-muted-foreground">Preference Compatibility</p>
          </div>
          
          <div className="text-sm text-muted-foreground">
            <p>Matched on {results.matches} out of {results.total} items</p>
          </div>
          
          <Button onClick={onClose} className="w-full">
            Back to Match
          </Button>
        </div>
      </div>
    );
  }

  const currentItem = session.items[currentIndex];
  const currentItemMySwipe = mySwipes[currentItem?.id];
  const currentItemPartnerSwipe = partnerSwipes[currentItem?.id];
  const progress = ((currentIndex + 1) / session.items.length) * 100;

  if (!currentItem) return null;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2">
          <Users className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold">Playing Together</h3>
        </div>
        <Progress value={progress} className="w-full" />
        <p className="text-sm text-muted-foreground">
          Item {currentIndex + 1} of {session.items.length}
        </p>
      </div>

      {/* Current Item */}
      <Card className="overflow-hidden">
        <div className="aspect-video relative">
          <img 
            src={currentItem.image_url} 
            alt={currentItem.display_name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 text-white">
            <h4 className="text-lg font-semibold">{currentItem.display_name}</h4>
            <Badge variant="secondary" className="mt-1">
              {currentItem.category}
            </Badge>
          </div>
        </div>
      </Card>

      {/* Swipe Actions */}
      {!currentItemMySwipe ? (
        <div className="space-y-3">
          <p className="text-center text-sm text-muted-foreground">
            How do you feel about this?
          </p>
          <div className="grid grid-cols-2 gap-3">
            {swipeOptions.map((option) => {
              const Icon = option.icon;
              return (
                <Button
                  key={option.value}
                  variant="outline"
                  onClick={() => handleSwipe(currentItem.id, option.value)}
                  className={`h-16 flex-col space-y-1 ${option.bgColor} border-2`}
                >
                  <Icon className={`w-5 h-5 ${option.color}`} />
                  <span className="text-xs">{option.label}</span>
                </Button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="space-y-4 text-center">
          <div className="space-y-2">
            <p className="text-sm text-muted-foreground">You selected:</p>
            <Badge variant="outline" className="text-sm">
              {swipeOptions.find(opt => opt.value === currentItemMySwipe)?.label}
            </Badge>
          </div>

          {currentItemPartnerSwipe ? (
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">Your match selected:</p>
              <Badge variant="outline" className="text-sm">
                {swipeOptions.find(opt => opt.value === currentItemPartnerSwipe)?.label}
              </Badge>
              
              {currentItemMySwipe === currentItemPartnerSwipe ? (
                <div className="flex items-center justify-center gap-2 text-green-600">
                  <Heart className="w-4 h-4" />
                  <span className="text-sm font-medium">Match!</span>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">Different preferences</p>
              )}
            </div>
          ) : waitingForPartner ? (
            <div className="flex items-center justify-center gap-2 text-muted-foreground">
              <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              <span className="text-sm">Waiting for your match...</span>
            </div>
          ) : null}
        </div>
      )}

      <Button variant="outline" onClick={onClose} className="w-full">
        Exit Session
      </Button>
    </div>
  );
}