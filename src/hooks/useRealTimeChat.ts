import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { useToast } from '@/hooks/use-toast';

export interface Message {
  id: string;
  content: string;
  message_type: string;
  metadata: any;
  created_at: string;
  sender_id: string;
  is_read: boolean;
  sender?: {
    id: string;
    display_name: string;
    avatar_url?: string;
  };
}

export interface Conversation {
  id: string;
  other_participant: {
    id: string;
    display_name: string;
    avatar_url?: string;
    cloaked_name?: string;
  };
  last_message?: Message;
  last_message_at: string;
  unread_count: number;
  is_blocked: boolean;
  blocked_by_me: boolean;
  blocked_by_them: boolean;
}

export function useRealTimeChat() {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<{ [conversationId: string]: Message[] }>({});
  const [loading, setLoading] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const channelRefs = useRef<{ [conversationId: string]: any }>({});
  const { user } = useAuth();
  const { toast } = useToast();

  // Fetch conversations
  const fetchConversations = useCallback(async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('get-conversations');
      
      if (error) throw error;
      
      if (data.success) {
        setConversations(data.conversations);
      }
    } catch (error) {
      console.error('Error fetching conversations:', error);
      toast({
        title: "Error",
        description: "Failed to load conversations",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  }, [user, toast]);

  // Fetch messages for a conversation
  const fetchMessages = useCallback(async (conversationId: string) => {
    if (!user || messages[conversationId]) return;

    try {
      const { data, error } = await supabase
        .from('messages')
        .select(`
          id,
          content,
          message_type,
          metadata,
          created_at,
          sender_id,
          is_read,
          sender:profiles!sender_id(
            id,
            display_name,
            avatar_url
          )
        `)
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (error) throw error;

      // Transform the data to ensure sender is a single object
      const transformedData = (data || []).map(msg => ({
        ...msg,
        sender: Array.isArray(msg.sender) ? msg.sender[0] : msg.sender
      }));

      setMessages(prev => ({
        ...prev,
        [conversationId]: transformedData
      }));

      // Mark messages as read
      await markMessagesAsRead(conversationId);

    } catch (error) {
      console.error('Error fetching messages:', error);
    }
  }, [user, messages]);

  // Send a message
  const sendMessage = useCallback(async (
    recipientId: string, 
    content: string, 
    messageType: string = 'text',
    metadata: any = {}
  ) => {
    if (!user || !content.trim()) return null;

    setSendingMessage(true);
    try {
      const { data, error } = await supabase.functions.invoke('send-message', {
        body: {
          recipient_id: recipientId,
          content: content.trim(),
          message_type: messageType,
          metadata
        }
      });

      if (error) throw error;

      if (data.success) {
        const conversationId = data.conversation_id;
        
        // Add message to local state
        setMessages(prev => ({
          ...prev,
          [conversationId]: [...(prev[conversationId] || []), data.message]
        }));

        // Refresh conversations to update last message
        fetchConversations();

        return data.message;
      }
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive"
      });
      return null;
    } finally {
      setSendingMessage(false);
    }
  }, [user, toast, fetchConversations]);

  // Mark messages as read
  const markMessagesAsRead = useCallback(async (conversationId: string) => {
    if (!user) return;

    try {
      await supabase
        .from('messages')
        .update({ is_read: true, read_at: new Date().toISOString() })
        .eq('conversation_id', conversationId)
        .neq('sender_id', user.id)
        .eq('is_read', false);

      // Update local state
      setMessages(prev => ({
        ...prev,
        [conversationId]: prev[conversationId]?.map(msg => 
          msg.sender_id !== user.id ? { ...msg, is_read: true } : msg
        ) || []
      }));

    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  }, [user]);

  // Subscribe to real-time updates for a conversation
  const subscribeToConversation = useCallback((conversationId: string) => {
    if (!user || channelRefs.current[conversationId]) return;

    const channel = supabase
      .channel(`conversation:${conversationId}`)
      .on('broadcast', { event: 'new_message' }, (payload) => {
        const message = payload.payload;
        
        setMessages(prev => ({
          ...prev,
          [conversationId]: [...(prev[conversationId] || []), message]
        }));

        // Show notification if message is from someone else
        if (message.sender_id !== user.id) {
          toast({
            title: "New Message",
            description: `${message.sender?.display_name}: ${message.content.substring(0, 50)}${message.content.length > 50 ? '...' : ''}`,
          });
        }
      })
      .subscribe();

    channelRefs.current[conversationId] = channel;
  }, [user, toast]);

  // Unsubscribe from conversation updates
  const unsubscribeFromConversation = useCallback((conversationId: string) => {
    const channel = channelRefs.current[conversationId];
    if (channel) {
      supabase.removeChannel(channel);
      delete channelRefs.current[conversationId];
    }
  }, []);

  // Get conversation between current user and another user
  const getConversationWith = useCallback((userId: string) => {
    return conversations.find(conv => 
      conv.other_participant.id === userId
    );
  }, [conversations]);

  // Get messages for a conversation
  const getMessages = useCallback((conversationId: string) => {
    return messages[conversationId] || [];
  }, [messages]);

  // Get unread message count
  const getTotalUnreadCount = useCallback(() => {
    return conversations.reduce((total, conv) => total + conv.unread_count, 0);
  }, [conversations]);

  // Initialize
  useEffect(() => {
    if (user) {
      fetchConversations();
    }

    return () => {
      // Cleanup subscriptions
      Object.values(channelRefs.current).forEach(channel => {
        supabase.removeChannel(channel);
      });
      channelRefs.current = {};
    };
  }, [user, fetchConversations]);

  return {
    conversations,
    messages,
    loading,
    sendingMessage,
    fetchConversations,
    fetchMessages,
    sendMessage,
    markMessagesAsRead,
    subscribeToConversation,
    unsubscribeFromConversation,
    getConversationWith,
    getMessages,
    getTotalUnreadCount
  };
}