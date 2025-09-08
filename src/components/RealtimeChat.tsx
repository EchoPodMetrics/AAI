import React, { useState, useEffect, useRef } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import { 
  Send, 
  ArrowLeft, 
  Phone, 
  Video, 
  MoreVertical,
  Smile,
  Paperclip,
  Check,
  CheckCheck,
  Sparkles,
  Bot
} from 'lucide-react';
import { toast } from 'sonner';
import AIConversationHelper from './AIConversationHelper';
import UserPresenceIndicator from './UserPresenceIndicator';

interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  message_type?: string;
  is_read?: boolean;
  is_deleted?: boolean;
  is_system_message?: boolean;
  system_message_type?: string;
  created_at: string;
  updated_at?: string;
  read_at?: string;
}

interface Conversation {
  id: string;
  participant_1: string;
  participant_2: string;
  is_active?: boolean;
  last_message_at?: string;
  last_message_preview?: string;
  other_user?: {
    id: string;
    display_name: string;
    photos?: string[];
    is_online?: boolean;
    last_seen?: string;
  };
}

interface RealtimeChatProps {
  conversationId: string;
  otherUserId: string;
  onBack: () => void;
}

const RealtimeChat = ({ conversationId, otherUserId, onBack }: RealtimeChatProps) => {
  const { user } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [otherUserTyping, setOtherUserTyping] = useState(false);
  const [otherUser, setOtherUser] = useState<Conversation['other_user']>();
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [showAIHelper, setShowAIHelper] = useState(false);
  const [matchData, setMatchData] = useState<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout>();

  useEffect(() => {
    if (user && conversationId) {
      loadMessages();
      loadOtherUserInfo();
      loadMatchData();
      setupRealtimeSubscription();
      trackUserPresence();
    }

    return () => {
      cleanupPresence();
    };
  }, [user, conversationId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const loadMessages = async () => {
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      setMessages(data || []);
      
      // Mark messages as read
      if (data?.length) {
        await markMessagesAsRead(data.filter(m => m.sender_id === otherUserId && !m.is_read));
      }
    } catch (error) {
      console.error('Error loading messages:', error);
      toast.error('Failed to load messages');
    } finally {
      setLoading(false);
    }
  };

  const loadOtherUserInfo = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('user_id, display_name, photos')
        .eq('user_id', otherUserId)
        .single();

      if (error) throw error;

      setOtherUser({
        id: data.user_id,
        display_name: data.display_name || 'Unknown User',
        photos: data.photos || [],
        is_online: false
      });
    } catch (error) {
      console.error('Error loading user info:', error);
    }
  };

  const loadMatchData = async () => {
    try {
      // Get both user profiles for AI context
      const { data: userProfile } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user?.id)
        .single();

      const { data: otherProfile } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', otherUserId)
        .single();

      setMatchData({
        user_profile: userProfile,
        match_profile: otherProfile
      });
    } catch (error) {
      console.error('Error loading match data:', error);
    }
  };

  const setupRealtimeSubscription = () => {
    // Subscribe to new messages
    const messageChannel = supabase
      .channel('messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: `conversation_id=eq.${conversationId}`
        },
        (payload) => {
          const newMessage = payload.new as Message;
          setMessages(prev => [...prev, newMessage]);
          
          // Mark as read if from other user
          if (newMessage.sender_id === otherUserId) {
            markMessageAsRead(newMessage.id);
          }
        }
      )
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'messages'
        },
        (payload) => {
          const updatedMessage = payload.new as Message;
          setMessages(prev => prev.map(msg => 
            msg.id === updatedMessage.id ? updatedMessage : msg
          ));
        }
      )
      .subscribe();

    // Subscribe to typing indicators
    const typingChannel = supabase
      .channel(`typing:${conversationId}`)
      .on('presence', { event: 'sync' }, () => {
        const presenceState = typingChannel.presenceState();
        const otherUserPresence = presenceState[otherUserId]?.[0];
        setOtherUserTyping(!!otherUserPresence);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(messageChannel);
      supabase.removeChannel(typingChannel);
    };
  };

  const trackUserPresence = () => {
    const presenceChannel = supabase
      .channel(`presence:${conversationId}`)
      .on('presence', { event: 'sync' }, () => {
        const presenceState = presenceChannel.presenceState();
        const otherUserPresence = presenceState[otherUserId]?.[0];
        
        setOtherUser(prev => prev ? {
          ...prev,
          is_online: !!otherUserPresence,
          last_seen: new Date().toISOString()
        } : prev);
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await presenceChannel.track({
            user_id: user?.id,
            online_at: new Date().toISOString()
          });
        }
      });

    return presenceChannel;
  };

  const cleanupPresence = () => {
    // Cleanup presence tracking when component unmounts
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !user || sending) return;

    setSending(true);
    const messageContent = newMessage.trim();
    setNewMessage('');

    try {
      const { error } = await supabase
        .from('messages')
        .insert({
          conversation_id: conversationId,
          sender_id: user.id,
          content: messageContent,
          message_type: 'text',
          is_system_message: false
        });

      if (error) throw error;

      // Stop typing indicator
      await stopTyping();

    } catch (error) {
      console.error('Error sending message:', error);
      toast.error('Failed to send message');
      setNewMessage(messageContent); // Restore message on error
    } finally {
      setSending(false);
    }
  };

  const markMessageAsRead = async (messageId: string) => {
    try {
      await supabase
        .from('messages')
        .update({ is_read: true, read_at: new Date().toISOString() })
        .eq('id', messageId)
        .eq('sender_id', otherUserId);
    } catch (error) {
      console.error('Error marking message as read:', error);
    }
  };

  const markMessagesAsRead = async (messagesToMark: Message[]) => {
    if (messagesToMark.length === 0) return;

    try {
      const messageIds = messagesToMark.map(m => m.id);
      await supabase
        .from('messages')
        .update({ is_read: true, read_at: new Date().toISOString() })
        .in('id', messageIds)
        .eq('sender_id', otherUserId);
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  };

  const handleTyping = async () => {
    setIsTyping(true);
    
    // Send typing indicator
    const typingChannel = supabase.channel(`typing:${conversationId}`);
    await typingChannel.track({
      user_id: user?.id,
      typing: true
    });

    // Clear existing timeout
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    // Stop typing after 3 seconds of inactivity
    typingTimeoutRef.current = setTimeout(() => {
      stopTyping();
    }, 3000);
  };

  const stopTyping = async () => {
    setIsTyping(false);
    
    const typingChannel = supabase.channel(`typing:${conversationId}`);
    await typingChannel.track({
      user_id: user?.id,
      typing: false
    });
  };

  const handleAISuggestionSelect = (suggestion: string) => {
    setNewMessage(suggestion);
    setShowAIHelper(false);
  };

  const renderMessage = (message: Message) => {
    const isOwnMessage = message.sender_id === user?.id;
    const messageTime = new Date(message.created_at);

    return (
      <div 
        key={message.id}
        className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mb-4`}
      >
        <div className={`max-w-[70%] ${isOwnMessage ? 'order-2' : 'order-1'}`}>
          <div className={`rounded-2xl px-4 py-2 ${
            isOwnMessage
              ? 'bg-primary text-primary-foreground rounded-br-md'
              : 'bg-muted rounded-bl-md'
          }`}>
            <p className="text-sm">{message.content}</p>
          </div>
          <div className={`flex items-center gap-1 mt-1 px-1 ${
            isOwnMessage ? 'justify-end' : 'justify-start'
          }`}>
            <span className="text-xs text-muted-foreground">
              {messageTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </span>
            {isOwnMessage && (
              <div className="text-xs text-muted-foreground">
                {message.is_read ? (
                  <CheckCheck className="h-3 w-3 text-blue-500" />
                ) : (
                  <Check className="h-3 w-3" />
                )}
              </div>
            )}
          </div>
        </div>
      </div>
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
    <div className="flex flex-col h-full">
      {/* Chat Header */}
      <div className="bg-background border-b p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={onBack}>
              <ArrowLeft className="h-4 w-4" />
            </Button>
            
            <Avatar className="h-10 w-10">
              <AvatarImage src={otherUser?.photos?.[0]} />
              <AvatarFallback>
                {otherUser?.display_name?.charAt(0) || '?'}
              </AvatarFallback>
            </Avatar>
            
            <div>
              <h3 className="font-semibold">{otherUser?.display_name}</h3>
              <div className="flex items-center gap-2">
                <UserPresenceIndicator 
                  userId={otherUserId} 
                  showLabel={true}
                  className="text-xs"
                />
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm">
              <Phone className="h-4 w-4" />
            </Button>
            <Button variant="ghost" size="sm">
              <Video className="h-4 w-4" />
            </Button>
            <Sheet open={showAIHelper} onOpenChange={setShowAIHelper}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="text-primary">
                  <Sparkles className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[400px] sm:w-[500px]">
                <AIConversationHelper
                  conversationId={conversationId}
                  messages={messages}
                  currentUserId={user?.id || ''}
                  otherUserId={otherUserId}
                  matchData={matchData}
                  onSuggestionSelect={handleAISuggestionSelect}
                />
              </SheetContent>
            </Sheet>
            <Button variant="ghost" size="sm">
              <MoreVertical className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <ScrollArea className="flex-1 p-4">
        <div className="space-y-1">
          {messages.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <p>Start your conversation!</p>
            </div>
          ) : (
            messages.map(renderMessage)
          )}
          
          {/* Typing Indicator */}
          {otherUserTyping && (
            <div className="flex justify-start mb-4">
              <div className="bg-muted rounded-2xl rounded-bl-md px-4 py-2">
                <div className="flex items-center gap-1">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce delay-100"></div>
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce delay-200"></div>
                  </div>
                  <span className="text-xs text-muted-foreground ml-2">typing...</span>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </ScrollArea>

      {/* Message Input */}
      <div className="border-t p-4">
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm">
            <Paperclip className="h-4 w-4" />
          </Button>
          
          <Button 
            variant="ghost" 
            size="sm"
            onClick={() => setShowAIHelper(true)}
            className="text-primary"
          >
            <Bot className="h-4 w-4" />
          </Button>
          
          <div className="flex-1 relative">
            <Input
              value={newMessage}
              onChange={(e) => {
                setNewMessage(e.target.value);
                handleTyping();
              }}
              placeholder="Type a message..."
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              disabled={sending}
              className="pr-10"
            />
            <Button 
              variant="ghost" 
              size="sm" 
              className="absolute right-1 top-1/2 transform -translate-y-1/2"
            >
              <Smile className="h-4 w-4" />
            </Button>
          </div>
          
          <Button 
            onClick={sendMessage}
            disabled={!newMessage.trim() || sending}
            size="sm"
            className="px-3"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </div>
    </div>
  );
};

export default RealtimeChat;