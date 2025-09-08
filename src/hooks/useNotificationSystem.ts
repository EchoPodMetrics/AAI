import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  category: string;
  priority: 'low' | 'medium' | 'high';
  notification_type: string;
  data: any;
  is_read: boolean;
  created_at: string;
}

export interface NotificationStats {
  total_count: number;
  unread_count: number;
  category_breakdown: Record<string, number>;
  weekly_total: number;
}

export const useNotificationSystem = () => {
  const [loading, setLoading] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [stats, setStats] = useState<NotificationStats | null>(null);
  const { toast } = useToast();

  const createNotification = async (
    type: string, 
    data: any = {}, 
    priority: 'low' | 'medium' | 'high' = 'medium'
  ) => {
    try {
      const { data: result, error } = await supabase.functions.invoke('smart-notification-system', {
        body: {
          action: 'create_notification',
          notification_type: type,
          priority,
          data
        }
      });

      if (error) throw error;
      return result.notification;
    } catch (error) {
      console.error("Create notification error:", error);
      return null;
    }
  };

  const getNotifications = async (options: {
    limit?: number;
    unreadOnly?: boolean;
    category?: string;
  } = {}) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('smart-notification-system', {
        body: {
          action: 'get_notifications',
          data: options
        }
      });

      if (error) throw error;

      setNotifications(data.notifications || []);
      return data.notifications;
    } catch (error) {
      console.error("Get notifications error:", error);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationIds?: string[]) => {
    try {
      const { error } = await supabase.functions.invoke('smart-notification-system', {
        body: {
          action: 'mark_as_read',
          data: { notification_ids: notificationIds || [] }
        }
      });

      if (error) throw error;

      // Update local state
      if (notificationIds && notificationIds.length > 0) {
        setNotifications(prev => prev.map(notif => 
          notificationIds.includes(notif.id) 
            ? { ...notif, is_read: true } 
            : notif
        ));
      } else {
        setNotifications(prev => prev.map(notif => ({ ...notif, is_read: true })));
      }
    } catch (error) {
      console.error("Mark as read error:", error);
    }
  };

  const getNotificationStats = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('smart-notification-system', {
        body: { action: 'get_notification_stats' }
      });

      if (error) throw error;

      setStats(data);
      return data;
    } catch (error) {
      console.error("Get notification stats error:", error);
      return null;
    }
  };

  const updateNotificationPreferences = async (preferences: any) => {
    try {
      const { error } = await supabase.functions.invoke('smart-notification-system', {
        body: {
          action: 'update_preferences',
          data: { preferences }
        }
      });

      if (error) throw error;

      toast({
        title: "Preferences Updated 🔔",
        description: "Your notification settings have been saved.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Unable to update preferences.",
        variant: "destructive",
      });
      console.error("Update preferences error:", error);
    }
  };

  // Convenience methods for common notification types
  const notifyNewMatch = async (matchName?: string) => {
    return createNotification('new_match', { match_name: matchName }, 'high');
  };

  const notifyNewMessage = async (senderName?: string) => {
    return createNotification('new_message', { sender_name: senderName }, 'high');
  };

  const notifyProfileView = async () => {
    return createNotification('profile_view', {}, 'medium');
  };

  const notifyDailyMatches = async (matchCount: number) => {
    return createNotification('daily_matches', { match_count: matchCount }, 'medium');
  };

  const notifySubscriptionExpiring = async (daysLeft: number) => {
    return createNotification('subscription_expiring', { days_left: daysLeft }, 'high');
  };

  const notifyProfileIncomplete = async () => {
    return createNotification('profile_incomplete', {}, 'low');
  };

  const getUnreadCount = () => {
    return notifications.filter(n => !n.is_read).length;
  };

  const getNotificationsByCategory = (category: string) => {
    return notifications.filter(n => n.category === category);
  };

  const clearNotifications = () => {
    setNotifications([]);
    setStats(null);
  };

  return {
    loading,
    notifications,
    stats,
    createNotification,
    getNotifications,
    markAsRead,
    getNotificationStats,
    updateNotificationPreferences,
    // Convenience methods
    notifyNewMatch,
    notifyNewMessage,
    notifyProfileView,
    notifyDailyMatches,
    notifySubscriptionExpiring,
    notifyProfileIncomplete,
    // Utility methods
    getUnreadCount,
    getNotificationsByCategory,
    clearNotifications,
  };
};