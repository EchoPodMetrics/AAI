import { useState, useEffect } from "react";
import { Badge } from "@/components/ui/badge";
import { 
  Circle, 
  Clock, 
  Smartphone, 
  Monitor, 
  Wifi,
  WifiOff
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

interface PresenceIndicatorProps {
  userId: string;
  showLastSeen?: boolean;
  showDevice?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

interface UserPresence {
  user_id: string;
  is_online: boolean;
  last_seen: string;
  status: 'online' | 'away' | 'busy' | 'offline';
  device_type?: 'mobile' | 'desktop' | 'tablet';
  location?: string;
}

export default function PresenceIndicator({ 
  userId, 
  showLastSeen = true, 
  showDevice = false,
  size = 'md',
  className = ""
}: PresenceIndicatorProps) {
  const [presence, setPresence] = useState<UserPresence | null>(null);
  const [loading, setLoading] = useState(true);
  
  const { user } = useAuth();

  useEffect(() => {
    fetchPresence();
    setupRealtimeSubscription();
  }, [userId]);

  const fetchPresence = async () => {
    try {
      const { data, error } = await supabase
        .from('user_presence')
        .select('*')
        .eq('user_id', userId)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') throw error;
      
      setPresence(data);
    } catch (error) {
      console.error('Error fetching presence:', error);
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeSubscription = () => {
    const channel = supabase
      .channel(`presence-${userId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'user_presence',
          filter: `user_id=eq.${userId}`,
        },
        (payload) => {
          setPresence(payload.new as UserPresence);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const getStatusColor = (status: string, isOnline: boolean) => {
    if (!isOnline) return "bg-gray-400";
    
    switch (status) {
      case 'online': return "bg-green-500";
      case 'away': return "bg-yellow-500";
      case 'busy': return "bg-red-500";
      default: return "bg-gray-400";
    }
  };

  const getStatusText = (status: string, isOnline: boolean) => {
    if (!isOnline) return "Offline";
    
    switch (status) {
      case 'online': return "Online";
      case 'away': return "Away";
      case 'busy': return "Busy";
      default: return "Offline";
    }
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return "Over a week ago";
  };

  const getDeviceIcon = (deviceType?: string) => {
    switch (deviceType) {
      case 'mobile': return <Smartphone className="w-3 h-3" />;
      case 'desktop': return <Monitor className="w-3 h-3" />;
      case 'tablet': return <Smartphone className="w-3 h-3" />;
      default: return <Wifi className="w-3 h-3" />;
    }
  };

  const getSizeClasses = () => {
    switch (size) {
      case 'sm': return "w-2 h-2";
      case 'lg': return "w-4 h-4";
      default: return "w-3 h-3";
    }
  };

  if (loading) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <div className={`${getSizeClasses()} bg-gray-200 rounded-full animate-pulse`} />
        {size !== 'sm' && (
          <span className="text-xs text-muted-foreground">Loading...</span>
        )}
      </div>
    );
  }

  if (!presence) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <div className={`${getSizeClasses()} bg-gray-400 rounded-full`} />
        {size !== 'sm' && (
          <span className="text-xs text-muted-foreground">Unknown</span>
        )}
      </div>
    );
  }

  const isOnline = presence.is_online;
  const status = presence.status;
  const lastSeen = presence.last_seen;

  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {/* Status Indicator */}
      <div className="relative">
        <div className={`${getSizeClasses()} ${getStatusColor(status, isOnline)} rounded-full`} />
        {isOnline && (
          <div className={`absolute inset-0 ${getStatusColor(status, isOnline)} rounded-full animate-ping opacity-75`} />
        )}
      </div>

      {/* Status Text & Details */}
      {size !== 'sm' && (
        <div className="flex items-center gap-2 text-xs">
          <span className={`font-medium ${isOnline ? 'text-green-700' : 'text-muted-foreground'}`}>
            {getStatusText(status, isOnline)}
          </span>

          {showDevice && presence.device_type && isOnline && (
            <div className="flex items-center gap-1 text-muted-foreground">
              {getDeviceIcon(presence.device_type)}
              <span className="capitalize">{presence.device_type}</span>
            </div>
          )}

          {showLastSeen && !isOnline && lastSeen && (
            <div className="flex items-center gap-1 text-muted-foreground">
              <Clock className="w-3 h-3" />
              <span>{getTimeAgo(lastSeen)}</span>
            </div>
          )}
        </div>
      )}

      {/* Location (if available and user is online) */}
      {size === 'lg' && presence.location && isOnline && (
        <Badge variant="outline" className="text-xs">
          {presence.location}
        </Badge>
      )}
    </div>
  );
}

// Bulk presence hook for multiple users
export function usePresenceList(userIds: string[]) {
  const [presenceMap, setPresenceMap] = useState<Map<string, UserPresence>>(new Map());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMultiplePresence();
    setupBulkRealtimeSubscription();
  }, [userIds]);

  const fetchMultiplePresence = async () => {
    if (userIds.length === 0) {
      setLoading(false);
      return;
    }

    try {
      const { data, error } = await supabase
        .from('user_presence')
        .select('*')
        .in('user_id', userIds);

      if (error) throw error;

      const newMap = new Map();
      data?.forEach(presence => {
        newMap.set(presence.user_id, presence);
      });
      
      setPresenceMap(newMap);
    } catch (error) {
      console.error('Error fetching bulk presence:', error);
    } finally {
      setLoading(false);
    }
  };

  const setupBulkRealtimeSubscription = () => {
    if (userIds.length === 0) return;

    const channel = supabase
      .channel('bulk-presence')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'user_presence',
        },
        (payload) => {
          const presence = payload.new as UserPresence;
          if (userIds.includes(presence.user_id)) {
            setPresenceMap(prev => new Map(prev.set(presence.user_id, presence)));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  return {
    presenceMap,
    loading,
    getPresence: (userId: string) => presenceMap.get(userId),
    isOnline: (userId: string) => presenceMap.get(userId)?.is_online || false,
    getStatus: (userId: string) => presenceMap.get(userId)?.status || 'offline'
  };
}