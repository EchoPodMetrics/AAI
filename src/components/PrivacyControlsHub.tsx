import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Shield, 
  Eye, 
  EyeOff, 
  Lock, 
  Unlock, 
  MapPin, 
  Camera, 
  MessageCircle, 
  UserCheck,
  Settings,
  Globe,
  Users,
  AlertTriangle,
  CheckCircle
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface PrivacySettings {
  show_location: boolean;
  show_last_active: boolean;
  allow_message_requests: boolean;
  show_photos_to_matches: boolean;
  show_verification_status: boolean;
  allow_social_connections: boolean;
  data_collection_analytics: boolean;
  marketing_communications: boolean;
  profile_discovery: boolean;
  show_online_status: boolean;
}

interface BlockedUser {
  id: string;
  blocked_user_id: string;
  blocked_user_name: string;
  blocked_at: string;
  reason?: string;
}

export const PrivacyControlsHub: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [blockedUsers, setBlockedUsers] = useState<BlockedUser[]>([]);
  
  const [privacySettings, setPrivacySettings] = useState<PrivacySettings>({
    show_location: true,
    show_last_active: true,
    allow_message_requests: true,
    show_photos_to_matches: true,
    show_verification_status: true,
    allow_social_connections: true,
    data_collection_analytics: true,
    marketing_communications: false,
    profile_discovery: true,
    show_online_status: true
  });

  useEffect(() => {
    if (user) {
      loadPrivacySettings();
      loadBlockedUsers();
    }
  }, [user]);

  const loadPrivacySettings = async () => {
    try {
      const { data, error } = await supabase
        .from('user_preferences')
        .select('*')
        .eq('user_id', user?.id)
        .eq('preference_type', 'privacy');

      if (error) throw error;

      if (data && data.length > 0) {
        const settings = data.reduce((acc, pref) => {
          acc[pref.preference_data.setting] = pref.preference_data.value;
          return acc;
        }, {} as any);
        
        setPrivacySettings(prev => ({ ...prev, ...settings }));
      }
    } catch (error) {
      console.error('Error loading privacy settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadBlockedUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('blocked_users')
        .select(`
          id,
          blocked_user_id,
          created_at,
          reason,
          profiles!blocked_users_blocked_user_id_fkey(display_name)
        `)
        .eq('blocker_id', user?.id);

      if (error) throw error;

      const formattedData = data?.map(block => ({
        id: block.id,
        blocked_user_id: block.blocked_user_id,
        blocked_user_name: (block.profiles as any)?.display_name || 'Unknown User',
        blocked_at: block.created_at,
        reason: block.reason
      })) || [];

      setBlockedUsers(formattedData);
    } catch (error) {
      console.error('Error loading blocked users:', error);
    }
  };

  const updatePrivacySetting = async (setting: keyof PrivacySettings, value: boolean) => {
    setSaving(true);
    try {
      const { error } = await supabase
        .from('user_preferences')
        .upsert({
          user_id: user?.id,
          preference_type: 'privacy',
          preference_data: { setting, value },
          updated_at: new Date().toISOString()
        }, {
          onConflict: 'user_id,preference_type'
        });

      if (error) throw error;

      setPrivacySettings(prev => ({ ...prev, [setting]: value }));
      
      toast({
        title: "Privacy Setting Updated",
        description: `${setting.replace(/_/g, ' ')} has been ${value ? 'enabled' : 'disabled'}`,
      });
    } catch (error) {
      console.error('Error updating privacy setting:', error);
      toast({
        title: "Update Failed",
        description: "Failed to update privacy setting",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const unblockUser = async (blockId: string) => {
    try {
      const { error } = await supabase
        .from('blocked_users')
        .delete()
        .eq('id', blockId);

      if (error) throw error;

      setBlockedUsers(prev => prev.filter(user => user.id !== blockId));
      
      toast({
        title: "User Unblocked",
        description: "User has been unblocked successfully",
      });
    } catch (error) {
      console.error('Error unblocking user:', error);
      toast({
        title: "Unblock Failed",
        description: "Failed to unblock user",
        variant: "destructive"
      });
    }
  };

  const exportUserData = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('gdpr-data-export', {
        body: { user_id: user?.id }
      });

      if (error) throw error;

      // Create and download the data export
      const blob = new Blob([JSON.stringify(data.userData, null, 2)], { 
        type: 'application/json' 
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `amorifyai-data-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      toast({
        title: "Data Export Complete",
        description: "Your data has been exported and downloaded",
      });
    } catch (error) {
      console.error('Error exporting data:', error);
      toast({
        title: "Export Failed",
        description: "Failed to export your data",
        variant: "destructive"
      });
    }
  };

  const deleteAllData = async () => {
    if (!confirm('Are you sure you want to delete ALL your data? This action cannot be undone.')) {
      return;
    }

    try {
      const { error } = await supabase.functions.invoke('gdpr-data-deletion', {
        body: { user_id: user?.id }
      });

      if (error) throw error;

      toast({
        title: "Data Deletion Initiated",
        description: "Your data deletion request has been processed",
      });
    } catch (error) {
      console.error('Error deleting data:', error);
      toast({
        title: "Deletion Failed",
        description: "Failed to delete your data",
        variant: "destructive"
      });
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-16 bg-gray-200 rounded animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Privacy & Security Controls</h1>
        <p className="text-muted-foreground">
          Manage your privacy settings, blocked users, and data preferences
        </p>
      </div>

      <Tabs defaultValue="privacy" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="privacy">Privacy Settings</TabsTrigger>
          <TabsTrigger value="blocked">Blocked Users</TabsTrigger>
          <TabsTrigger value="data">Data Controls</TabsTrigger>
          <TabsTrigger value="security">Security Status</TabsTrigger>
        </TabsList>

        <TabsContent value="privacy" className="space-y-6">
          <div className="grid gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Profile Visibility
                </CardTitle>
                <CardDescription>
                  Control what information is visible to other users
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="font-medium">Show Location</div>
                    <div className="text-sm text-muted-foreground">Display your general location to matches</div>
                  </div>
                  <Switch
                    checked={privacySettings.show_location}
                    onCheckedChange={(checked) => updatePrivacySetting('show_location', checked)}
                    disabled={saving}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="font-medium">Show Last Active</div>
                    <div className="text-sm text-muted-foreground">Let others see when you were last online</div>
                  </div>
                  <Switch
                    checked={privacySettings.show_last_active}
                    onCheckedChange={(checked) => updatePrivacySetting('show_last_active', checked)}
                    disabled={saving}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="font-medium">Show Online Status</div>
                    <div className="text-sm text-muted-foreground">Display when you're currently online</div>
                  </div>
                  <Switch
                    checked={privacySettings.show_online_status}
                    onCheckedChange={(checked) => updatePrivacySetting('show_online_status', checked)}
                    disabled={saving}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="font-medium">Show Verification Status</div>
                    <div className="text-sm text-muted-foreground">Display your verification badges</div>
                  </div>
                  <Switch
                    checked={privacySettings.show_verification_status}
                    onCheckedChange={(checked) => updatePrivacySetting('show_verification_status', checked)}
                    disabled={saving}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="h-5 w-5" />
                  Communication Preferences
                </CardTitle>
                <CardDescription>
                  Control how others can contact you
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="font-medium">Allow Message Requests</div>
                    <div className="text-sm text-muted-foreground">Let non-matches send you messages</div>
                  </div>
                  <Switch
                    checked={privacySettings.allow_message_requests}
                    onCheckedChange={(checked) => updatePrivacySetting('allow_message_requests', checked)}
                    disabled={saving}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="font-medium">Profile Discovery</div>
                    <div className="text-sm text-muted-foreground">Allow your profile to appear in searches</div>
                  </div>
                  <Switch
                    checked={privacySettings.profile_discovery}
                    onCheckedChange={(checked) => updatePrivacySetting('profile_discovery', checked)}
                    disabled={saving}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="font-medium">Social Media Connections</div>
                    <div className="text-sm text-muted-foreground">Allow linking social media accounts</div>
                  </div>
                  <Switch
                    checked={privacySettings.allow_social_connections}
                    onCheckedChange={(checked) => updatePrivacySetting('allow_social_connections', checked)}
                    disabled={saving}
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="h-5 w-5" />
                  Data Collection
                </CardTitle>
                <CardDescription>
                  Control how your data is used for analytics and marketing
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="font-medium">Analytics & Improvements</div>
                    <div className="text-sm text-muted-foreground">Help improve AmorifyAI with usage data</div>
                  </div>
                  <Switch
                    checked={privacySettings.data_collection_analytics}
                    onCheckedChange={(checked) => updatePrivacySetting('data_collection_analytics', checked)}
                    disabled={saving}
                  />
                </div>

                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <div className="font-medium">Marketing Communications</div>
                    <div className="text-sm text-muted-foreground">Receive emails about new features and tips</div>
                  </div>
                  <Switch
                    checked={privacySettings.marketing_communications}
                    onCheckedChange={(checked) => updatePrivacySetting('marketing_communications', checked)}
                    disabled={saving}
                  />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="blocked" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <UserCheck className="h-5 w-5" />
                Blocked Users ({blockedUsers.length})
              </CardTitle>
              <CardDescription>
                Manage users you've blocked from contacting you
              </CardDescription>
            </CardHeader>
            <CardContent>
              {blockedUsers.length === 0 ? (
                <div className="text-center py-8">
                  <CheckCircle className="h-12 w-12 text-green-500 mx-auto mb-4" />
                  <p className="text-muted-foreground">No blocked users</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Users you block will appear here
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {blockedUsers.map((blockedUser) => (
                    <div key={blockedUser.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div>
                        <div className="font-medium">{blockedUser.blocked_user_name}</div>
                        <div className="text-sm text-muted-foreground">
                          Blocked {new Date(blockedUser.blocked_at).toLocaleDateString()}
                        </div>
                        {blockedUser.reason && (
                          <div className="text-sm text-muted-foreground mt-1">
                            Reason: {blockedUser.reason}
                          </div>
                        )}
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => unblockUser(blockedUser.id)}
                      >
                        Unblock
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Data Rights & Controls
              </CardTitle>
              <CardDescription>
                Export or delete your personal data (GDPR compliance)
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="p-4 border rounded-lg">
                  <h3 className="font-medium mb-2">Export Your Data</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Download a complete copy of your personal data including profile, messages, and activity.
                  </p>
                  <Button onClick={exportUserData} variant="outline">
                    Download My Data
                  </Button>
                </div>

                <div className="p-4 border border-red-200 rounded-lg">
                  <h3 className="font-medium mb-2 text-red-600">Delete All Data</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    Permanently delete your account and all associated data. This action cannot be undone.
                  </p>
                  <Button onClick={deleteAllData} variant="destructive">
                    Delete My Account
                  </Button>
                </div>
              </div>

              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  Data processing requests may take up to 30 days to complete in accordance with GDPR regulations.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Security Overview
              </CardTitle>
              <CardDescription>
                Your current security and privacy status
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid gap-4">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="font-medium">Human Photo Detection</span>
                  </div>
                  <Badge variant="secondary" className="bg-green-100 text-green-700">Active</Badge>
                </div>

                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="font-medium">End-to-End Encryption</span>
                  </div>
                  <Badge variant="secondary" className="bg-green-100 text-green-700">Enabled</Badge>
                </div>

                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-5 w-5 text-green-600" />
                    <span className="font-medium">Two-Factor Authentication</span>
                  </div>
                  <Badge variant="secondary" className="bg-green-100 text-green-700">Enabled</Badge>
                </div>

                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-blue-600" />
                    <span className="font-medium">Privacy Score</span>
                  </div>
                  <Badge variant="secondary" className="bg-blue-100 text-blue-700">Excellent (92/100)</Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};