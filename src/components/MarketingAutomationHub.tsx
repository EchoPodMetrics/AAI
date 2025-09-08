import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { useToast } from '@/hooks/use-toast';
import { 
  Mail, 
  Send, 
  Users, 
  TrendingUp,
  Calendar,
  Target,
  BarChart3,
  Bell,
  Megaphone,
  Zap,
  Eye,
  MousePointer,
  Share2,
  Instagram,
  Facebook,
  Twitter,
  Linkedin,
  Youtube
} from 'lucide-react';

interface EmailCampaign {
  id: string;
  name: string;
  type: 'welcome' | 'retention' | 'winback' | 'promotional';
  status: 'draft' | 'active' | 'paused' | 'completed';
  subject: string;
  recipients: number;
  openRate: number;
  clickRate: number;
  conversionRate: number;
  scheduledDate: string;
}

interface AutomationWorkflow {
  id: string;
  name: string;
  trigger: string;
  actions: string[];
  enabled: boolean;
  participants: number;
  conversionRate: number;
  lastTriggered: string;
}

interface SocialCampaign {
  id: string;
  name: string;
  platform: string;
  type: 'organic' | 'paid';
  status: 'active' | 'paused' | 'completed';
  reach: number;
  engagement: number;
  clicks: number;
  conversions: number;
  budget: number;
  spend: number;
}

export const MarketingAutomationHub: React.FC = () => {
  const [selectedCampaignType, setSelectedCampaignType] = useState('email');
  const { toast } = useToast();

  // Mock data
  const emailCampaigns: EmailCampaign[] = [
    {
      id: '1',
      name: 'Welcome Series',
      type: 'welcome',
      status: 'active',
      subject: 'Welcome to AmorifyAI - Find Your Perfect Match!',
      recipients: 1247,
      openRate: 68.5,
      clickRate: 23.2,
      conversionRate: 12.8,
      scheduledDate: '2024-01-15T09:00:00Z'
    },
    {
      id: '2',
      name: 'Valentine\'s Day Special',
      type: 'promotional',
      status: 'active',
      subject: '💕 Find Love This Valentine\'s Day - 50% Off Premium!',
      recipients: 5678,
      openRate: 72.1,
      clickRate: 18.9,
      conversionRate: 8.4,
      scheduledDate: '2024-02-10T10:00:00Z'
    },
    {
      id: '3',
      name: 'Re-engagement Campaign',
      type: 'winback',
      status: 'completed',
      subject: 'We Miss You! Come Back and Find Love',
      recipients: 2341,
      openRate: 45.2,
      clickRate: 15.6,
      conversionRate: 6.7,
      scheduledDate: '2024-01-05T14:00:00Z'
    }
  ];

  const automationWorkflows: AutomationWorkflow[] = [
    {
      id: '1',
      name: 'New User Onboarding',
      trigger: 'User Registration',
      actions: ['Send Welcome Email', 'Profile Completion Reminder', 'First Match Notification'],
      enabled: true,
      participants: 2567,
      conversionRate: 78.5,
      lastTriggered: '2024-01-15T16:30:00Z'
    },
    {
      id: '2',
      name: 'Inactive User Re-engagement',
      trigger: '7 Days No Activity',
      actions: ['Send Re-engagement Email', 'Push Notification', 'Special Offer'],
      enabled: true,
      participants: 891,
      conversionRate: 34.2,
      lastTriggered: '2024-01-15T12:15:00Z'
    },
    {
      id: '3',
      name: 'Premium Upsell Sequence',
      trigger: 'Profile 80% Complete',
      actions: ['Premium Benefits Email', 'Feature Demo', 'Limited Time Offer'],
      enabled: false,
      participants: 456,
      conversionRate: 18.9,
      lastTriggered: '2024-01-14T09:45:00Z'
    }
  ];

  const socialCampaigns: SocialCampaign[] = [
    {
      id: '1',
      name: 'Success Stories Campaign',
      platform: 'Instagram',
      type: 'organic',
      status: 'active',
      reach: 125000,
      engagement: 8500,
      clicks: 2100,
      conversions: 89,
      budget: 0,
      spend: 0
    },
    {
      id: '2',
      name: 'Valentine\'s Day Ads',
      platform: 'Facebook',
      type: 'paid',
      status: 'active',
      reach: 450000,
      engagement: 12000,
      clicks: 5600,
      conversions: 234,
      budget: 5000,
      spend: 3200
    },
    {
      id: '3',
      name: 'Dating Tips Series',
      platform: 'TikTok',
      type: 'organic',
      status: 'active',
      reach: 89000,
      engagement: 15600,
      clicks: 3400,
      conversions: 156,
      budget: 0,
      spend: 0
    }
  ];

  const handleCreateCampaign = () => {
    toast({
      title: "Campaign Created",
      description: "Your new marketing campaign has been created successfully."
    });
  };

  const handleToggleWorkflow = (id: string) => {
    toast({
      title: "Workflow Updated",
      description: "Automation workflow has been toggled successfully."
    });
  };

  const getCampaignTypeColor = (type: string) => {
    switch (type) {
      case 'welcome': return 'bg-blue-500 text-white';
      case 'retention': return 'bg-green-500 text-white';
      case 'winback': return 'bg-orange-500 text-white';
      case 'promotional': return 'bg-purple-500 text-white';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'paused': return 'bg-yellow-100 text-yellow-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'completed': return 'bg-blue-100 text-blue-800';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'instagram': return <Instagram className="h-4 w-4" />;
      case 'facebook': return <Facebook className="h-4 w-4" />;
      case 'twitter': return <Twitter className="h-4 w-4" />;
      case 'linkedin': return <Linkedin className="h-4 w-4" />;
      case 'youtube': return <Youtube className="h-4 w-4" />;
      case 'tiktok': return <Share2 className="h-4 w-4" />;
      default: return <Share2 className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Marketing Automation Hub</h1>
          <p className="text-muted-foreground">
            Automate marketing campaigns and boost user acquisition
          </p>
        </div>
        <Button onClick={handleCreateCampaign}>
          <Zap className="h-4 w-4 mr-2" />
          Create Campaign
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Mail className="h-5 w-5 text-blue-500" />
              <div>
                <div className="text-2xl font-bold">9,266</div>
                <div className="text-sm text-muted-foreground">Emails Sent</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Eye className="h-5 w-5 text-green-500" />
              <div>
                <div className="text-2xl font-bold">62.8%</div>
                <div className="text-sm text-muted-foreground">Open Rate</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <MousePointer className="h-5 w-5 text-purple-500" />
              <div>
                <div className="text-2xl font-bold">19.2%</div>
                <div className="text-sm text-muted-foreground">Click Rate</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-orange-500" />
              <div>
                <div className="text-2xl font-bold">9.3%</div>
                <div className="text-sm text-muted-foreground">Conversion Rate</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="email" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="email">Email Campaigns</TabsTrigger>
          <TabsTrigger value="automation">Automation</TabsTrigger>
          <TabsTrigger value="social">Social Media</TabsTrigger>
          <TabsTrigger value="analytics">Campaign Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="email" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Email Campaigns</CardTitle>
                  <CardDescription>
                    Manage your email marketing campaigns
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {emailCampaigns.map((campaign) => (
                      <div key={campaign.id} className="p-4 border rounded-lg">
                        <div className="flex items-start justify-between mb-3">
                          <div className="space-y-2">
                            <div className="flex items-center space-x-2">
                              <h3 className="font-semibold">{campaign.name}</h3>
                              <Badge className={getCampaignTypeColor(campaign.type)}>
                                {campaign.type}
                              </Badge>
                              <Badge className={getStatusColor(campaign.status)}>
                                {campaign.status}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {campaign.subject}
                            </p>
                            <div className="text-sm text-muted-foreground">
                              Scheduled: {new Date(campaign.scheduledDate).toLocaleString()}
                            </div>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-4 gap-4 text-sm">
                          <div>
                            <div className="text-muted-foreground">Recipients</div>
                            <div className="font-semibold">{campaign.recipients.toLocaleString()}</div>
                          </div>
                          <div>
                            <div className="text-muted-foreground">Open Rate</div>
                            <div className="font-semibold">{campaign.openRate}%</div>
                          </div>
                          <div>
                            <div className="text-muted-foreground">Click Rate</div>
                            <div className="font-semibold">{campaign.clickRate}%</div>
                          </div>
                          <div>
                            <div className="text-muted-foreground">Conversions</div>
                            <div className="font-semibold">{campaign.conversionRate}%</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            <div>
              <Card>
                <CardHeader>
                  <CardTitle>Create New Campaign</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Campaign Name</label>
                    <Input placeholder="Enter campaign name" />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Campaign Type</label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="welcome">Welcome Series</SelectItem>
                        <SelectItem value="retention">Retention</SelectItem>
                        <SelectItem value="winback">Win-back</SelectItem>
                        <SelectItem value="promotional">Promotional</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Subject Line</label>
                    <Input placeholder="Email subject line" />
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Target Audience</label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select audience" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Users</SelectItem>
                        <SelectItem value="new">New Users</SelectItem>
                        <SelectItem value="active">Active Users</SelectItem>
                        <SelectItem value="inactive">Inactive Users</SelectItem>
                        <SelectItem value="premium">Premium Users</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium">Email Content</label>
                    <Textarea 
                      placeholder="Write your email content here..." 
                      rows={4}
                    />
                  </div>

                  <Button className="w-full">
                    <Send className="h-4 w-4 mr-2" />
                    Create Campaign
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="automation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Marketing Automation Workflows</CardTitle>
              <CardDescription>
                Automated sequences triggered by user behavior
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {automationWorkflows.map((workflow) => (
                  <div key={workflow.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="space-y-2">
                      <div className="flex items-center space-x-2">
                        <h3 className="font-semibold">{workflow.name}</h3>
                        <Badge variant="outline">
                          {workflow.participants.toLocaleString()} participants
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        <strong>Trigger:</strong> {workflow.trigger}
                      </p>
                      <div className="text-sm text-muted-foreground">
                        <strong>Actions:</strong> {workflow.actions.join(' → ')}
                      </div>
                      <div className="flex items-center space-x-4 text-sm">
                        <span>Conversion Rate: <strong>{workflow.conversionRate}%</strong></span>
                        <span>Last Triggered: {new Date(workflow.lastTriggered).toLocaleString()}</span>
                      </div>
                    </div>
                    <Switch
                      checked={workflow.enabled}
                      onCheckedChange={() => handleToggleWorkflow(workflow.id)}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="social" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Social Media Campaigns</CardTitle>
              <CardDescription>
                Track and manage social media marketing efforts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {socialCampaigns.map((campaign) => (
                  <div key={campaign.id} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between mb-3">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          {getPlatformIcon(campaign.platform)}
                          <h3 className="font-semibold">{campaign.name}</h3>
                          <Badge variant={campaign.type === 'paid' ? 'default' : 'secondary'}>
                            {campaign.type}
                          </Badge>
                          <Badge className={getStatusColor(campaign.status)}>
                            {campaign.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Platform: {campaign.platform}
                        </p>
                      </div>
                      {campaign.type === 'paid' && (
                        <div className="text-right">
                          <div className="text-sm text-muted-foreground">Spend</div>
                          <div className="font-bold">
                            ${campaign.spend.toLocaleString()} / ${campaign.budget.toLocaleString()}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-4 gap-4 text-sm">
                      <div>
                        <div className="text-muted-foreground">Reach</div>
                        <div className="font-semibold">{campaign.reach.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Engagement</div>
                        <div className="font-semibold">{campaign.engagement.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Clicks</div>
                        <div className="font-semibold">{campaign.clicks.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Conversions</div>
                        <div className="font-semibold">{campaign.conversions}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <BarChart3 className="h-5 w-5 text-blue-500" />
                  <h3 className="font-semibold">Email Performance</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Total Sent:</span>
                    <span className="font-semibold">9,266</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Delivered:</span>
                    <span className="text-green-600 font-semibold">98.5%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Bounce Rate:</span>
                    <span className="text-red-600 font-semibold">1.5%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Users className="h-5 w-5 text-green-500" />
                  <h3 className="font-semibold">Audience Growth</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>New Subscribers:</span>
                    <span className="font-semibold">456 this week</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Growth Rate:</span>
                    <span className="text-green-600 font-semibold">+12.3%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Unsubscribes:</span>
                    <span className="font-semibold">23 this week</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Target className="h-5 w-5 text-purple-500" />
                  <h3 className="font-semibold">Conversion Funnel</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Email Opens:</span>
                    <span className="font-semibold">5,821</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Link Clicks:</span>
                    <span className="font-semibold">1,779</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Conversions:</span>
                    <span className="text-green-600 font-semibold">862</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Calendar className="h-5 w-5 text-orange-500" />
                  <h3 className="font-semibold">Campaign ROI</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Total Spend:</span>
                    <span className="font-semibold">$3,200</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Revenue Generated:</span>
                    <span className="text-green-600 font-semibold">$12,850</span>
                  </div>
                  <div className="flex justify-between">
                    <span>ROI:</span>
                    <span className="text-green-600 font-semibold">301%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Megaphone className="h-5 w-5 text-pink-500" />
                  <h3 className="font-semibold">Social Media ROI</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Total Reach:</span>
                    <span className="font-semibold">664k</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Engagement Rate:</span>
                    <span className="text-green-600 font-semibold">5.4%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Cost per Click:</span>
                    <span className="font-semibold">$0.57</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Bell className="h-5 w-5 text-teal-500" />
                  <h3 className="font-semibold">Push Notifications</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Sent Today:</span>
                    <span className="font-semibold">3,456</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Open Rate:</span>
                    <span className="text-green-600 font-semibold">34.2%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Click Rate:</span>
                    <span className="font-semibold">12.8%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};