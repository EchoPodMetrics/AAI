import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  Mail, 
  Users, 
  Globe,
  Bell,
  Send,
  Copy,
  CheckCircle,
  Clock,
  MessageSquare,
  Megaphone,
  Twitter,
  Facebook,
  Linkedin,
  Plus
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface CommunicationTemplate {
  id: string;
  title: string;
  audience: 'internal' | 'beta_users' | 'public' | 'investors' | 'press';
  channel: 'email' | 'social' | 'blog' | 'notification' | 'slack';
  timing: 'pre_launch' | 'launch_day' | 'post_launch';
  subject: string;
  content: string;
  status: 'draft' | 'approved' | 'scheduled' | 'sent';
  scheduledFor?: Date;
}

interface LaunchAnnouncement {
  id: string;
  platform: 'twitter' | 'linkedin' | 'facebook' | 'blog' | 'email' | 'slack';
  message: string;
  hashtags?: string[];
  scheduledTime: Date;
  status: 'pending' | 'scheduled' | 'published';
}

export const LaunchCommunication: React.FC = () => {
  const [templates, setTemplates] = useState<CommunicationTemplate[]>([
    {
      id: 'internal-1',
      title: 'Internal Team Launch Notification',
      audience: 'internal',
      channel: 'slack',
      timing: 'launch_day',
      subject: '🚀 We\'re Live! AmorifyAI Launch Success',
      content: `Team! 🎉

AmorifyAI is now officially LIVE! 

🎯 Launch Metrics:
- All systems green ✅
- Database performance optimal
- Security checks passed
- Payment processing active

👥 Next Steps:
- Monitor launch metrics dashboard
- Support team on standby
- Engineering team monitoring alerts
- Marketing campaign activated

Great job everyone! Let's make this launch amazing! 🚀`,
      status: 'approved'
    },
    {
      id: 'beta-1',
      title: 'Beta Users Launch Announcement',
      audience: 'beta_users',
      channel: 'email',
      timing: 'launch_day',
      subject: 'You\'re In! AmorifyAI is Now Live 💕',
      content: `Hi there!

Thanks to your amazing feedback during our beta phase, AmorifyAI is now officially live! 

🌟 What's New:
- Enhanced AI matching algorithms
- Improved user interface
- New personality types for your AI dating concierge
- Premium features now available

🎁 Beta User Exclusive:
As a thank you for your support, enjoy 50% off your first month of premium features with code: BETA50

Ready to find your perfect match? Log in now!

With love,
The AmorifyAI Team`,
      status: 'approved'
    },
    {
      id: 'public-1',
      title: 'Public Launch Press Release',
      audience: 'press',
      channel: 'email',
      timing: 'launch_day',
      subject: 'PRESS RELEASE: AmorifyAI Launches Revolutionary AI-Powered Dating Platform',
      content: `FOR IMMEDIATE RELEASE

AmorifyAI Launches Revolutionary AI-Powered Dating Platform

Revolutionary dating app combines artificial intelligence with personalized matchmaking to transform modern dating

[City, Date] - AmorifyAI, an innovative AI-powered dating platform, officially launched today, introducing a new era of personalized matchmaking that combines advanced artificial intelligence with human psychology to help users find meaningful connections.

Key Features:
• AI-powered personality matching algorithms
• Personalized dating concierge service
• Advanced compatibility analysis
• Privacy-first approach to dating

"We're not just another dating app," said [CEO Name]. "AmorifyAI represents the future of how people connect, using AI to understand compatibility at a deeper level while maintaining the human elements that make relationships special."

For more information, visit: www.amorifyai.com

Contact:
Press@amorifyai.com`,
      status: 'draft'
    }
  ]);

  const [announcements, setAnnouncements] = useState<LaunchAnnouncement[]>([
    {
      id: 'twitter-1',
      platform: 'twitter',
      message: '🚀 WE\'RE LIVE! AmorifyAI is now available! Revolutionary AI-powered dating that actually understands you. Ready to find your perfect match? #AmorifyAI #AIThatCares #DatingRevolution #LaunchDay',
      hashtags: ['AmorifyAI', 'AIThatCares', 'DatingRevolution', 'LaunchDay'],
      scheduledTime: new Date(Date.now() + 1 * 60 * 60 * 1000),
      status: 'scheduled'
    },
    {
      id: 'linkedin-1',
      platform: 'linkedin',
      message: 'Excited to announce the official launch of AmorifyAI! 🎉 After months of development and beta testing, we\'re ready to revolutionize how people find meaningful connections through AI-powered matchmaking. The future of dating is here! #TechLaunch #AIInnovation #StartupLife',
      scheduledTime: new Date(Date.now() + 2 * 60 * 60 * 1000),
      status: 'scheduled'
    }
  ]);

  const [customMessage, setCustomMessage] = useState('');
  const [selectedAudience, setSelectedAudience] = useState<CommunicationTemplate['audience']>('public');
  const [selectedChannel, setSelectedChannel] = useState<CommunicationTemplate['channel']>('email');

  const { toast } = useToast();

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to Clipboard",
      description: "Content has been copied to your clipboard.",
    });
  };

  const sendCommunication = (templateId: string) => {
    setTemplates(prev => prev.map(template => 
      template.id === templateId 
        ? { ...template, status: 'sent' as const }
        : template
    ));

    toast({
      title: "Communication Sent",
      description: "Launch communication has been sent successfully.",
    });
  };

  const scheduleAnnouncement = (announcementId: string) => {
    setAnnouncements(prev => prev.map(announcement => 
      announcement.id === announcementId 
        ? { ...announcement, status: 'scheduled' as const }
        : announcement
    ));

    toast({
      title: "Announcement Scheduled",
      description: "Social media announcement has been scheduled.",
    });
  };

  const createCustomTemplate = () => {
    if (!customMessage.trim()) {
      toast({
        title: "Missing Content",
        description: "Please enter a message.",
        variant: "destructive"
      });
      return;
    }

    const newTemplate: CommunicationTemplate = {
      id: `custom-${Date.now()}`,
      title: `Custom ${selectedAudience} message`,
      audience: selectedAudience,
      channel: selectedChannel,
      timing: 'launch_day',
      subject: 'Launch Day Communication',
      content: customMessage,
      status: 'draft'
    };

    setTemplates(prev => [...prev, newTemplate]);
    setCustomMessage('');

    toast({
      title: "Template Created",
      description: "Custom communication template has been created.",
    });
  };

  const getChannelIcon = (channel: string) => {
    switch (channel) {
      case 'email': return <Mail className="h-4 w-4" />;
      case 'slack': return <MessageSquare className="h-4 w-4" />;
      case 'social': return <Megaphone className="h-4 w-4" />;
      case 'blog': return <Globe className="h-4 w-4" />;
      case 'notification': return <Bell className="h-4 w-4" />;
      default: return <Mail className="h-4 w-4" />;
    }
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'twitter': return <Twitter className="h-4 w-4" />;
      case 'linkedin': return <Linkedin className="h-4 w-4" />;
      case 'facebook': return <Facebook className="h-4 w-4" />;
      default: return <Globe className="h-4 w-4" />;
    }
  };

  const getAudienceColor = (audience: string) => {
    switch (audience) {
      case 'internal': return 'default';
      case 'beta_users': return 'secondary';
      case 'public': return 'outline';
      case 'investors': return 'outline';
      case 'press': return 'outline';
      default: return 'outline';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sent': case 'published': return 'default';
      case 'scheduled': return 'secondary';
      case 'approved': return 'outline';
      case 'draft': case 'pending': return 'outline';
      default: return 'outline';
    }
  };

  const totalTemplates = templates.length;
  const sentCommunications = templates.filter(t => t.status === 'sent').length;
  const scheduledAnnouncements = announcements.filter(a => a.status === 'scheduled').length;

  return (
    <div className="space-y-6">
      {/* Communication Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-blue-600">{totalTemplates}</div>
            <div className="text-sm text-muted-foreground">Templates</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-green-600">{sentCommunications}</div>
            <div className="text-sm text-muted-foreground">Sent</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-orange-600">{scheduledAnnouncements}</div>
            <div className="text-sm text-muted-foreground">Scheduled</div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-purple-600">{announcements.length}</div>
            <div className="text-sm text-muted-foreground">Social Posts</div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Custom Message */}
      <Card>
        <CardHeader>
          <CardTitle>Create Custom Communication</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="text-sm font-medium">Audience</label>
              <select
                value={selectedAudience}
                onChange={(e) => setSelectedAudience(e.target.value as CommunicationTemplate['audience'])}
                className="w-full p-2 border rounded-md"
              >
                <option value="internal">Internal Team</option>
                <option value="beta_users">Beta Users</option>
                <option value="public">Public</option>
                <option value="investors">Investors</option>
                <option value="press">Press</option>
              </select>
            </div>
            
            <div>
              <label className="text-sm font-medium">Channel</label>
              <select
                value={selectedChannel}
                onChange={(e) => setSelectedChannel(e.target.value as CommunicationTemplate['channel'])}
                className="w-full p-2 border rounded-md"
              >
                <option value="email">Email</option>
                <option value="slack">Slack</option>
                <option value="social">Social Media</option>
                <option value="blog">Blog Post</option>
                <option value="notification">Push Notification</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-sm font-medium">Message</label>
            <Textarea
              value={customMessage}
              onChange={(e) => setCustomMessage(e.target.value)}
              placeholder="Enter your launch communication message..."
              rows={4}
            />
          </div>

          <Button onClick={createCustomTemplate}>
            <Plus className="h-4 w-4 mr-2" />
            Create Template
          </Button>
        </CardContent>
      </Card>

      {/* Communication Templates */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Communication Templates</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {templates.map((template) => (
              <div 
                key={template.id}
                className="p-4 border rounded-lg space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    {getChannelIcon(template.channel)}
                    <h4 className="font-medium">{template.title}</h4>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={getAudienceColor(template.audience)} className="text-xs">
                      {template.audience.replace('_', ' ')}
                    </Badge>
                    <Badge variant={getStatusColor(template.status)} className="text-xs">
                      {template.status}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="text-sm font-medium">{template.subject}</div>
                  <div className="text-sm text-muted-foreground bg-muted p-3 rounded max-h-32 overflow-y-auto">
                    {template.content}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => copyToClipboard(template.content)}
                  >
                    <Copy className="h-3 w-3 mr-1" />
                    Copy
                  </Button>
                  
                  {template.status !== 'sent' && (
                    <Button 
                      size="sm" 
                      onClick={() => sendCommunication(template.id)}
                    >
                      <Send className="h-3 w-3 mr-1" />
                      Send
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Social Media Announcements */}
        <Card>
          <CardHeader>
            <CardTitle>Social Media Announcements</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {announcements.map((announcement) => (
              <div 
                key={announcement.id}
                className="p-4 border rounded-lg space-y-3"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2">
                    {getPlatformIcon(announcement.platform)}
                    <span className="font-medium capitalize">{announcement.platform}</span>
                  </div>
                  <Badge variant={getStatusColor(announcement.status)} className="text-xs">
                    {announcement.status}
                  </Badge>
                </div>

                <div className="text-sm bg-muted p-3 rounded">
                  {announcement.message}
                </div>

                {announcement.hashtags && (
                  <div className="flex flex-wrap gap-1">
                    {announcement.hashtags.map((tag, index) => (
                      <span key={index} className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        #{tag}
                      </span>
                    ))}
                  </div>
                )}

                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>Scheduled: {announcement.scheduledTime.toLocaleString()}</span>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => copyToClipboard(announcement.message)}
                    >
                      <Copy className="h-3 w-3 mr-1" />
                      Copy
                    </Button>
                    
                    {announcement.status === 'pending' && (
                      <Button 
                        size="sm" 
                        onClick={() => scheduleAnnouncement(announcement.id)}
                      >
                        <Clock className="h-3 w-3 mr-1" />
                        Schedule
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};