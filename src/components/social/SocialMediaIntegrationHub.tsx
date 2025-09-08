import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Instagram, 
  Twitter, 
  Music, 
  Camera,
  Link2,
  Check,
  X,
  Settings,
  Shield,
  Eye
} from 'lucide-react';
import { toast } from 'sonner';

interface SocialPlatform {
  id: string;
  name: string;
  icon: React.ReactNode;
  connected: boolean;
  status: 'active' | 'pending' | 'error';
  followers?: number;
  posts?: number;
  lastSync?: string;
  permissions: string[];
}

interface ImportedContent {
  type: 'photo' | 'interest' | 'location';
  platform: string;
  content: string;
  selected: boolean;
}

export default function SocialMediaIntegrationHub() {
  const [activeTab, setActiveTab] = useState('platforms');
  const [autoSync, setAutoSync] = useState(true);
  const [privacyMode, setPrivacyMode] = useState(false);

  const [platforms, setPlatforms] = useState<SocialPlatform[]>([
    {
      id: 'instagram',
      name: 'Instagram',
      icon: <Instagram className="h-5 w-5" />,
      connected: true,
      status: 'active',
      followers: 1247,
      posts: 89,
      lastSync: '2 hours ago',
      permissions: ['Public photos', 'Bio information', 'Following list']
    },
    {
      id: 'spotify',
      name: 'Spotify',
      icon: <Music className="h-5 w-5" />,
      connected: true,
      status: 'active',
      lastSync: '1 day ago',
      permissions: ['Top artists', 'Recently played', 'Playlists']
    },
    {
      id: 'twitter',
      name: 'Twitter/X',
      icon: <Twitter className="h-5 w-5" />,
      connected: false,
      status: 'pending',
      permissions: ['Public tweets', 'Bio information', 'Interests']
    }
  ]);

  const [importedContent, setImportedContent] = useState<ImportedContent[]>([
    { type: 'photo', platform: 'Instagram', content: 'Sunset hiking photo', selected: true },
    { type: 'photo', platform: 'Instagram', content: 'Coffee shop selfie', selected: false },
    { type: 'interest', platform: 'Spotify', content: 'Indie Rock Music', selected: true },
    { type: 'interest', platform: 'Spotify', content: 'Jazz Classics', selected: true },
    { type: 'location', platform: 'Instagram', content: 'San Francisco, CA', selected: false }
  ]);

  const connectPlatform = async (platformId: string) => {
    try {
      // Simulate OAuth connection
      toast.success(`Connecting to ${platforms.find(p => p.id === platformId)?.name}...`);
      
      setTimeout(() => {
        setPlatforms(prev => 
          prev.map(p => 
            p.id === platformId 
              ? { ...p, connected: true, status: 'active' as const, lastSync: 'Just now' }
              : p
          )
        );
        toast.success('Platform connected successfully!');
      }, 2000);
    } catch (error) {
      toast.error('Failed to connect platform');
    }
  };

  const disconnectPlatform = (platformId: string) => {
    setPlatforms(prev => 
      prev.map(p => 
        p.id === platformId 
          ? { ...p, connected: false, status: 'pending' as const }
          : p
      )
    );
    toast.success('Platform disconnected');
  };

  const toggleContentSelection = (index: number) => {
    setImportedContent(prev =>
      prev.map((item, i) => 
        i === index ? { ...item, selected: !item.selected } : item
      )
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'error': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getContentIcon = (type: string) => {
    switch (type) {
      case 'photo': return <Camera className="h-4 w-4" />;
      case 'interest': return <Music className="h-4 w-4" />;
      case 'location': return <Eye className="h-4 w-4" />;
      default: return <Link2 className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Link2 className="h-5 w-5" />
            Social Media Integration
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex justify-between items-center mb-4">
            <div className="space-y-1">
              <Label htmlFor="auto-sync">Auto-sync content</Label>
              <p className="text-sm text-muted-foreground">
                Automatically update your profile with new content
              </p>
            </div>
            <Switch
              id="auto-sync"
              checked={autoSync}
              onCheckedChange={setAutoSync}
            />
          </div>
          
          <div className="flex justify-between items-center">
            <div className="space-y-1">
              <Label htmlFor="privacy-mode">Privacy mode</Label>
              <p className="text-sm text-muted-foreground">
                Only import public content
              </p>
            </div>
            <Switch
              id="privacy-mode"
              checked={privacyMode}
              onCheckedChange={setPrivacyMode}
            />
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="platforms">Platforms</TabsTrigger>
          <TabsTrigger value="content">Content</TabsTrigger>
          <TabsTrigger value="privacy">Privacy</TabsTrigger>
        </TabsList>

        <TabsContent value="platforms" className="space-y-4">
          <div className="grid gap-4">
            {platforms.map((platform) => (
              <Card key={platform.id} className="border-l-4 border-l-primary">
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      {platform.icon}
                      <div>
                        <h3 className="font-medium flex items-center gap-2">
                          {platform.name}
                          <Badge className={`text-xs ${getStatusColor(platform.status)}`}>
                            {platform.status}
                          </Badge>
                        </h3>
                        <div className="text-sm text-muted-foreground">
                          {platform.connected ? (
                            <span>Last synced: {platform.lastSync}</span>
                          ) : (
                            <span>Not connected</span>
                          )}
                        </div>
                        {platform.connected && (platform.followers || platform.posts) && (
                          <div className="flex gap-4 text-xs text-muted-foreground mt-1">
                            {platform.followers && <span>{platform.followers} followers</span>}
                            {platform.posts && <span>{platform.posts} posts</span>}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      {platform.connected ? (
                        <>
                          <Button size="sm" variant="outline">
                            <Settings className="h-4 w-4 mr-1" />
                            Settings
                          </Button>
                          <Button 
                            size="sm" 
                            variant="destructive"
                            onClick={() => disconnectPlatform(platform.id)}
                          >
                            <X className="h-4 w-4 mr-1" />
                            Disconnect
                          </Button>
                        </>
                      ) : (
                        <Button 
                          size="sm"
                          onClick={() => connectPlatform(platform.id)}
                        >
                          <Check className="h-4 w-4 mr-1" />
                          Connect
                        </Button>
                      )}
                    </div>
                  </div>
                  
                  {platform.connected && (
                    <div className="mt-3 pt-3 border-t">
                      <div className="text-sm">
                        <span className="font-medium">Permissions: </span>
                        {platform.permissions.join(', ')}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="content" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Imported Content</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {importedContent.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {getContentIcon(item.type)}
                      <div>
                        <div className="font-medium">{item.content}</div>
                        <div className="text-sm text-muted-foreground">
                          from {item.platform}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs capitalize">
                        {item.type}
                      </Badge>
                      <Switch
                        checked={item.selected}
                        onCheckedChange={() => toggleContentSelection(index)}
                      />
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-4 pt-4 border-t">
                <Button className="w-full">
                  Apply Selected Content to Profile
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="privacy" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Privacy & Security
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <Label>Share follower count</Label>
                    <p className="text-sm text-muted-foreground">
                      Display your social media follower numbers
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <Label>Show mutual connections</Label>
                    <p className="text-sm text-muted-foreground">
                      Let others see if you have mutual friends
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <Label>Cross-platform matching</Label>
                    <p className="text-sm text-muted-foreground">
                      Use social data to improve match suggestions
                    </p>
                  </div>
                  <Switch defaultChecked />
                </div>
                
                <div className="flex justify-between items-center">
                  <div>
                    <Label>Activity visibility</Label>
                    <p className="text-sm text-muted-foreground">
                      Show your recent social media activity
                    </p>
                  </div>
                  <Switch />
                </div>
              </div>
              
              <div className="pt-4 border-t">
                <h4 className="font-medium mb-2">Data Usage</h4>
                <p className="text-sm text-muted-foreground">
                  We only access public information and content you explicitly approve. 
                  Your data is never shared with third parties and can be disconnected at any time.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}