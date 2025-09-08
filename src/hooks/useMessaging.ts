import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface Message {
  id: string;
  conversation_id: string;
  sender_id: string;
  content: string;
  message_type: string;
  is_read: boolean;
  created_at: string;
}

export interface Conversation {
  id: string;
  participant_1_id: string;
  participant_2_id: string;
  last_message_at: string;
  created_at: string;
  messages: Message[];
}

export const useMessaging = () => {
  const [loading, setLoading] = useState(false);
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const { toast } = useToast();

  const sendMessage = async (recipientId: string, content: string, conversationId?: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('enhanced-messaging-system', {
        body: {
          action: 'send_message',
          recipient_id: recipientId,
          message_content: content,
          conversation_id: conversationId,
          message_type: 'text'
        }
      });

      if (error) throw error;

      toast({
        title: "Message Sent! 💌",
        description: "Your message has been delivered successfully.",
      });

      // Refresh conversations if this created a new one
      if (!conversationId) {
        await getConversations();
      }

      // If we're viewing this conversation, refresh messages
      if (activeConversationId === (conversationId || data.conversation_id)) {
        await getMessages(conversationId || data.conversation_id);
      }

      return data;
    } catch (error) {
      toast({
        title: "Message Failed",
        description: "Unable to send message. Please try again.",
        variant: "destructive",
      });
      console.error("Send message error:", error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const getConversations = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('enhanced-messaging-system', {
        body: { action: 'get_conversations' }
      });

      if (error) throw error;

      setConversations(data.conversations || []);
      return data.conversations;
    } catch (error) {
      console.error("Get conversations error:", error);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const getMessages = async (conversationId: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('enhanced-messaging-system', {
        body: { 
          action: 'get_messages',
          conversation_id: conversationId
        }
      });

      if (error) throw error;

      setMessages(data.messages || []);
      setActiveConversationId(conversationId);
      return data.messages;
    } catch (error) {
      console.error("Get messages error:", error);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (conversationId: string) => {
    try {
      const { error } = await supabase.functions.invoke('enhanced-messaging-system', {
        body: {
          action: 'mark_as_read',
          conversation_id: conversationId
        }
      });

      if (error) throw error;
      
      // Update local state
      setMessages(prev => prev.map(msg => ({ ...msg, is_read: true })));
    } catch (error) {
      console.error("Mark as read error:", error);
    }
  };

  const getUnreadCount = (conversation: Conversation, currentUserId: string) => {
    return conversation.messages?.filter(
      msg => !msg.is_read && msg.sender_id !== currentUserId
    ).length || 0;
  };

  const getOtherParticipant = (conversation: Conversation, currentUserId: string) => {
    return conversation.participant_1_id === currentUserId 
      ? conversation.participant_2_id 
      : conversation.participant_1_id;
  };

  const clearMessages = () => {
    setMessages([]);
    setActiveConversationId(null);
  };

  const clearConversations = () => {
    setConversations([]);
  };

  // Set up real-time subscriptions
  useEffect(() => {
    const channel = supabase
      .channel('messages')
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
          filter: activeConversationId ? `conversation_id=eq.${activeConversationId}` : undefined,
        },
        (payload) => {
          if (payload.new && activeConversationId === payload.new.conversation_id) {
            setMessages(prev => [...prev, payload.new as Message]);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [activeConversationId]);

  return {
    loading,
    conversations,
    messages,
    activeConversationId,
    sendMessage,
    getConversations,
    getMessages,
    markAsRead,
    getUnreadCount,
    getOtherParticipant,
    clearMessages,
    clearConversations,
  };
};