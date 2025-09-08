import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { 
  Search,
  MessageCircle, 
  Heart, 
  Star, 
  Sparkles,
  MoreVertical,
  Pin,
  Archive
} from 'lucide-react';
import { toast } from 'sonner';
import { FilteredPhotoDisplay } from '@/components/FilteredPhotoDisplay';

interface ConversationPreview {
  conversation_id: string;
  other_user_id: string;
  other_user_name: string;
  other_user_photos?: string[];
  last_message_content?: string;
  last_activity_at: string;
  unread_count: number;
  is_online?: boolean;
}

interface ConversationListProps {
  onSelectConversation: (conversationId: string, otherUserId: string) => void;
  onStartPersonalGrowth: () => void;
  onDiscoverMatches: () => void;
}

const ConversationList = ({ 
  onSelectConversation, 
  onStartPersonalGrowth, 
  onDiscoverMatches 
}: ConversationListProps) => {
  const { user } = useAuth();
  const [conversations, setConversations] = useState<ConversationPreview[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [onlineUsers, setOnlineUsers] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (user) {
      loadConversations();
      setupRealtimeSubscriptions();
    }
  }, [user]);

  const loadConversations = async () => {
    if (!user) return;

    try {
      // Get conversations where user is a participant
      const { data, error } = await supabase
        .from('conversations')
        .select(`
          id,
          participant_1,
          participant_2,
          last_message_preview,
          last_message_at,
          is_active
        `)
        .or(`participant_1.eq.${user.id},participant_2.eq.${user.id}`)
        .eq('is_active', true)
        .order('last_message_at', { ascending: false });

      if (error) throw error;

      // Get profile data for other participants and unread counts
      const conversationsWithDetails = await Promise.all(
        (data || []).map(async (conv) => {
          const otherUserId = conv.participant_1 === user.id ? conv.participant_2 : conv.participant_1;
          
          // Get other user's profile
          const { data: profile } = await supabase
            .from('profiles')
            .select('display_name, user_id')
            .eq('user_id', otherUserId)
            .single();

          // Count unread messages
          const { count: unreadCount } = await supabase
            .from('messages')
            .select('*', { count: 'exact', head: true })
            .eq('conversation_id', conv.id)
            .eq('sender_id', otherUserId)
            .eq('is_read', false);

          return {
            conversation_id: conv.id,
            other_user_id: otherUserId,
            other_user_name: profile?.display_name || 'Unknown User',
            last_message_content: conv.last_message_preview,
            last_activity_at: conv.last_message_at || new Date().toISOString(),
            unread_count: unreadCount || 0,
            is_online: onlineUsers.has(otherUserId)
          };
        })
      );

      setConversations(conversationsWithDetails);
    } catch (error) {
      console.error('Error loading conversations:', error);
      toast.error('Failed to load conversations');
    } finally {
      setLoading(false);
    }
  };

  const setupRealtimeSubscriptions = () => {
    if (!user) return;

    // Subscribe to new messages to update conversation list
    const messageChannel = supabase
      .channel('conversation-updates')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages'
        },
        () => {
          // Reload conversations when new message arrives
          loadConversations();
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'messages'
        },
        () => {
          // Reload conversations when message status changes
          loadConversations();
        }
      )
      .subscribe();

    // Subscribe to user presence for online indicators
    const presenceChannel = supabase
      .channel('global-presence')
      .on('presence', { event: 'sync' }, () => {
        const presenceState = presenceChannel.presenceState();
        const online = new Set(Object.keys(presenceState));
        setOnlineUsers(online);
        
        // Update conversations with online status
        setConversations(prev => prev.map(conv => ({
          ...conv,
          is_online: online.has(conv.other_user_id)
        })));
      })
      .subscribe();

    return () => {
      supabase.removeChannel(messageChannel);
      supabase.removeChannel(presenceChannel);
    };
  };

  const filteredConversations = conversations.filter(conversation =>
    conversation.other_user_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conversation.last_message_content?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatLastActivity = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m`;
    if (diffHours < 24) return `${diffHours}h`;
    if (diffDays < 7) return `${diffDays}d`;
    return date.toLocaleDateString();
  };

  const renderConversationItem = (conversation: ConversationPreview) => {
    const hasUnreadMessages = conversation.unread_count > 0;

    return (
      <Card
        key={conversation.conversation_id}
        className={`cursor-pointer transition-all hover:shadow-md ${
          hasUnreadMessages ? 'ring-2 ring-primary/20 bg-primary/5' : ''
        }`}
        onClick={() => onSelectConversation(conversation.conversation_id, conversation.other_user_id)}
      >
        <CardContent className="p-4">
          <div className="flex items-center gap-3">
            <div className="relative">
              <div className="h-12 w-12">
                <FilteredPhotoDisplay
                  userId={conversation.other_user_id}
                  className="w-12 h-12 rounded-full"
                  showPlaceholder={false}
                />
              </div>
              {conversation.is_online && (
                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-background rounded-full"></div>
              )}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between mb-1">
                <h3 className={`font-medium truncate ${
                  hasUnreadMessages ? 'font-semibold' : ''
                }`}>
                  {conversation.other_user_name}
                </h3>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-muted-foreground">
                    {formatLastActivity(conversation.last_activity_at)}
                  </span>
                  {hasUnreadMessages && (
                    <Badge variant="default" className="h-5 w-5 rounded-full p-0 flex items-center justify-center text-xs">
                      {conversation.unread_count > 9 ? '9+' : conversation.unread_count}
                    </Badge>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <p className={`text-sm text-muted-foreground truncate ${
                  hasUnreadMessages ? 'font-medium text-foreground' : ''
                }`}>
                  {conversation.last_message_content ? (
                    conversation.last_message_content
                  ) : (
                    <span className="italic">No messages yet</span>
                  )}
                </p>
                
                <Button variant="ghost" size="sm" className="opacity-0 group-hover:opacity-100 transition-opacity">
                  <MoreVertical className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Personal Growth Upsell */}
      <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="p-3 bg-purple-100 rounded-full">
              <Sparkles className="h-6 w-6 text-purple-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-purple-900 mb-2">
                Boost Your Dating Confidence
              </h3>
              <p className="text-sm text-purple-700 mb-4">
                While you wait for connections, why not work on yourself? Take personality quizzes, 
                get tarot readings, and discover your star sign compatibility!
              </p>
              <Button 
                onClick={onStartPersonalGrowth}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                <Star className="h-4 w-4 mr-2" />
                Start Your Journey
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search conversations..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Conversations List */}
      {filteredConversations.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <MessageCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-semibold mb-2">No conversations yet</h3>
            <p className="text-muted-foreground mb-4">
              Start liking profiles to begin conversations!
            </p>
            <Button onClick={onDiscoverMatches}>
              <Heart className="h-4 w-4 mr-2" />
              Discover Matches
            </Button>
          </CardContent>
        </Card>
      ) : (
        <ScrollArea className="h-[calc(100vh-300px)]">
          <div className="space-y-2">
            {filteredConversations.map(renderConversationItem)}
          </div>
        </ScrollArea>
      )}
    </div>
  );
};

export default ConversationList;