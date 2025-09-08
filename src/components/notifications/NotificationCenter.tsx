import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  Bell, 
  Heart, 
  MessageCircle, 
  Eye, 
  Star, 
  Gift, 
  Calendar,
  Settings,
  Check,
  X,
  Volume2,
  VolumeX,
  Smartphone,
  Mail,
  BellRing
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

interface Notification {
  id: string;
  type: 'match' | 'message' | 'like' | 'view' | 'gift' | 'date' | 'system';
  title: string;
  message: string;
  read: boolean;
  created_at: string;
  action_data?: any;
  sender_profile?: {
    name: string;
    avatar_url?: string;
  };
}

interface NotificationSettings {
  push_notifications: boolean;
  email_notifications: boolean;
  sms_notifications: boolean;
  matches: boolean;
  messages: boolean;
  likes: boolean;
  profile_views: boolean;
  date_reminders: boolean;
  promotional: boolean;
  sound_enabled: boolean;
  quiet_hours_enabled: boolean;
  quiet_hours_start: string;
  quiet_hours_end: string;
}

const notificationIcons = {
  match: <Heart className="w-5 h-5 text-red-500" />,
  message: <MessageCircle className="w-5 h-5 text-blue-500" />,
  like: <Heart className="w-5 h-5 text-pink-500" />,
  view: <Eye className="w-5 h-5 text-green-500" />,
  gift: <Gift className="w-5 h-5 text-purple-500" />,
  date: <Calendar className="w-5 h-5 text-orange-500" />,
  system: <Bell className="w-5 h-5 text-gray-500" />
};

export default function NotificationCenter() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [settings, setSettings] = useState<NotificationSettings>({
    push_notifications: true,
    email_notifications: true,
    sms_notifications: false,
    matches: true,
    messages: true,
    likes: true,
    profile_views: true,
    date_reminders: true,
    promotional: false,
    sound_enabled: true,
    quiet_hours_enabled: false,
    quiet_hours_start: "22:00",
    quiet_hours_end: "08:00"
  });
  const [loading, setLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchNotifications();
      fetchSettings();
      setupRealtimeSubscription();
    }
  }, [user]);

  const fetchNotifications = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase.functions.invoke('smart-notification-system', {
        body: {
          action: 'get_notifications',
          user_id: user.id,
          limit: 50
        }
      });

      if (error) throw error;

      setNotifications(data.notifications || []);
      setUnreadCount(data.unread_count || 0);
    } catch (error) {
      console.error('Error fetching notifications:', error);
    }
  };

  const fetchSettings = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase.functions.invoke('smart-notification-system', {
        body: {
          action: 'get_settings',
          user_id: user.id
        }
      });

      if (error) throw error;

      if (data.settings) {
        setSettings(data.settings);
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    }
  };

  const setupRealtimeSubscription = () => {
    const channel = supabase
      .channel('notifications')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'user_notifications',
          filter: `user_id=eq.${user?.id}`,
        },
        (payload) => {
          const newNotification = payload.new as Notification;
          setNotifications(prev => [newNotification, ...prev]);
          setUnreadCount(prev => prev + 1);
          
          // Show toast for new notification
          if (settings.sound_enabled) {
            // Play notification sound
          }
          
          toast({
            title: newNotification.title,
            description: newNotification.message,
          });
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  };

  const markAsRead = async (notificationId: string) => {
    try {
      await supabase.functions.invoke('smart-notification-system', {
        body: {
          action: 'mark_read',
          notification_id: notificationId,
          user_id: user?.id
        }
      });

      setNotifications(prev =>
        prev.map(n => n.id === notificationId ? { ...n, read: true } : n)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const markAllAsRead = async () => {
    if (!user) return;

    try {
      await supabase.functions.invoke('smart-notification-system', {
        body: {
          action: 'mark_all_read',
          user_id: user.id
        }
      });

      setNotifications(prev => prev.map(n => ({ ...n, read: true })));
      setUnreadCount(0);

      toast({
        title: "All notifications marked as read",
      });
    } catch (error) {
      console.error('Error marking all as read:', error);
    }
  };

  const updateSettings = async (newSettings: Partial<NotificationSettings>) => {
    if (!user) return;

    setLoading(true);
    try {
      const updatedSettings = { ...settings, ...newSettings };
      
      await supabase.functions.invoke('smart-notification-system', {
        body: {
          action: 'update_settings',
          user_id: user.id,
          settings: updatedSettings
        }
      });

      setSettings(updatedSettings);
      
      toast({
        title: "Settings Updated",
        description: "Notification preferences saved successfully",
      });
    } catch (error) {
      console.error('Error updating settings:', error);
      toast({
        title: "Update Failed",
        description: "Failed to save notification settings",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const deleteNotification = async (notificationId: string) => {
    try {
      await supabase.functions.invoke('smart-notification-system', {
        body: {
          action: 'delete_notification',
          notification_id: notificationId,
          user_id: user?.id
        }
      });

      setNotifications(prev => prev.filter(n => n.id !== notificationId));
    } catch (error) {
      console.error('Error deleting notification:', error);
    }
  };

  const getTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInMs = now.getTime() - date.getTime();
    const diffInMinutes = Math.floor(diffInMs / (1000 * 60));
    const diffInHours = Math.floor(diffInMinutes / 60);
    const diffInDays = Math.floor(diffInHours / 24);

    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInDays < 7) return `${diffInDays}d ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Notifications</h1>
            <p className="text-muted-foreground">
              Manage your notifications and preferences
            </p>
          </div>
          
          <div className="flex items-center gap-2">
            {unreadCount > 0 && (
              <Badge variant="secondary" className="bg-red-100 text-red-700">
                {unreadCount} unread
              </Badge>
            )}
            <Button 
              variant="outline" 
              size="sm"
              onClick={markAllAsRead}
              disabled={unreadCount === 0}
            >
              <Check className="w-4 h-4 mr-1" />
              Mark All Read
            </Button>
          </div>
        </div>

        <Tabs defaultValue="notifications" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="notifications">
              Notifications ({notifications.length})
            </TabsTrigger>
            <TabsTrigger value="settings">
              <Settings className="w-4 h-4 mr-1" />
              Settings
            </TabsTrigger>
          </TabsList>

          {/* Notifications List */}
          <TabsContent value="notifications" className="space-y-4">
            {notifications.length > 0 ? (
              <div className="space-y-2">
                {notifications.map((notification) => (
                  <Card 
                    key={notification.id}
                    className={`transition-all hover:shadow-md cursor-pointer ${
                      !notification.read ? 'border-primary/50 bg-primary/5' : ''
                    }`}
                    onClick={() => markAsRead(notification.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3 flex-1">
                          <div className="flex-shrink-0">
                            {notificationIcons[notification.type]}
                          </div>
                          
                          <div className="flex-1 space-y-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium text-sm">{notification.title}</h4>
                              {!notification.read && (
                                <div className="w-2 h-2 bg-primary rounded-full"></div>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {notification.message}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {getTimeAgo(notification.created_at)}
                            </p>
                          </div>
                        </div>
                        
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteNotification(notification.id);
                          }}
                        >
                          <X className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <Bell className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="font-medium mb-2">No notifications yet</h3>
                  <p className="text-sm text-muted-foreground">
                    We'll notify you when something important happens
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          {/* Settings */}
          <TabsContent value="settings" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Delivery Methods */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Smartphone className="w-5 h-5" />
                    Delivery Methods
                  </CardTitle>
                  <CardDescription>
                    Choose how you want to receive notifications
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Push Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Receive notifications in your browser
                      </p>
                    </div>
                    <Switch
                      checked={settings.push_notifications}
                      onCheckedChange={(checked) => 
                        updateSettings({ push_notifications: checked })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Email Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Get important updates via email
                      </p>
                    </div>
                    <Switch
                      checked={settings.email_notifications}
                      onCheckedChange={(checked) => 
                        updateSettings({ email_notifications: checked })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>SMS Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Urgent alerts via text message
                      </p>
                    </div>
                    <Switch
                      checked={settings.sms_notifications}
                      onCheckedChange={(checked) => 
                        updateSettings({ sms_notifications: checked })
                      }
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Notification Types */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BellRing className="w-5 h-5" />
                    What to Notify
                  </CardTitle>
                  <CardDescription>
                    Control which activities trigger notifications
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>New Matches</Label>
                    <Switch
                      checked={settings.matches}
                      onCheckedChange={(checked) => 
                        updateSettings({ matches: checked })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Messages</Label>
                    <Switch
                      checked={settings.messages}
                      onCheckedChange={(checked) => 
                        updateSettings({ messages: checked })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Likes & Hearts</Label>
                    <Switch
                      checked={settings.likes}
                      onCheckedChange={(checked) => 
                        updateSettings({ likes: checked })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Profile Views</Label>
                    <Switch
                      checked={settings.profile_views}
                      onCheckedChange={(checked) => 
                        updateSettings({ profile_views: checked })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Date Reminders</Label>
                    <Switch
                      checked={settings.date_reminders}
                      onCheckedChange={(checked) => 
                        updateSettings({ date_reminders: checked })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Promotional</Label>
                    <Switch
                      checked={settings.promotional}
                      onCheckedChange={(checked) => 
                        updateSettings({ promotional: checked })
                      }
                    />
                  </div>
                </CardContent>
              </Card>

              {/* Sound & Quiet Hours */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {settings.sound_enabled ? (
                      <Volume2 className="w-5 h-5" />
                    ) : (
                      <VolumeX className="w-5 h-5" />
                    )}
                    Sound & Timing
                  </CardTitle>
                  <CardDescription>
                    Control notification sounds and quiet hours
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Notification Sounds</Label>
                    <Switch
                      checked={settings.sound_enabled}
                      onCheckedChange={(checked) => 
                        updateSettings({ sound_enabled: checked })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Enable Quiet Hours</Label>
                    <Switch
                      checked={settings.quiet_hours_enabled}
                      onCheckedChange={(checked) => 
                        updateSettings({ quiet_hours_enabled: checked })
                      }
                    />
                  </div>

                  {settings.quiet_hours_enabled && (
                    <div className="grid grid-cols-2 gap-4 pt-2">
                      <div>
                        <Label className="text-sm">Start Time</Label>
                        <input
                          type="time"
                          value={settings.quiet_hours_start}
                          onChange={(e) => 
                            updateSettings({ quiet_hours_start: e.target.value })
                          }
                          className="w-full mt-1 p-2 border rounded"
                        />
                      </div>
                      <div>
                        <Label className="text-sm">End Time</Label>
                        <input
                          type="time"
                          value={settings.quiet_hours_end}
                          onChange={(e) => 
                            updateSettings({ quiet_hours_end: e.target.value })
                          }
                          className="w-full mt-1 p-2 border rounded"
                        />
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}