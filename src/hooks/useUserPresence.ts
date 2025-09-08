import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';

interface UseUserPresenceReturn {
  isOnline: (userId: string) => boolean;
  lastSeen: (userId: string) => string | null;
  onlineUsers: Set<string>;
  startTracking: () => void;
  stopTracking: () => void;
}

export function useUserPresence(): UseUserPresenceReturn {
  const { user } = useAuth();
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());
  const [lastSeenMap, setLastSeenMap] = useState<Map<string, string>>(new Map());
  const [presenceChannel, setPresenceChannel] = useState<any>(null);

  useEffect(() => {
    if (user) {
      startTracking();
    }

    return () => {
      stopTracking();
    };
  }, [user]);

  const startTracking = () => {
    if (!user || presenceChannel) return;

    const channel = supabase
      .channel('global-user-presence')
      .on('presence', { event: 'sync' }, () => {
        const presenceState = channel.presenceState();
        const online = new Set<string>(Object.keys(presenceState));
        const lastSeenData = new Map<string, string>();
        
        Object.entries(presenceState).forEach(([userId, presences]) => {
          const latestPresence = presences[0] as any;
          if (latestPresence?.online_at) {
            lastSeenData.set(userId, latestPresence.online_at);
          }
        });
        
        setOnlineUsers(online);
        setLastSeenMap(lastSeenData);
      })
      .on('presence', { event: 'join' }, ({ key, newPresences }) => {
        setOnlineUsers(prev => new Set([...prev, key]));
        
        const latestPresence = newPresences[0] as any;
        if (latestPresence?.online_at) {
          setLastSeenMap(prev => new Map(prev.set(key, latestPresence.online_at)));
        }
      })
      .on('presence', { event: 'leave' }, ({ key, leftPresences }) => {
        setOnlineUsers(prev => {
          const newSet = new Set(prev);
          newSet.delete(key);
          return newSet;
        });
        
        const latestPresence = leftPresences[0] as any;
        if (latestPresence?.online_at) {
          setLastSeenMap(prev => new Map(prev.set(key, latestPresence.online_at)));
        }
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await channel.track({
            user_id: user.id,
            online_at: new Date().toISOString(),
            status: 'online'
          });
        }
      });

    setPresenceChannel(channel);
  };

  const stopTracking = () => {
    if (presenceChannel) {
      supabase.removeChannel(presenceChannel);
      setPresenceChannel(null);
    }
  };

  const isOnline = (userId: string): boolean => {
    return onlineUsers.has(userId);
  };

  const lastSeen = (userId: string): string | null => {
    return lastSeenMap.get(userId) || null;
  };

  return {
    isOnline,
    lastSeen,
    onlineUsers,
    startTracking,
    stopTracking
  };
}