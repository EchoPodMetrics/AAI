import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  MessageCircle, 
  Mail, 
  Phone, 
  Search, 
  Clock, 
  CheckCircle,
  AlertCircle,
  User,
  Send,
  Bot
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  created_at: string;
  last_updated: string;
  messages: SupportMessage[];
}

interface SupportMessage {
  id: string;
  sender: 'user' | 'support' | 'bot';
  message: string;
  timestamp: string;
}

interface FAQItem {
  question: string;
  answer: string;
  category: string;
  helpful_count: number;
}

const MOCK_TICKETS: SupportTicket[] = [
  {
    id: 'T-001',
    subject: 'Profile verification issue',
    category: 'Account',
    priority: 'medium',
    status: 'in_progress',
    created_at: '2024-01-15T10:30:00Z',
    last_updated: '2024-01-15T14:20:00Z',
    messages: [
      {
        id: 'M-001',
        sender: 'user',
        message: 'My profile verification has been pending for 3 days. Can you help?',
        timestamp: '2024-01-15T10:30:00Z'
      },
      {
        id: 'M-002',
        sender: 'support',
        message: 'Hi! I\'m looking into your verification status. Our team will review it within 24 hours.',
        timestamp: '2024-01-15T14:20:00Z'
      }
    ]
  }
];

const FAQ_ITEMS: FAQItem[] = [
  {
    question: 'How do I verify my profile?',
    answer: 'To verify your profile, go to Settings > Verification and upload a clear photo of your government-issued ID. Our team will review it within 24-48 hours.',
    category: 'Account',
    helpful_count: 127
  },
  {
    question: 'Why am I not getting matches?',
    answer: 'This could be due to several factors: incomplete profile, restrictive preferences, or algorithm learning. Try updating your photos and expanding your search criteria.',
    category: 'Matching',
    helpful_count: 89
  },
  {
    question: 'How do I cancel my subscription?',
    answer: 'You can cancel your subscription anytime in Settings > Subscription. Your premium features will remain active until the end of the current billing period.',
    category: 'Billing',
    helpful_count: 156
  },
  {
    question: 'Is my data secure?',
    answer: 'Yes, we use end-to-end encryption and comply with GDPR. Your personal information is never shared with third parties without your consent.',
    category: 'Privacy',
    helpful_count: 203
  }
];

export const CustomerSupportHub: React.FC = () => {
  const [activeTab, setActiveTab] = useState('faq');
  const [searchQuery, setSearchQuery] = useState('');
  const [newTicket, setNewTicket] = useState({
    subject: '',
    category: '',
    priority: 'medium' as const,
    message: ''
  });
  const [tickets] = useState<SupportTicket[]>(MOCK_TICKETS);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [newMessage, setNewMessage] = useState('');
  const { toast } = useToast();

  const filteredFAQ = FAQ_ITEMS.filter(item =>
    item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.answer.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleCreateTicket = () => {
    if (!newTicket.subject || !newTicket.message) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields.",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Ticket Created",
      description: "Your support ticket has been created. We'll respond within 24 hours.",
    });

    setNewTicket({ subject: '', category: '', priority: 'medium', message: '' });
  };

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedTicket) return;

    toast({
      title: "Message Sent",
      description: "Your message has been sent to our support team.",
    });

    setNewMessage('');
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'destructive';
      case 'high': return 'secondary';
      case 'medium': return 'outline';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'secondary';
      case 'in_progress': return 'default';
      case 'resolved': return 'outline';
      case 'closed': return 'outline';
      default: return 'outline';
    }
  };

  const getSenderIcon = (sender: string) => {
    switch (sender) {
      case 'user': return <User className="h-4 w-4" />;
      case 'support': return <MessageCircle className="h-4 w-4" />;
      case 'bot': return <Bot className="h-4 w-4" />;
      default: return <MessageCircle className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5" />
            Customer Support Center
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="faq">FAQ</TabsTrigger>
              <TabsTrigger value="tickets">My Tickets</TabsTrigger>
              <TabsTrigger value="create">New Ticket</TabsTrigger>
              <TabsTrigger value="contact">Contact</TabsTrigger>
            </TabsList>

            <TabsContent value="faq" className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search frequently asked questions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>

              <div className="space-y-4">
                {filteredFAQ.map((item, index) => (
                  <Card key={index} className="border-l-4 border-l-primary/20">
                    <CardContent className="p-4">
                      <h3 className="font-medium mb-2">{item.question}</h3>
                      <p className="text-sm text-muted-foreground mb-3">{item.answer}</p>
                      <div className="flex items-center justify-between">
                        <Badge variant="outline">{item.category}</Badge>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                          <CheckCircle className="h-3 w-3" />
                          {item.helpful_count} found this helpful
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="tickets" className="space-y-4">
              <div className="grid gap-4">
                {tickets.map((ticket) => (
                  <Card 
                    key={ticket.id} 
                    className="cursor-pointer hover:bg-muted/50 transition-colors"
                    onClick={() => setSelectedTicket(ticket)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium">{ticket.subject}</h3>
                        <div className="flex items-center gap-2">
                          <Badge variant={getPriorityColor(ticket.priority)}>
                            {ticket.priority}
                          </Badge>
                          <Badge variant={getStatusColor(ticket.status)}>
                            {ticket.status.replace('_', ' ')}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <span>#{ticket.id}</span>
                        <span>{ticket.category}</span>
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(ticket.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {selectedTicket && (
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>Ticket #{selectedTicket.id}: {selectedTicket.subject}</span>
                      <Button variant="outline" onClick={() => setSelectedTicket(null)}>
                        Close
                      </Button>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4 mb-4">
                      {selectedTicket.messages.map((message) => (
                        <div key={message.id} className="flex gap-3">
                          <div className="flex-shrink-0 mt-1">
                            {getSenderIcon(message.sender)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1">
                              <span className="font-medium capitalize">{message.sender}</span>
                              <span className="text-xs text-muted-foreground">
                                {new Date(message.timestamp).toLocaleString()}
                              </span>
                            </div>
                            <p className="text-sm bg-muted p-3 rounded-lg">{message.message}</p>
                          </div>
                        </div>
                      ))}
                    </div>

                    <div className="flex gap-2">
                      <Input
                        placeholder="Type your message..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                      />
                      <Button onClick={handleSendMessage}>
                        <Send className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              )}
            </TabsContent>

            <TabsContent value="create" className="space-y-4">
              <div className="grid gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Subject *</label>
                  <Input
                    placeholder="Brief description of your issue"
                    value={newTicket.subject}
                    onChange={(e) => setNewTicket({ ...newTicket, subject: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Category</label>
                    <Select value={newTicket.category} onValueChange={(value) => setNewTicket({ ...newTicket, category: value })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="account">Account</SelectItem>
                        <SelectItem value="matching">Matching</SelectItem>
                        <SelectItem value="billing">Billing</SelectItem>
                        <SelectItem value="privacy">Privacy</SelectItem>
                        <SelectItem value="technical">Technical</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Priority</label>
                    <Select value={newTicket.priority} onValueChange={(value: any) => setNewTicket({ ...newTicket, priority: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Message *</label>
                  <Textarea
                    placeholder="Describe your issue in detail..."
                    value={newTicket.message}
                    onChange={(e) => setNewTicket({ ...newTicket, message: e.target.value })}
                    rows={5}
                  />
                </div>

                <Button onClick={handleCreateTicket} className="w-full">
                  Create Support Ticket
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="contact" className="space-y-4">
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardContent className="p-6 text-center">
                    <Mail className="h-8 w-8 mx-auto mb-4 text-primary" />
                    <h3 className="font-medium mb-2">Email Support</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Get help via email. We typically respond within 24 hours.
                    </p>
                    <Button variant="outline" className="w-full">
                      support@amorifyai.com
                    </Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardContent className="p-6 text-center">
                    <Phone className="h-8 w-8 mx-auto mb-4 text-primary" />
                    <h3 className="font-medium mb-2">Phone Support</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Speak with our team directly. Available 9 AM - 6 PM PST.
                    </p>
                    <Button variant="outline" className="w-full">
                      +1 (555) 123-4567
                    </Button>
                  </CardContent>
                </Card>
              </div>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-2 mb-4">
                    <AlertCircle className="h-5 w-5 text-primary" />
                    <h3 className="font-medium">Emergency Support</h3>
                  </div>
                  <p className="text-sm text-muted-foreground mb-4">
                    For urgent safety or security issues, please contact us immediately:
                  </p>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4" />
                      <span className="text-sm font-medium">Emergency Hotline: +1 (555) 911-HELP</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="h-4 w-4" />
                      <span className="text-sm font-medium">Emergency Email: emergency@amorifyai.com</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};