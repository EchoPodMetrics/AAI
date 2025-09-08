import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Headphones, 
  Users, 
  Clock, 
  MessageSquare, 
  Phone, 
  Mail, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle,
  BookOpen,
  Video,
  Globe,
  Shield,
  Zap,
  TrendingUp,
  Eye,
  Target,
  RefreshCw,
  Calendar,
  Activity,
  FileText,
  Star,
  ThumbsUp,
  Settings
} from "lucide-react";

interface SupportAgent {
  id: string;
  name: string;
  role: 'tier1' | 'tier2' | 'tier3' | 'specialist' | 'supervisor';
  status: 'available' | 'busy' | 'break' | 'offline';
  languages: string[];
  specialties: string[];
  activeChats: number;
  maxChats: number;
  avgResponseTime: number;
  customerRating: number;
  ticketsResolved: number;
  shiftStart: string;
  shiftEnd: string;
  timezone: string;
}

interface SupportChannel {
  type: 'live_chat' | 'email' | 'phone' | 'video' | 'social_media' | 'help_center';
  status: 'active' | 'limited' | 'down' | 'maintenance';
  availability: string;
  avgResponseTime: number;
  volume: number;
  satisfaction: number;
  languages: string[];
  staffed: boolean;
}

interface KnowledgeBase {
  category: string;
  articles: number;
  views: number;
  lastUpdated: string;
  completeness: number;
  accuracy: number;
  languages: string[];
  status: 'complete' | 'in_progress' | 'needs_review' | 'outdated';
}

interface EscalationPath {
  level: number;
  title: string;
  description: string;
  triggerConditions: string[];
  responseTime: string;
  assignedTeam: string;
  contactInfo: string;
  availability: string;
}

interface SupportMetric {
  name: string;
  current: number;
  target: number;
  unit: string;
  trend: 'improving' | 'stable' | 'declining';
  status: 'excellent' | 'good' | 'warning' | 'critical';
  period: string;
}

export function LaunchSupport() {
  const [agents, setAgents] = useState<SupportAgent[]>([
    {
      id: '1',
      name: 'Sarah Johnson',
      role: 'tier1',
      status: 'available',
      languages: ['English', 'Spanish'],
      specialties: ['Account Issues', 'Billing'],
      activeChats: 3,
      maxChats: 5,
      avgResponseTime: 45,
      customerRating: 4.8,
      ticketsResolved: 234,
      shiftStart: '09:00',
      shiftEnd: '17:00',
      timezone: 'EST'
    },
    {
      id: '2',
      name: 'Michael Chen',
      role: 'tier2',
      status: 'busy',
      languages: ['English', 'Mandarin'],
      specialties: ['Technical Issues', 'App Bugs'],
      activeChats: 4,
      maxChats: 4,
      avgResponseTime: 62,
      customerRating: 4.9,
      ticketsResolved: 189,
      shiftStart: '13:00',
      shiftEnd: '21:00',
      timezone: 'PST'
    },
    {
      id: '3',
      name: 'Emma Rodriguez',
      role: 'specialist',
      status: 'available',
      languages: ['English', 'Spanish', 'Portuguese'],
      specialties: ['Privacy & Safety', 'Legal Compliance'],
      activeChats: 2,
      maxChats: 3,
      avgResponseTime: 38,
      customerRating: 4.9,
      ticketsResolved: 156,
      shiftStart: '08:00',
      shiftEnd: '16:00',
      timezone: 'EST'
    },
    {
      id: '4',
      name: 'Alex Kumar',
      role: 'tier3',
      status: 'available',
      languages: ['English', 'Hindi'],
      specialties: ['Premium Features', 'Matching Algorithm'],
      activeChats: 1,
      maxChats: 2,
      avgResponseTime: 28,
      customerRating: 4.7,
      ticketsResolved: 98,
      shiftStart: '22:00',
      shiftEnd: '06:00',
      timezone: 'IST'
    },
    {
      id: '5',
      name: 'Sophie Laurent',
      role: 'supervisor',
      status: 'available',
      languages: ['English', 'French', 'German'],
      specialties: ['Escalations', 'VIP Support'],
      activeChats: 0,
      maxChats: 2,
      avgResponseTime: 35,
      customerRating: 4.8,
      ticketsResolved: 67,
      shiftStart: '06:00',
      shiftEnd: '14:00',
      timezone: 'CET'
    }
  ]);

  const [channels, setChannels] = useState<SupportChannel[]>([
    {
      type: 'live_chat',
      status: 'active',
      availability: '24/7',
      avgResponseTime: 45,
      volume: 387,
      satisfaction: 4.6,
      languages: ['English', 'Spanish', 'French', 'German', 'Portuguese'],
      staffed: true
    },
    {
      type: 'email',
      status: 'active',
      availability: '24/7',
      avgResponseTime: 240,
      volume: 156,
      satisfaction: 4.4,
      languages: ['English', 'Spanish', 'French', 'German', 'Portuguese', 'Mandarin', 'Japanese'],
      staffed: true
    },
    {
      type: 'phone',
      status: 'limited',
      availability: 'Business Hours',
      avgResponseTime: 90,
      volume: 89,
      satisfaction: 4.7,
      languages: ['English', 'Spanish'],
      staffed: true
    },
    {
      type: 'video',
      status: 'active',
      availability: 'By Appointment',
      avgResponseTime: 180,
      volume: 23,
      satisfaction: 4.9,
      languages: ['English', 'ASL'],
      staffed: true
    },
    {
      type: 'social_media',
      status: 'active',
      availability: 'Business Hours',
      avgResponseTime: 65,
      volume: 45,
      satisfaction: 4.2,
      languages: ['English', 'Spanish', 'French'],
      staffed: true
    },
    {
      type: 'help_center',
      status: 'active',
      availability: '24/7 Self-Service',
      avgResponseTime: 0,
      volume: 2847,
      satisfaction: 4.3,
      languages: ['English', 'Spanish', 'French', 'German', 'Portuguese', 'Mandarin', 'Japanese', 'Hindi'],
      staffed: false
    }
  ]);

  const [knowledgeBase, setKnowledgeBase] = useState<KnowledgeBase[]>([
    {
      category: 'Getting Started',
      articles: 15,
      views: 12450,
      lastUpdated: '2024-01-28',
      completeness: 95,
      accuracy: 98,
      languages: ['English', 'Spanish', 'French'],
      status: 'complete'
    },
    {
      category: 'Account Management',
      articles: 23,
      views: 8930,
      lastUpdated: '2024-01-30',
      completeness: 92,
      accuracy: 96,
      languages: ['English', 'Spanish', 'French', 'German'],
      status: 'complete'
    },
    {
      category: 'Privacy & Safety',
      articles: 18,
      views: 6720,
      lastUpdated: '2024-02-01',
      completeness: 98,
      accuracy: 99,
      languages: ['English', 'Spanish', 'French', 'German', 'Portuguese'],
      status: 'complete'
    },
    {
      category: 'Premium Features',
      articles: 12,
      views: 4560,
      lastUpdated: '2024-01-25',
      completeness: 87,
      accuracy: 94,
      languages: ['English', 'Spanish'],
      status: 'in_progress'
    },
    {
      category: 'Technical Troubleshooting',
      articles: 28,
      views: 9870,
      lastUpdated: '2024-01-29',
      completeness: 89,
      accuracy: 92,
      languages: ['English', 'Spanish', 'French'],
      status: 'needs_review'
    },
    {
      category: 'Accessibility Features',
      articles: 8,
      views: 2340,
      lastUpdated: '2024-01-20',
      completeness: 78,
      accuracy: 88,
      languages: ['English'],
      status: 'in_progress'
    }
  ]);

  const [escalationPaths, setEscalationPaths] = useState<EscalationPath[]>([
    {
      level: 1,
      title: 'Tier 1 Support',
      description: 'First line support for general inquiries and basic issues',
      triggerConditions: ['Initial contact', 'Account questions', 'Basic technical issues'],
      responseTime: '< 2 minutes',
      assignedTeam: 'Customer Success Team',
      contactInfo: 'Live chat, Email',
      availability: '24/7'
    },
    {
      level: 2,
      title: 'Tier 2 Technical Support',
      description: 'Advanced technical issues and complex account problems',
      triggerConditions: ['Tier 1 escalation', 'App crashes', 'Payment issues', 'Data problems'],
      responseTime: '< 15 minutes',
      assignedTeam: 'Technical Support Team',
      contactInfo: 'Phone, Video call',
      availability: '16 hours/day'
    },
    {
      level: 3,
      title: 'Tier 3 Specialist Support',
      description: 'Complex technical issues requiring developer input',
      triggerConditions: ['Tier 2 escalation', 'System bugs', 'Integration issues'],
      responseTime: '< 1 hour',
      assignedTeam: 'Engineering Team',
      contactInfo: 'Internal escalation',
      availability: 'Business hours'
    },
    {
      level: 4,
      title: 'Legal & Compliance',
      description: 'Privacy, safety, legal, and compliance matters',
      triggerConditions: ['Safety reports', 'Privacy concerns', 'Legal requests', 'GDPR requests'],
      responseTime: '< 2 hours',
      assignedTeam: 'Legal & Compliance Team',
      contactInfo: 'Secure email, Phone',
      availability: 'Business hours'
    },
    {
      level: 5,
      title: 'Executive Escalation',
      description: 'High-priority issues requiring executive attention',
      triggerConditions: ['Media attention', 'VIP customers', 'Critical business impact'],
      responseTime: '< 30 minutes',
      assignedTeam: 'Executive Team',
      contactInfo: 'Direct contact',
      availability: 'On-call 24/7'
    }
  ]);

  const [metrics, setMetrics] = useState<SupportMetric[]>([
    {
      name: 'First Response Time',
      current: 45,
      target: 60,
      unit: 'seconds',
      trend: 'improving',
      status: 'excellent',
      period: 'Last 24h'
    },
    {
      name: 'Resolution Time',
      current: 18,
      target: 24,
      unit: 'hours',
      trend: 'stable',
      status: 'good',
      period: 'Last 7 days'
    },
    {
      name: 'Customer Satisfaction',
      current: 4.6,
      target: 4.5,
      unit: '/5.0',
      trend: 'improving',
      status: 'excellent',
      period: 'Last 30 days'
    },
    {
      name: 'First Contact Resolution',
      current: 78,
      target: 80,
      unit: '%',
      trend: 'improving',
      status: 'good',
      period: 'Last 7 days'
    },
    {
      name: 'Agent Utilization',
      current: 85,
      target: 90,
      unit: '%',
      trend: 'stable',
      status: 'good',
      period: 'Current shift'
    },
    {
      name: 'Ticket Backlog',
      current: 23,
      target: 50,
      unit: 'tickets',
      trend: 'declining',
      status: 'excellent',
      period: 'Current'
    }
  ]);

  const [isAssessing, setIsAssessing] = useState(false);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'available':
      case 'active':
      case 'complete':
      case 'excellent':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'busy':
      case 'limited':
      case 'in_progress':
      case 'needs_review':
      case 'good':
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'offline':
      case 'down':
      case 'outdated':
      case 'critical':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'break':
      case 'maintenance':
        return <Clock className="w-4 h-4 text-blue-500" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
      case 'active':
      case 'complete':
      case 'excellent':
        return 'bg-green-500/10 text-green-700 border-green-200';
      case 'busy':
      case 'limited':
      case 'in_progress':
      case 'needs_review':
      case 'good':
      case 'warning':
        return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
      case 'offline':
      case 'down':
      case 'outdated':
      case 'critical':
        return 'bg-red-500/10 text-red-700 border-red-200';
      case 'break':
      case 'maintenance':
        return 'bg-blue-500/10 text-blue-700 border-blue-200';
      default:
        return 'bg-gray-500/10 text-gray-700 border-gray-200';
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'tier1':
        return <Users className="w-4 h-4" />;
      case 'tier2':
        return <Settings className="w-4 h-4" />;
      case 'tier3':
        return <Zap className="w-4 h-4" />;
      case 'specialist':
        return <Shield className="w-4 h-4" />;
      case 'supervisor':
        return <Target className="w-4 h-4" />;
      default:
        return <Users className="w-4 h-4" />;
    }
  };

  const getChannelIcon = (type: string) => {
    switch (type) {
      case 'live_chat':
        return <MessageSquare className="w-4 h-4" />;
      case 'email':
        return <Mail className="w-4 h-4" />;
      case 'phone':
        return <Phone className="w-4 h-4" />;
      case 'video':
        return <Video className="w-4 h-4" />;
      case 'social_media':
        return <Globe className="w-4 h-4" />;
      case 'help_center':
        return <BookOpen className="w-4 h-4" />;
      default:
        return <Headphones className="w-4 h-4" />;
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving':
        return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'declining':
        return <TrendingUp className="w-4 h-4 text-red-500 rotate-180" />;
      case 'stable':
        return <Activity className="w-4 h-4 text-blue-500" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const runSupportAssessment = async () => {
    setIsAssessing(true);
    await new Promise(resolve => setTimeout(resolve, 3000));
    setIsAssessing(false);
  };

  const getAvailableAgents = () => {
    return agents.filter(agent => agent.status === 'available').length;
  };

  const getActiveChannels = () => {
    return channels.filter(channel => channel.status === 'active').length;
  };

  const getOverallSatisfaction = () => {
    const totalSatisfaction = channels.reduce((sum, channel) => sum + channel.satisfaction, 0);
    return (totalSatisfaction / channels.length).toFixed(1);
  };

  const getAvgResponseTime = () => {
    const activeChatChannels = channels.filter(c => c.type === 'live_chat');
    return activeChatChannels.length > 0 ? activeChatChannels[0].avgResponseTime : 0;
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold">Customer Support Readiness</h2>
          <p className="text-muted-foreground">
            Support team preparation, knowledge base, and customer service infrastructure
          </p>
        </div>
        <Button 
          onClick={runSupportAssessment} 
          disabled={isAssessing}
          className="flex items-center gap-2"
        >
          <Eye className={`w-4 h-4 ${isAssessing ? 'animate-spin' : ''}`} />
          Assess Readiness
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Available Agents</CardTitle>
            <Users className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getAvailableAgents()}/{agents.length}</div>
            <p className="text-xs text-muted-foreground">
              Support agents ready
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Response Time</CardTitle>
            <Clock className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getAvgResponseTime()}s</div>
            <p className="text-xs text-muted-foreground">
              Average first response
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Channels</CardTitle>
            <MessageSquare className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getActiveChannels()}/{channels.length}</div>
            <p className="text-xs text-muted-foreground">
              Support channels online
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Satisfaction</CardTitle>
            <Star className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getOverallSatisfaction()}/5.0</div>
            <p className="text-xs text-muted-foreground">
              Customer satisfaction score
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="agents" className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="agents">Support Agents</TabsTrigger>
          <TabsTrigger value="channels">Support Channels</TabsTrigger>
          <TabsTrigger value="knowledge">Knowledge Base</TabsTrigger>
          <TabsTrigger value="escalation">Escalation Paths</TabsTrigger>
          <TabsTrigger value="metrics">Performance Metrics</TabsTrigger>
          <TabsTrigger value="training">Training & Readiness</TabsTrigger>
        </TabsList>

        <TabsContent value="agents">
          <div className="space-y-4">
            {agents.map(agent => (
              <Card key={agent.id}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      {getRoleIcon(agent.role)}
                      <span>{agent.name}</span>
                      <Badge variant="outline" className="capitalize">{agent.role}</Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusColor(agent.status)}>
                        {getStatusIcon(agent.status)}
                        {agent.status}
                      </Badge>
                    </div>
                  </CardTitle>
                  <CardDescription>
                    Shift: {agent.shiftStart} - {agent.shiftEnd} {agent.timezone}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold">{agent.activeChats}/{agent.maxChats}</div>
                      <div className="text-xs text-muted-foreground">Active Chats</div>
                      <Progress value={(agent.activeChats / agent.maxChats) * 100} className="h-2 mt-1" />
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{agent.avgResponseTime}s</div>
                      <div className="text-xs text-muted-foreground">Avg Response</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold flex items-center justify-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500" />
                        {agent.customerRating}
                      </div>
                      <div className="text-xs text-muted-foreground">Customer Rating</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{agent.ticketsResolved}</div>
                      <div className="text-xs text-muted-foreground">Tickets Resolved</div>
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div>
                      <strong className="text-sm">Languages:</strong>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {agent.languages.map(lang => (
                          <Badge key={lang} variant="outline" className="text-xs">
                            {lang}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <strong className="text-sm">Specialties:</strong>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {agent.specialties.map(specialty => (
                          <Badge key={specialty} variant="secondary" className="text-xs">
                            {specialty}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="channels">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {channels.map(channel => (
              <Card key={channel.type}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <div className="flex items-center gap-2 capitalize">
                      {getChannelIcon(channel.type)}
                      {channel.type.replace('_', ' ')}
                    </div>
                    <Badge className={getStatusColor(channel.status)}>
                      {getStatusIcon(channel.status)}
                      {channel.status}
                    </Badge>
                  </CardTitle>
                  <CardDescription>
                    {channel.availability} {channel.staffed ? '(Staffed)' : '(Self-Service)'}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold">
                        {channel.avgResponseTime === 0 ? 'Instant' : `${channel.avgResponseTime}${channel.type === 'email' ? 'm' : 's'}`}
                      </div>
                      <div className="text-xs text-muted-foreground">Avg Response Time</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{channel.volume}</div>
                      <div className="text-xs text-muted-foreground">Daily Volume</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold flex items-center justify-center gap-1">
                        <Star className="w-4 h-4 text-yellow-500" />
                        {channel.satisfaction}
                      </div>
                      <div className="text-xs text-muted-foreground">Satisfaction</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{channel.languages.length}</div>
                      <div className="text-xs text-muted-foreground">Languages</div>
                    </div>
                  </div>
                  
                  <div>
                    <strong className="text-sm">Supported Languages:</strong>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {channel.languages.slice(0, 4).map(lang => (
                        <Badge key={lang} variant="outline" className="text-xs">
                          {lang}
                        </Badge>
                      ))}
                      {channel.languages.length > 4 && (
                        <Badge variant="outline" className="text-xs">
                          +{channel.languages.length - 4} more
                        </Badge>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="knowledge">
          <div className="space-y-4">
            {knowledgeBase.map(kb => (
              <Card key={kb.category}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4" />
                      {kb.category}
                    </div>
                    <Badge className={getStatusColor(kb.status)}>
                      {getStatusIcon(kb.status)}
                      {kb.status.replace('_', ' ')}
                    </Badge>
                  </CardTitle>
                  <CardDescription>
                    {kb.articles} articles | Last updated: {kb.lastUpdated}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold">{kb.articles}</div>
                      <div className="text-xs text-muted-foreground">Articles</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{kb.views.toLocaleString()}</div>
                      <div className="text-xs text-muted-foreground">Views</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{kb.completeness}%</div>
                      <div className="text-xs text-muted-foreground">Completeness</div>
                      <Progress value={kb.completeness} className="h-2 mt-1" />
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{kb.accuracy}%</div>
                      <div className="text-xs text-muted-foreground">Accuracy</div>
                      <Progress value={kb.accuracy} className="h-2 mt-1" />
                    </div>
                  </div>
                  
                  <div>
                    <strong className="text-sm">Available Languages:</strong>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {kb.languages.map(lang => (
                        <Badge key={lang} variant="outline" className="text-xs">
                          {lang}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="escalation">
          <div className="space-y-4">
            {escalationPaths.map(path => (
              <Card key={path.level}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Badge variant="outline">Level {path.level}</Badge>
                    {path.title}
                  </CardTitle>
                  <CardDescription>{path.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <strong className="text-sm">Response Time:</strong>
                      <div className="text-sm font-medium text-green-600">{path.responseTime}</div>
                    </div>
                    <div>
                      <strong className="text-sm">Availability:</strong>
                      <div className="text-sm">{path.availability}</div>
                    </div>
                    <div>
                      <strong className="text-sm">Assigned Team:</strong>
                      <div className="text-sm">{path.assignedTeam}</div>
                    </div>
                    <div>
                      <strong className="text-sm">Contact Method:</strong>
                      <div className="text-sm">{path.contactInfo}</div>
                    </div>
                  </div>
                  
                  <div>
                    <strong className="text-sm">Trigger Conditions:</strong>
                    <ul className="list-disc list-inside text-sm text-muted-foreground mt-1">
                      {path.triggerConditions.map((condition, index) => (
                        <li key={index}>{condition}</li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="metrics">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {metrics.map(metric => (
              <Card key={metric.name}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <span>{metric.name}</span>
                    <div className="flex items-center gap-2">
                      {getTrendIcon(metric.trend)}
                      <Badge className={getStatusColor(metric.status)}>
                        {getStatusIcon(metric.status)}
                        {metric.status}
                      </Badge>
                    </div>
                  </CardTitle>
                  <CardDescription>{metric.period}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-center">
                    <div className="text-3xl font-bold">
                      {typeof metric.current === 'number' ? metric.current.toFixed(metric.unit.includes('.') ? 1 : 0) : metric.current}
                      <span className="text-lg text-muted-foreground">{metric.unit}</span>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Target: {metric.target}{metric.unit}
                    </div>
                  </div>
                  
                  <Progress 
                    value={metric.target > 0 ? Math.min((metric.current / metric.target) * 100, 100) : 0} 
                    className="h-2" 
                  />
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="training">
          <Card>
            <CardHeader>
              <CardTitle>Support Team Training & Readiness</CardTitle>
              <CardDescription>Training completion status and launch preparation</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-3xl font-bold text-green-600">100%</div>
                    <div className="text-sm text-muted-foreground">Product Training Complete</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-3xl font-bold text-blue-600">95%</div>
                    <div className="text-sm text-muted-foreground">Process Training Complete</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-3xl font-bold text-purple-600">88%</div>
                    <div className="text-sm text-muted-foreground">System Training Complete</div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Training Modules Completion</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">AmorifyAI Platform Overview</span>
                        <span className="text-sm font-medium text-green-600">100%</span>
                      </div>
                      <Progress value={100} className="h-2" />
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Customer Service Best Practices</span>
                        <span className="text-sm font-medium text-green-600">100%</span>
                      </div>
                      <Progress value={100} className="h-2" />
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Privacy & Safety Protocols</span>
                        <span className="text-sm font-medium text-green-600">100%</span>
                      </div>
                      <Progress value={100} className="h-2" />
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Technical Troubleshooting</span>
                        <span className="text-sm font-medium text-yellow-600">95%</span>
                      </div>
                      <Progress value={95} className="h-2" />
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Crisis Management</span>
                        <span className="text-sm font-medium text-yellow-600">88%</span>
                      </div>
                      <Progress value={88} className="h-2" />
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Accessibility Support</span>
                        <span className="text-sm font-medium text-blue-600">92%</span>
                      </div>
                      <Progress value={92} className="h-2" />
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Launch Readiness Checklist</h4>
                    <div className="space-y-3">
                      <div className="flex items-start gap-3 p-3 bg-green-500/10 border border-green-200 rounded-lg">
                        <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                        <div>
                          <h5 className="font-medium text-green-800">24/7 Coverage Scheduled</h5>
                          <p className="text-sm text-green-700">All shifts covered across all time zones for global launch</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-3 p-3 bg-green-500/10 border border-green-200 rounded-lg">
                        <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                        <div>
                          <h5 className="font-medium text-green-800">Knowledge Base Complete</h5>
                          <p className="text-sm text-green-700">All essential articles published and reviewed in multiple languages</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-3 p-3 bg-yellow-500/10 border border-yellow-200 rounded-lg">
                        <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                        <div>
                          <h5 className="font-medium text-yellow-800">Escalation Procedures Testing</h5>
                          <p className="text-sm text-yellow-700">Final testing of escalation procedures scheduled for tomorrow</p>
                        </div>
                      </div>
                      
                      <div className="flex items-start gap-3 p-3 bg-blue-500/10 border border-blue-200 rounded-lg">
                        <Eye className="w-5 h-5 text-blue-600 mt-0.5" />
                        <div>
                          <h5 className="font-medium text-blue-800">Mock Launch Simulation</h5>
                          <p className="text-sm text-blue-700">Final full-scale support simulation planned for February 3rd</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}