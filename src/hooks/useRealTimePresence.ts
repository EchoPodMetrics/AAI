import { useState, useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export interface UserPresence {
  user_id: string;
  status: 'online' | 'away' | 'offline';
  last_seen: string;
  activity: string;
  location?: string;
}

export const useRealTimePresence = () => {
  const [isOnline, setIsOnline] = useState(false);
  const [userPresences, setUserPresences] = useState<Map<string, UserPresence>>(new Map());
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const channelRef = useRef<any>(null);
  const heartbeatRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize presence tracking
  useEffect(() => {
    if (!user) return;

    const initializePresence = async () => {
      try {
        // Create or join presence channel
        channelRef.current = supabase.channel('user_presence', {
          config: {
            presence: {
              key: user.id,
            },
          },
        });

        // Track presence state changes
        channelRef.current
          .on('presence', { event: 'sync' }, () => {
            const presenceState = channelRef.current.presenceState();
            updatePresenceMap(presenceState);
          })
          .on('presence', { event: 'join' }, ({ key, newPresences }: any) => {
            console.log('User joined:', key, newPresences);
            updatePresenceFromEvents(key, newPresences, 'join');
          })
          .on('presence', { event: 'leave' }, ({ key, leftPresences }: any) => {
            console.log('User left:', key, leftPresences);
            updatePresenceFromEvents(key, leftPresences, 'leave');
          });

        // Subscribe to the channel
        const status = await channelRef.current.subscribe(async (status: string) => {
          if (status === 'SUBSCRIBED') {
            // Send initial presence
            await updateMyPresence('online', 'Active');
            setIsOnline(true);
            setLoading(false);
          }
        });

        // Set up heartbeat to maintain presence
        heartbeatRef.current = setInterval(async () => {
          if (channelRef.current && isOnline) {
            await updateMyPresence('online', 'Active');
          }
        }, 30000); // Update every 30 seconds

      } catch (error) {
        console.error('Error initializing presence:', error);
        setLoading(false);
      }
    };

    initializePresence();

    // Handle tab visibility changes
    const handleVisibilityChange = async () => {
      if (document.hidden) {
        await updateMyPresence('away', 'Away');
      } else {
        await updateMyPresence('online', 'Active');
        setIsOnline(true);
      }
    };

    // Handle beforeunload to set offline
    const handleBeforeUnload = async () => {
      await updateMyPresence('offline', 'Offline');
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('beforeunload', handleBeforeUnload);
      
      if (heartbeatRef.current) {
        clearInterval(heartbeatRef.current);
      }
      
      if (channelRef.current) {
        channelRef.current.unsubscribe();
      }
    };
  }, [user, isOnline]);

  const updateMyPresence = async (status: 'online' | 'away' | 'offline', activity: string) => {
    if (!channelRef.current || !user) return;

    const presenceData = {
      user_id: user.id,
      status,
      activity,
      last_seen: new Date().toISOString(),
      timestamp: Date.now()
    };

    try {
      await channelRef.current.track(presenceData);
      
      // Also update database for persistence
      await supabase
        .from('user_presence')
        .upsert({
          user_id: user.id,
          status,
          activity,
          last_seen: presenceData.last_seen,
          updated_at: presenceData.last_seen
        }, { onConflict: 'user_id' });

    } catch (error) {
      console.error('Error updating presence:', error);
    }
  };

  const updatePresenceMap = (presenceState: any) => {
    const newPresenceMap = new Map<string, UserPresence>();
    
    Object.entries(presenceState).forEach(([userId, presences]: [string, any]) => {
      const latestPresence = Array.isArray(presences) ? presences[0] : presences;
      if (latestPresence) {
        newPresenceMap.set(userId, {
          user_id: userId,
          status: latestPresence.status || 'offline',
          last_seen: latestPresence.last_seen || new Date().toISOString(),
          activity: latestPresence.activity || 'Unknown'
        });
      }
    });
    
    setUserPresences(newPresenceMap);
  };

  const updatePresenceFromEvents = (userId: string, presences: any[], eventType: 'join' | 'leave') => {
    const latestPresence = presences[0];
    
    setUserPresences(prev => {
      const newMap = new Map(prev);
      
      if (eventType === 'leave') {
        // Mark as offline but keep in map
        const existingPresence = newMap.get(userId);
        if (existingPresence) {
          newMap.set(userId, {
            ...existingPresence,
            status: 'offline',
            last_seen: new Date().toISOString()
          });
        }
      } else if (latestPresence) {
        newMap.set(userId, {
          user_id: userId,
          status: latestPresence.status || 'online',
          last_seen: latestPresence.last_seen || new Date().toISOString(),
          activity: latestPresence.activity || 'Active'
        });
      }
      
      return newMap;
    });
  };

  const getUserPresence = (userId: string): UserPresence | null => {
    return userPresences.get(userId) || null;
  };

  const isUserOnline = (userId: string): boolean => {
    const presence = getUserPresence(userId);
    return presence?.status === 'online';
  };

  const getOnlineUsers = (): UserPresence[] => {
    return Array.from(userPresences.values()).filter(p => p.status === 'online');
  };

  const getRecentUsers = (minutes: number = 30): UserPresence[] => {
    const cutoff = new Date(Date.now() - minutes * 60 * 1000);
    return Array.from(userPresences.values()).filter(p => 
      new Date(p.last_seen) > cutoff
    );
  };

  const setActivity = async (activity: string) => {
    await updateMyPresence(isOnline ? 'online' : 'away', activity);
  };

  const setStatus = async (status: 'online' | 'away' | 'offline') => {
    setIsOnline(status === 'online');
    await updateMyPresence(status, status === 'online' ? 'Active' : status === 'away' ? 'Away' : 'Offline');
  };

  const getPresenceIndicatorColor = (userId: string): string => {
    const presence = getUserPresence(userId);
    if (!presence) return 'bg-gray-400';
    
    switch (presence.status) {
      case 'online':
        return 'bg-green-500';
      case 'away':
        return 'bg-yellow-500';
      case 'offline':
      default:
        return 'bg-gray-400';
    }
  };

  const getLastSeenText = (userId: string): string => {
    const presence = getUserPresence(userId);
    if (!presence) return 'Unknown';
    
    if (presence.status === 'online') return 'Online now';
    
    const lastSeen = new Date(presence.last_seen);
    const now = new Date();
    const diffMs = now.getTime() - lastSeen.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);
    
    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return 'More than a week ago';
  };

  return {
    isOnline,
    loading,
    userPresences,
    getUserPresence,
    isUserOnline,
    getOnlineUsers,
    getRecentUsers,
    setActivity,
    setStatus,
    getPresenceIndicatorColor,
    getLastSeenText,
  };
};
