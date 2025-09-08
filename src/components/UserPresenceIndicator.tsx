import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface UserPresenceIndicatorProps {
  userId: string;
  showLabel?: boolean;
  className?: string;
}

const UserPresenceIndicator: React.FC<UserPresenceIndicatorProps> = ({
  userId,
  showLabel = false,
  className
}) => {
  const { user } = useAuth();
  const [isOnline, setIsOnline] = useState(false);
  const [lastSeen, setLastSeen] = useState<string | null>(null);

  useEffect(() => {
    if (userId) {
      setupPresenceTracking();
    }
  }, [userId]);

  const setupPresenceTracking = () => {
    const channel = supabase
      .channel(`user-presence-${userId}`)
      .on('presence', { event: 'sync' }, () => {
        const presenceState = channel.presenceState();
        const userPresence = presenceState[userId]?.[0];
        setIsOnline(!!userPresence);
        
        if (userPresence && typeof userPresence === 'object' && 'online_at' in userPresence) {
          setLastSeen((userPresence as any).online_at);
        }
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const formatLastSeen = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 5) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="relative">
        <div 
          className={cn(
            "w-3 h-3 rounded-full border-2 border-background",
            isOnline ? "bg-green-500" : "bg-gray-400"
          )}
        />
        {isOnline && (
          <div className="absolute inset-0 w-3 h-3 bg-green-500 rounded-full animate-ping opacity-75" />
        )}
      </div>
      
      {showLabel && (
        <span className="text-xs text-muted-foreground">
          {isOnline ? (
            <Badge variant="secondary" className="bg-green-100 text-green-700">
              Online
            </Badge>
          ) : lastSeen ? (
            `Last seen ${formatLastSeen(lastSeen)}`
          ) : (
            'Offline'
          )}
        </span>
      )}
    </div>
  );
};

export default UserPresenceIndicator;