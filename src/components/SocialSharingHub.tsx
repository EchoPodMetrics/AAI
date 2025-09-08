import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Share2, 
  Facebook, 
  Twitter, 
  Instagram, 
  Linkedin,
  Copy,
  Download,
  Heart,
  Users,
  TrendingUp,
  MessageCircle,
  ExternalLink,
  Check,
  Sparkles
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface SocialTemplate {
  id: string;
  platform: string;
  title: string;
  description: string;
  template: string;
  hashtags: string[];
  image?: string;
}

interface ShareStats {
  platform: string;
  shares: number;
  engagement: number;
  conversions: number;
}

export const SocialSharingHub: React.FC = () => {
  const { toast } = useToast();
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [customMessage, setCustomMessage] = useState('');
  const [referralCode] = useState('LOVE2024');

  const socialTemplates: SocialTemplate[] = [
    {
      id: 'facebook-launch',
      platform: 'Facebook',
      title: 'Launch Announcement',
      description: 'Announce AmorifyAI launch to your network',
      template: '🚀 Exciting news! AmorifyAI is now live - the future of authentic dating is here! 💕\n\nUsing advanced AI to create meaningful connections while protecting your privacy. No more endless swiping, just genuine matches based on deep compatibility.\n\n✨ Anonymous browsing until you choose to reveal\n🤖 AI-powered conversation starters\n💯 Human photo verification for authenticity\n\nJoin me and thousands finding real love: [LINK]\n\n#AmorifyAI #DatingRevolution #FindLove #AI #Privacy',
      hashtags: ['#AmorifyAI', '#DatingApp', '#FindLove', '#AI', '#Privacy'],
      image: '/hero-connection.jpg'
    },
    {
      id: 'twitter-features',
      platform: 'Twitter',
      title: 'Feature Highlight',
      description: 'Highlight key features in a tweet',
      template: '🔥 AmorifyAI just changed the dating game forever!\n\n✨ Anonymous until YOU decide to reveal\n🤖 AI finds your perfect match\n💬 Conversation starters that actually work\n🛡️ No fake profiles with human verification\n\nStop swiping, start connecting: [LINK]\n\n#DatingRevolution #AmorifyAI #TechForLove',
      hashtags: ['#AmorifyAI', '#DatingRevolution', '#TechForLove'],
      image: '/hero-pink.jpg'
    },
    {
      id: 'instagram-story',
      platform: 'Instagram',
      title: 'Success Story',
      description: 'Share your dating success',
      template: '💕 Found my person on @AmorifyAI and I couldn\'t be happier!\n\nThe AI actually understood what I was looking for and connected me with someone who shares my values and dreams. No more random matches - just quality connections.\n\n6 months later and we\'re planning our future together! 🥰\n\nIf you\'re tired of superficial dating apps, give AmorifyAI a try. Link in bio!\n\n#LoveStory #AmorifyAI #RealLove #DatingSuccess #AIMatching',
      hashtags: ['#LoveStory', '#AmorifyAI', '#RealLove', '#DatingSuccess'],
      image: '/hero-connection.jpg'
    },
    {
      id: 'linkedin-professional',
      platform: 'LinkedIn',
      title: 'Professional Network',
      description: 'Share with professional network',
      template: '🚀 Thrilled to share that AmorifyAI has officially launched!\n\nAs someone who values authentic connections, I\'m impressed by their approach to modern dating:\n\n• Privacy-first design with anonymous browsing\n• AI-powered compatibility matching\n• Focus on meaningful conversations over superficial metrics\n• Comprehensive safety measures\n\nThe intersection of AI and human connection is fascinating, and AmorifyAI is setting new standards for digital relationship platforms.\n\nCongratulations to the team on this milestone! 🎉\n\n#Innovation #AI #TechStartup #DigitalTransformation #Relationships',
      hashtags: ['#Innovation', '#AI', '#TechStartup', '#AmorifyAI'],
      image: '/hero-bg.jpg'
    }
  ];

  const shareStats: ShareStats[] = [
    { platform: 'Facebook', shares: 1247, engagement: 8.3, conversions: 156 },
    { platform: 'Twitter', shares: 892, engagement: 12.1, conversions: 89 },
    { platform: 'Instagram', shares: 2156, engagement: 15.7, conversions: 203 },
    { platform: 'LinkedIn', shares: 445, engagement: 6.2, conversions: 67 }
  ];

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast({
        title: "Copied to Clipboard! 📋",
        description: "Share text has been copied to your clipboard",
      });
    } catch (error) {
      console.error('Failed to copy:', error);
      toast({
        title: "Copy Failed",
        description: "Unable to copy to clipboard",
        variant: "destructive"
      });
    }
  };

  const generateReferralLink = () => {
    const baseUrl = window.location.origin;
    return `${baseUrl}/?ref=${referralCode}`;
  };

  const shareToSocial = (platform: string, template: SocialTemplate) => {
    const referralLink = generateReferralLink();
    const text = template.template.replace('[LINK]', referralLink);
    
    let shareUrl = '';
    
    switch (platform.toLowerCase()) {
      case 'facebook':
        shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(referralLink)}&quote=${encodeURIComponent(text)}`;
        break;
      case 'twitter':
        shareUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`;
        break;
      case 'linkedin':
        shareUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(referralLink)}&summary=${encodeURIComponent(text)}`;
        break;
      default:
        copyToClipboard(text);
        return;
    }
    
    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=400');
      toast({
        title: `Shared to ${platform}! 🚀`,
        description: "Thank you for helping spread the word about AmorifyAI!",
      });
    }
  };

  const downloadShareGraphic = (template: SocialTemplate) => {
    toast({
      title: "Download Started 📥",
      description: `Downloading ${template.platform} share graphic...`,
    });
    // In a real implementation, this would generate and download a custom graphic
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'facebook': return <Facebook className="h-5 w-5" />;
      case 'twitter': return <Twitter className="h-5 w-5" />;
      case 'instagram': return <Instagram className="h-5 w-5" />;
      case 'linkedin': return <Linkedin className="h-5 w-5" />;
      default: return <Share2 className="h-5 w-5" />;
    }
  };

  const getPlatformColor = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'facebook': return 'text-blue-600 bg-blue-50 hover:bg-blue-100';
      case 'twitter': return 'text-sky-600 bg-sky-50 hover:bg-sky-100';
      case 'instagram': return 'text-pink-600 bg-pink-50 hover:bg-pink-100';
      case 'linkedin': return 'text-blue-700 bg-blue-50 hover:bg-blue-100';
      default: return 'text-gray-600 bg-gray-50 hover:bg-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Social Media Sharing Hub</h1>
        <p className="text-muted-foreground">
          Help spread the word about AmorifyAI and earn rewards for successful referrals
        </p>
      </div>

      {/* Referral Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Your Referral Impact
          </CardTitle>
          <CardDescription>
            Track your social sharing performance and referral rewards
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">47</div>
              <div className="text-sm text-muted-foreground">Total Referrals</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">$235</div>
              <div className="text-sm text-muted-foreground">Earned Rewards</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">12.3%</div>
              <div className="text-sm text-muted-foreground">Conversion Rate</div>
            </div>
            <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-yellow-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">3,421</div>
              <div className="text-sm text-muted-foreground">Social Reach</div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="templates" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="templates">Share Templates</TabsTrigger>
          <TabsTrigger value="custom">Custom Message</TabsTrigger>
          <TabsTrigger value="analytics">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="templates" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {socialTemplates.map((template) => (
              <Card key={template.id}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {getPlatformIcon(template.platform)}
                    {template.title}
                  </CardTitle>
                  <CardDescription>{template.description}</CardDescription>
                  <div className="flex flex-wrap gap-1">
                    {template.hashtags.map((hashtag, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {hashtag}
                      </Badge>
                    ))}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="p-3 bg-muted rounded-lg text-sm">
                    {template.template.substring(0, 150)}...
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      onClick={() => shareToSocial(template.platform, template)}
                      className={getPlatformColor(template.platform)}
                      variant="outline"
                    >
                      <ExternalLink className="h-4 w-4 mr-1" />
                      Share to {template.platform}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => copyToClipboard(template.template.replace('[LINK]', generateReferralLink()))}
                    >
                      <Copy className="h-4 w-4 mr-1" />
                      Copy Text
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => downloadShareGraphic(template)}
                    >
                      <Download className="h-4 w-4 mr-1" />
                      Graphic
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="custom" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                Create Custom Share Message
              </CardTitle>
              <CardDescription>
                Craft your own personalized message to share AmorifyAI
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Your Referral Link</label>
                <div className="flex gap-2">
                  <Input 
                    value={generateReferralLink()} 
                    readOnly 
                    className="bg-muted"
                  />
                  <Button 
                    variant="outline" 
                    onClick={() => copyToClipboard(generateReferralLink())}
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Custom Message</label>
                <Textarea
                  placeholder="Write your own message about AmorifyAI..."
                  value={customMessage}
                  onChange={(e) => setCustomMessage(e.target.value)}
                  rows={6}
                />
                <div className="text-xs text-muted-foreground">
                  {customMessage.length}/500 characters
                </div>
              </div>

              <div className="flex gap-2">
                <Button 
                  onClick={() => copyToClipboard(`${customMessage}\n\n${generateReferralLink()}`)}
                  disabled={!customMessage}
                >
                  <Copy className="h-4 w-4 mr-2" />
                  Copy Message & Link
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => {
                    const text = `${customMessage}\n\n${generateReferralLink()}`;
                    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank');
                  }}
                  disabled={!customMessage}
                >
                  <Twitter className="h-4 w-4 mr-2" />
                  Tweet
                </Button>
              </div>
            </CardContent>
          </Card>

          <Alert>
            <Heart className="h-4 w-4" />
            <AlertDescription>
              Earn $5 for every successful referral who creates a verified profile and $25 for each subscription!
              Share authentically and help others find meaningful connections.
            </AlertDescription>
          </Alert>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Social Media Performance
              </CardTitle>
              <CardDescription>
                Track how your shares are performing across platforms
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {shareStats.map((stat) => (
                  <div key={stat.platform} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {getPlatformIcon(stat.platform)}
                      <div>
                        <div className="font-medium">{stat.platform}</div>
                        <div className="text-sm text-muted-foreground">
                          {stat.engagement}% engagement rate
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <div className="font-medium">{stat.shares.toLocaleString()} shares</div>
                      <div className="text-sm text-green-600">{stat.conversions} conversions</div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                Top Performing Content
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="p-3 bg-green-50 border border-green-200 rounded-lg">
                <div className="flex justify-between items-start mb-2">
                  <Badge className="bg-green-100 text-green-700">Best Performing</Badge>
                  <span className="text-sm text-green-600">23 conversions</span>
                </div>
                <p className="text-sm">"Found my person on AmorifyAI" success story</p>
              </div>

              <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex justify-between items-start mb-2">
                  <Badge className="bg-blue-100 text-blue-700">High Engagement</Badge>
                  <span className="text-sm text-blue-600">18.4% rate</span>
                </div>
                <p className="text-sm">AI features highlight on Twitter</p>
              </div>

              <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                <div className="flex justify-between items-start mb-2">
                  <Badge className="bg-purple-100 text-purple-700">Most Shared</Badge>
                  <span className="text-sm text-purple-600">456 shares</span>
                </div>
                <p className="text-sm">Launch announcement on Facebook</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};