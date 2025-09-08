import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Download, Trash2, Shield, Eye, Cookie, Mail, MapPin, AlertTriangle } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface PrivacySettings {
  analytics_consent: boolean;
  marketing_consent: boolean;
  functional_cookies: boolean;
  profile_visibility: 'public' | 'registered_users' | 'matches_only' | 'private';
  data_sharing_consent: boolean;
  newsletter_consent: boolean;
  location_sharing: boolean;
}

interface DataExport {
  id: string;
  export_type: string;
  status: string;
  download_url?: string;
  expires_at?: string;
  file_size_bytes?: number;
}

export const PrivacyDashboard = () => {
  const { session } = useAuth();
  const { toast } = useToast();
  const [settings, setSettings] = useState<PrivacySettings>({
    analytics_consent: false,
    marketing_consent: false,
    functional_cookies: true,
    profile_visibility: 'registered_users',
    data_sharing_consent: false,
    newsletter_consent: false,
    location_sharing: false,
  });
  const [dataExports, setDataExports] = useState<DataExport[]>([]);
  const [loading, setLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [isDeletingData, setIsDeletingData] = useState(false);

  // Load privacy settings
  useEffect(() => {
    const loadPrivacySettings = async () => {
      if (!session?.user?.id) return;

      try {
        const { data, error } = await supabase
          .from('privacy_settings')
          .select('*')
          .eq('user_id', session.user.id)
          .maybeSingle();

        if (error && error.code !== 'PGRST116') throw error;

        if (data) {
          setSettings({
            analytics_consent: data.analytics_consent,
            marketing_consent: data.marketing_consent,
            functional_cookies: data.functional_cookies,
            profile_visibility: data.profile_visibility as 'public' | 'registered_users' | 'matches_only' | 'private',
            data_sharing_consent: data.data_sharing_consent,
            newsletter_consent: data.newsletter_consent,
            location_sharing: data.location_sharing,
          });
        } else {
          // Create default privacy settings
          const { error: insertError } = await supabase
            .from('privacy_settings')
            .insert({
              user_id: session.user.id,
              ...settings,
            });

          if (insertError) throw insertError;
        }

        // Load data exports
        const { data: exportsData, error: exportsError } = await supabase
          .from('data_exports')
          .select('*')
          .eq('user_id', session.user.id)
          .order('requested_at', { ascending: false });

        if (exportsError) throw exportsError;
        setDataExports(exportsData || []);

      } catch (error) {
        console.error('Error loading privacy settings:', error);
        toast({
          title: "Error",
          description: "Failed to load privacy settings",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    };

    loadPrivacySettings();
  }, [session, toast]);

  // Update privacy settings
  const updateSettings = async (newSettings: Partial<PrivacySettings>) => {
    if (!session?.user?.id) return;

    try {
      const updatedSettings = { ...settings, ...newSettings };
      
      const { error } = await supabase
        .from('privacy_settings')
        .update(updatedSettings)
        .eq('user_id', session.user.id);

      if (error) throw error;

      setSettings(updatedSettings);
      
      toast({
        title: "Settings Updated",
        description: "Your privacy settings have been saved",
      });

      // Record consent change
      await supabase.from('user_consents').insert({
        user_id: session.user.id,
        consent_type: 'privacy_update',
        consent_given: true,
        legal_basis: 'User consent',
        purpose: 'Privacy settings update',
      });

    } catch (error) {
      console.error('Error updating privacy settings:', error);
      toast({
        title: "Error",
        description: "Failed to update privacy settings",
        variant: "destructive",
      });
    }
  };

  // Request data export
  const requestDataExport = async (exportType: 'full_export' | 'profile_only' | 'analytics_only') => {
    if (!session?.access_token) return;

    setIsExporting(true);
    try {
      const { data, error } = await supabase.functions.invoke('gdpr-data-export', {
        body: { exportType },
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (error) throw error;

      toast({
        title: "Export Ready",
        description: "Your data export is ready for download",
      });

      // Refresh exports list
      const { data: exportsData } = await supabase
        .from('data_exports')
        .select('*')
        .eq('user_id', session.user.id)
        .order('requested_at', { ascending: false });

      setDataExports(exportsData || []);

      // Trigger download
      const link = document.createElement('a');
      link.href = data.downloadUrl;
      link.download = `amorifyai-data-export-${exportType}-${new Date().toISOString().split('T')[0]}.json`;
      link.click();

    } catch (error) {
      console.error('Error requesting data export:', error);
      toast({
        title: "Export Failed",
        description: "Failed to generate data export",
        variant: "destructive",
      });
    } finally {
      setIsExporting(false);
    }
  };

  // Request data deletion
  const requestDataDeletion = async (requestType: 'full_deletion' | 'partial_deletion' | 'anonymization') => {
    if (!session?.access_token) return;

    setIsDeletingData(true);
    try {
      const { data, error } = await supabase.functions.invoke('gdpr-data-deletion', {
        body: { requestType },
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
      });

      if (error) throw error;

      toast({
        title: "Deletion Requested",
        description: "Please check your email to confirm this action",
      });

    } catch (error) {
      console.error('Error requesting data deletion:', error);
      toast({
        title: "Request Failed",
        description: "Failed to submit deletion request",
        variant: "destructive",
      });
    } finally {
      setIsDeletingData(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center p-8">Loading privacy settings...</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Privacy Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Privacy Controls
          </CardTitle>
          <CardDescription>
            Manage how your data is collected and used
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="flex items-center gap-2">
                    <Cookie className="h-4 w-4" />
                    Analytics Cookies
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Help us improve the app
                  </p>
                </div>
                <Switch
                  checked={settings.analytics_consent}
                  onCheckedChange={(checked) => updateSettings({ analytics_consent: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="flex items-center gap-2">
                    <Mail className="h-4 w-4" />
                    Marketing Communications
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Receive product updates
                  </p>
                </div>
                <Switch
                  checked={settings.marketing_consent}
                  onCheckedChange={(checked) => updateSettings({ marketing_consent: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="flex items-center gap-2">
                    <MapPin className="h-4 w-4" />
                    Location Sharing
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    For better matches
                  </p>
                </div>
                <Switch
                  checked={settings.location_sharing}
                  onCheckedChange={(checked) => updateSettings({ location_sharing: checked })}
                />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="flex items-center gap-2">
                    <Eye className="h-4 w-4" />
                    Profile Visibility
                  </Label>
                  <p className="text-sm text-muted-foreground">
                    Who can see your profile
                  </p>
                </div>
                <Badge variant="outline">
                  {settings.profile_visibility.replace('_', ' ')}
                </Badge>
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Data Sharing</Label>
                  <p className="text-sm text-muted-foreground">
                    Share anonymized data
                  </p>
                </div>
                <Switch
                  checked={settings.data_sharing_consent}
                  onCheckedChange={(checked) => updateSettings({ data_sharing_consent: checked })}
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label>Newsletter</Label>
                  <p className="text-sm text-muted-foreground">
                    Weekly dating tips
                  </p>
                </div>
                <Switch
                  checked={settings.newsletter_consent}
                  onCheckedChange={(checked) => updateSettings({ newsletter_consent: checked })}
                />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Data Export */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Download className="h-5 w-5" />
            Data Export
          </CardTitle>
          <CardDescription>
            Download your data in compliance with GDPR
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              variant="outline"
              onClick={() => requestDataExport('full_export')}
              disabled={isExporting}
              className="h-auto p-4 flex flex-col items-center gap-2"
            >
              <Download className="h-6 w-6" />
              <div className="text-center">
                <div className="font-medium">Full Export</div>
                <div className="text-sm text-muted-foreground">All your data</div>
              </div>
            </Button>

            <Button
              variant="outline"
              onClick={() => requestDataExport('profile_only')}
              disabled={isExporting}
              className="h-auto p-4 flex flex-col items-center gap-2"
            >
              <Download className="h-6 w-6" />
              <div className="text-center">
                <div className="font-medium">Profile Only</div>
                <div className="text-sm text-muted-foreground">Personal info</div>
              </div>
            </Button>

            <Button
              variant="outline"
              onClick={() => requestDataExport('analytics_only')}
              disabled={isExporting}
              className="h-auto p-4 flex flex-col items-center gap-2"
            >
              <Download className="h-6 w-6" />
              <div className="text-center">
                <div className="font-medium">Analytics Only</div>
                <div className="text-sm text-muted-foreground">Usage data</div>
              </div>
            </Button>
          </div>

          {dataExports.length > 0 && (
            <div className="space-y-2">
              <h4 className="font-medium">Recent Exports</h4>
              {dataExports.slice(0, 3).map((exportItem) => (
                <div key={exportItem.id} className="flex items-center justify-between p-2 border rounded">
                  <div>
                    <span className="text-sm font-medium">{exportItem.export_type}</span>
                    <Badge variant="outline" className="ml-2">{exportItem.status}</Badge>
                  </div>
                  {exportItem.download_url && exportItem.status === 'ready' && (
                    <Button size="sm" variant="ghost" asChild>
                      <a href={exportItem.download_url} download>
                        <Download className="h-4 w-4" />
                      </a>
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Data Deletion */}
      <Card className="border-destructive/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <Trash2 className="h-5 w-5" />
            Data Deletion
          </CardTitle>
          <CardDescription>
            Permanently delete your data (cannot be undone)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              Data deletion is permanent and cannot be reversed. Please export your data first if needed.
            </AlertDescription>
          </Alert>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button
              variant="outline"
              onClick={() => requestDataDeletion('partial_deletion')}
              disabled={isDeletingData}
              className="h-auto p-4 flex flex-col items-center gap-2"
            >
              <Trash2 className="h-6 w-6" />
              <div className="text-center">
                <div className="font-medium">Partial Deletion</div>
                <div className="text-sm text-muted-foreground">Non-essential data</div>
              </div>
            </Button>

            <Button
              variant="outline"
              onClick={() => requestDataDeletion('anonymization')}
              disabled={isDeletingData}
              className="h-auto p-4 flex flex-col items-center gap-2"
            >
              <Trash2 className="h-6 w-6" />
              <div className="text-center">
                <div className="font-medium">Anonymization</div>
                <div className="text-sm text-muted-foreground">Remove personal info</div>
              </div>
            </Button>

            <Button
              variant="destructive"
              onClick={() => requestDataDeletion('full_deletion')}
              disabled={isDeletingData}
              className="h-auto p-4 flex flex-col items-center gap-2"
            >
              <Trash2 className="h-6 w-6" />
              <div className="text-center">
                <div className="font-medium">Full Deletion</div>
                <div className="text-sm text-muted-foreground">Delete everything</div>
              </div>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default PrivacyDashboard;