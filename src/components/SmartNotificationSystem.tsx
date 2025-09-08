import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useNavigate } from "react-router-dom";
import { 
  Bell, 
  Heart, 
  MessageCircle, 
  Users, 
  Eye, 
  Star, 
  Zap,
  Settings,
  Volume2,
  VolumeX,
  Smartphone,
  Mail,
  Clock,
  CheckCircle,
  AlertTriangle,
  TrendingUp
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useConciergePersonality } from "@/hooks/useConciergePersonality";

interface NotificationPreferences {
  new_matches: boolean;
  new_likes: boolean;
  new_messages: boolean;
  profile_views: boolean;
  daily_summary: boolean;
  promotional: boolean;
  sound_enabled: boolean;
  email_enabled: boolean;
  push_enabled: boolean;
  quiet_hours_enabled: boolean;
  quiet_hours_start: string;
  quiet_hours_end: string;
  notification_frequency: 'instant' | 'hourly' | 'daily';
}

interface RealtimeNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  action_url?: string;
  related_user_id?: string;
  related_user_name?: string;
  priority: 'high' | 'medium' | 'low';
}

interface NotificationStats {
  total_today: number;
  matches_today: number;
  likes_today: number;
  messages_today: number;
  views_today: number;
  engagement_score: number;
  trending_up: boolean;
}

const defaultPreferences: NotificationPreferences = {
  new_matches: true,
  new_likes: true,
  new_messages: true,
  profile_views: true,
  daily_summary: true,
  promotional: false,
  sound_enabled: true,
  email_enabled: true,
  push_enabled: true,
  quiet_hours_enabled: false,
  quiet_hours_start: "22:00",
  quiet_hours_end: "08:00",
  notification_frequency: 'instant'
};

export default function SmartNotificationSystem() {
  const [notifications, setNotifications] = useState<RealtimeNotification[]>([]);
  const [preferences, setPreferences] = useState<NotificationPreferences>(defaultPreferences);
  const [stats, setStats] = useState<NotificationStats | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const { user } = useAuth();
  const { activePersonality } = useConciergePersonality();
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (user) {
      initializeNotificationSystem();
      setupRealtimeSubscription();
      loadNotificationStats();
    }

    return () => {
      // Cleanup subscriptions
    };
  }, [user]);

  const initializeNotificationSystem = async () => {
    try {
      // Load user preferences from user_concierge_preferences table
      const { data: prefsData, error: prefsError } = await supabase
        .from('user_concierge_preferences')
        .select('*')
        .eq('user_id', user?.id)
        .single();

      if (prefsData && !prefsError) {
        // Map concierge preferences to notification preferences
        setPreferences(prev => ({ 
          ...prev, 
          sound_enabled: true,
          email_enabled: true 
        }));
      }

      // Load recent notifications
      const { data: notifData, error: notifError } = await supabase
        .from('notifications')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false })
        .limit(50);

      if (notifData && !notifError) {
        const formattedNotifications = notifData.map(n => ({
          id: n.id,
          type: n.type,
          title: n.title,
          message: n.message || '',
          timestamp: n.created_at,
          read: n.is_read,
          action_url: n.action_url,
          related_user_id: n.related_user_id,
          priority: getPriorityFromType(n.type)
        }));
        setNotifications(formattedNotifications);
        setUnreadCount(formattedNotifications.filter(n => !n.read).length);
      }

      setIsConnected(true);
    } catch (error) {
      console.error('Error initializing notification system:', error);
    }
  };

  const setupRealtimeSubscription = () => {
    if (!user) return;

    const channel = supabase
      .channel(`notifications:${user.id}`)
      .on('postgres_changes', 
        { 
          event: 'INSERT', 
          schema: 'public', 
          table: 'notifications',
          filter: `user_id=eq.${user.id}`
        }, 
        (payload) => {
          const newNotification: RealtimeNotification = {
            id: payload.new.id,
            type: payload.new.type,
            title: payload.new.title,
            message: payload.new.message || '',
            timestamp: payload.new.created_at,
            read: false,
            action_url: payload.new.action_url,
            related_user_id: payload.new.related_user_id,
            priority: getPriorityFromType(payload.new.type)
          };

          setNotifications(prev => [newNotification, ...prev.slice(0, 49)]);
          setUnreadCount(prev => prev + 1);
          
          // Show toast notification
          if (preferences.sound_enabled) {
            showNotificationToast(newNotification);
          }

          // Play sound if enabled
          if (preferences.sound_enabled && !isQuietHours()) {
            playNotificationSound(newNotification.priority);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const loadNotificationStats = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('notification-analytics', {
        body: { user_id: user?.id, period: 'today' }
      });

      if (error) throw error;
      setStats(data.stats);
    } catch (error) {
      console.error('Error loading notification stats:', error);
    }
  };

  const updatePreferences = async (newPreferences: Partial<NotificationPreferences>) => {
    setLoading(true);
    const updatedPrefs = { ...preferences, ...newPreferences };
    setPreferences(updatedPrefs);

    try {
      // Store preferences in concierge activity log since we don't have a dedicated preferences table
      const { error } = await supabase
        .from('concierge_activity_log')
        .insert({
          user_id: user?.id,
          action: 'notification_preferences_updated',
          details: updatedPrefs
        });

      if (error) throw error;

      toast({
        title: "Preferences Updated",
        description: "Your notification settings have been saved",
      });
    } catch (error) {
      console.error('Error updating preferences:', error);
      toast({
        title: "Update Failed",
        description: "Failed to save notification preferences",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId: string) => {
    try {
      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true, read_at: new Date().toISOString() })
        .eq('id', notificationId);

      if (error) throw error;

      setNotifications(prev => 
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    try {
      const unreadIds = notifications.filter(n => !n.read).map(n => n.id);
      
      if (unreadIds.length === 0) return;

      const { error } = await supabase
        .from('notifications')
        .update({ is_read: true, read_at: new Date().toISOString() })
        .in('id', unreadIds);

      if (error) throw error;

      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);

      toast({
        title: "All Notifications Read",
        description: `Marked ${unreadIds.length} notifications as read`,
      });
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const testNotification = async () => {
    try {
      const { error } = await supabase.functions.invoke('notification-triggers', {
        body: {
          userId: user?.id,
          triggerType: 'test_notification',
          context: { message: 'This is a test notification!' }
        }
      });

      if (error) throw error;

      toast({
        title: "Test Notification Sent",
        description: "Check your notifications to see if it worked",
      });
    } catch (error) {
      console.error('Error sending test notification:', error);
    }
  };

  const showNotificationToast = (notification: RealtimeNotification) => {
    const icons = {
      'new_match': '💕',
      'new_like': '❤️',
      'new_message': '💬',
      'profile_view': '👀',
      'daily_summary': '📊'
    };

    toast({
      title: `${icons[notification.type] || '🔔'} ${notification.title}`,
      description: notification.message,
      action: notification.action_url ? (
        <Button variant="outline" size="sm" onClick={() => navigate(notification.action_url!)}>
          View
        </Button>
      ) : undefined,
    });
  };

  const playNotificationSound = (priority: string) => {
    // Browser notification sound (would be replaced with actual audio files)
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(priority === 'high' ? 'ding' : 'pop');
      utterance.volume = 0.1;
      utterance.rate = 2;
      speechSynthesis.speak(utterance);
    }
  };

  const isQuietHours = () => {
    if (!preferences.quiet_hours_enabled) return false;
    
    const now = new Date();
    const currentTime = now.getHours() * 60 + now.getMinutes();
    const startTime = timeStringToMinutes(preferences.quiet_hours_start);
    const endTime = timeStringToMinutes(preferences.quiet_hours_end);
    
    if (startTime > endTime) {
      // Quiet hours span midnight
      return currentTime >= startTime || currentTime <= endTime;
    } else {
      return currentTime >= startTime && currentTime <= endTime;
    }
  };

  const getPriorityFromType = (type: string): 'high' | 'medium' | 'low' => {
    const highPriority = ['new_match', 'new_message'];
    const mediumPriority = ['new_like', 'profile_view'];
    
    if (highPriority.includes(type)) return 'high';
    if (mediumPriority.includes(type)) return 'medium';
    return 'low';
  };

  const timeStringToMinutes = (timeString: string): number => {
    const [hours, minutes] = timeString.split(':').map(Number);
    return hours * 60 + minutes;
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMins / 60);
    const diffDays = Math.floor(diffHours / 24);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const getNotificationIcon = (type: string) => {
    const icons = {
      'new_match': <Heart className="w-4 h-4 text-red-500" />,
      'new_like': <Heart className="w-4 h-4 text-pink-500" />,
      'new_message': <MessageCircle className="w-4 h-4 text-blue-500" />,
      'profile_view': <Eye className="w-4 h-4 text-green-500" />,
      'daily_summary': <TrendingUp className="w-4 h-4 text-purple-500" />
    };
    return icons[type] || <Bell className="w-4 h-4" />;
  };

  const getPriorityBadgeColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              Smart Notifications
            </h1>
            <p className="text-muted-foreground">Stay connected with real-time updates on your dating activity</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className="text-sm text-muted-foreground">
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
            {unreadCount > 0 && (
              <Badge variant="destructive">{unreadCount} new</Badge>
            )}
          </div>
        </div>

        {/* Stats Dashboard */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Total Today</p>
                    <p className="text-2xl font-bold">{stats.total_today}</p>
                  </div>
                  <Bell className="w-6 h-6 text-primary" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Matches</p>
                    <p className="text-2xl font-bold text-red-500">{stats.matches_today}</p>
                  </div>
                  <Heart className="w-6 h-6 text-red-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Likes</p>
                    <p className="text-2xl font-bold text-pink-500">{stats.likes_today}</p>
                  </div>
                  <Star className="w-6 h-6 text-pink-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Messages</p>
                    <p className="text-2xl font-bold text-blue-500">{stats.messages_today}</p>
                  </div>
                  <MessageCircle className="w-6 h-6 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">Views</p>
                    <p className="text-2xl font-bold text-green-500">{stats.views_today}</p>
                  </div>
                  <Eye className="w-6 h-6 text-green-500" />
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        <Tabs defaultValue="notifications" className="space-y-6">
          <TabsList>
            <TabsTrigger value="notifications">Recent Notifications</TabsTrigger>
            <TabsTrigger value="settings">Settings</TabsTrigger>
          </TabsList>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Recent Activity</h3>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={testNotification}>
                  <Zap className="w-4 h-4 mr-2" />
                  Test
                </Button>
                {unreadCount > 0 && (
                  <Button variant="outline" size="sm" onClick={markAllAsRead}>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Mark All Read
                  </Button>
                )}
              </div>
            </div>

            <div className="space-y-3">
              {notifications.length === 0 ? (
                <Card>
                  <CardContent className="p-8 text-center">
                    <Bell className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                    <h3 className="font-medium mb-2">No notifications yet</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      You'll see your dating activity updates here
                    </p>
                    <Button onClick={testNotification} variant="outline">
                      Send Test Notification
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                notifications.map((notification) => (
                  <Card 
                    key={notification.id} 
                    className={`cursor-pointer transition-colors ${!notification.read ? 'bg-primary/5 border-primary/20' : ''}`}
                    onClick={() => !notification.read && markAsRead(notification.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div className="mt-1">
                          {getNotificationIcon(notification.type)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h4 className="font-medium text-sm">{notification.title}</h4>
                              <p className="text-sm text-muted-foreground mt-1">{notification.message}</p>
                            </div>
                            <div className="flex items-center gap-2 flex-shrink-0">
                              <Badge className={getPriorityBadgeColor(notification.priority)}>
                                {notification.priority}
                              </Badge>
                              <span className="text-xs text-muted-foreground">
                                {formatTimestamp(notification.timestamp)}
                              </span>
                              {!notification.read && (
                                <div className="w-2 h-2 bg-primary rounded-full" />
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Notification Preferences
                </CardTitle>
                <CardDescription>
                  Choose what notifications you want to receive and how
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Notification Types */}
                <div className="space-y-4">
                  <h4 className="font-medium">Notification Types</h4>
                  
                  <div className="space-y-3">
                    {[
                      { key: 'new_matches', label: 'New Matches', icon: <Heart className="w-4 h-4" /> },
                      { key: 'new_likes', label: 'New Likes', icon: <Star className="w-4 h-4" /> },
                      { key: 'new_messages', label: 'New Messages', icon: <MessageCircle className="w-4 h-4" /> },
                      { key: 'profile_views', label: 'Profile Views', icon: <Eye className="w-4 h-4" /> },
                      { key: 'daily_summary', label: 'Daily Summary', icon: <TrendingUp className="w-4 h-4" /> }
                    ].map((item) => (
                      <div key={item.key} className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {item.icon}
                          <span>{item.label}</span>
                        </div>
                        <Switch
                          checked={preferences[item.key as keyof NotificationPreferences] as boolean}
                          onCheckedChange={(checked) => 
                            updatePreferences({ [item.key]: checked })
                          }
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <Separator />

                {/* Delivery Methods */}
                <div className="space-y-4">
                  <h4 className="font-medium">Delivery Methods</h4>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        {preferences.sound_enabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
                        <span>Sound Notifications</span>
                      </div>
                      <Switch
                        checked={preferences.sound_enabled}
                        onCheckedChange={(checked) => 
                          updatePreferences({ sound_enabled: checked })
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Mail className="w-4 h-4" />
                        <span>Email Notifications</span>
                      </div>
                      <Switch
                        checked={preferences.email_enabled}
                        onCheckedChange={(checked) => 
                          updatePreferences({ email_enabled: checked })
                        }
                      />
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <Smartphone className="w-4 h-4" />
                        <span>Push Notifications</span>
                      </div>
                      <Switch
                        checked={preferences.push_enabled}
                        onCheckedChange={(checked) => 
                          updatePreferences({ push_enabled: checked })
                        }
                      />
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Quiet Hours */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Clock className="w-4 h-4" />
                      <div>
                        <span className="font-medium">Quiet Hours</span>
                        <p className="text-sm text-muted-foreground">Disable notifications during specific hours</p>
                      </div>
                    </div>
                    <Switch
                      checked={preferences.quiet_hours_enabled}
                      onCheckedChange={(checked) => 
                        updatePreferences({ quiet_hours_enabled: checked })
                      }
                    />
                  </div>

                  {preferences.quiet_hours_enabled && (
                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium">Start Time</label>
                        <input
                          type="time"
                          value={preferences.quiet_hours_start}
                          onChange={(e) => updatePreferences({ quiet_hours_start: e.target.value })}
                          className="w-full p-2 border rounded-md"
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-medium">End Time</label>
                        <input
                          type="time"
                          value={preferences.quiet_hours_end}
                          onChange={(e) => updatePreferences({ quiet_hours_end: e.target.value })}
                          className="w-full p-2 border rounded-md"
                        />
                      </div>
                    </div>
                  )}
                </div>

                <Separator />

                {/* Frequency */}
                <div className="space-y-4">
                  <h4 className="font-medium">Notification Frequency</h4>
                  <select
                    value={preferences.notification_frequency}
                    onChange={(e) => updatePreferences({ 
                      notification_frequency: e.target.value as 'instant' | 'hourly' | 'daily' 
                    })}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="instant">Instant</option>
                    <option value="hourly">Hourly Summary</option>
                    <option value="daily">Daily Summary</option>
                  </select>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}