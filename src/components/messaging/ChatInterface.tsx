import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, ArrowLeft, MoreVertical, Phone, Video } from 'lucide-react';
import { useRealTimeChat, Conversation, Message } from '@/hooks/useRealTimeChat';
import { useAuth } from '@/hooks/useAuth';
import { formatDistanceToNow } from 'date-fns';

interface ChatInterfaceProps {
  conversation: Conversation | null;
  onBack: () => void;
  className?: string;
}

export default function ChatInterface({ 
  conversation, 
  onBack, 
  className = "" 
}: ChatInterfaceProps) {
  const [newMessage, setNewMessage] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();
  const {
    sendMessage,
    sendingMessage,
    fetchMessages,
    subscribeToConversation,
    unsubscribeFromConversation,
    getMessages,
    markMessagesAsRead
  } = useRealTimeChat();

  const messages = conversation ? getMessages(conversation.id) : [];

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Load messages and subscribe when conversation changes
  useEffect(() => {
    if (conversation) {
      fetchMessages(conversation.id);
      subscribeToConversation(conversation.id);
      markMessagesAsRead(conversation.id);

      return () => {
        unsubscribeFromConversation(conversation.id);
      };
    }
  }, [conversation, fetchMessages, subscribeToConversation, unsubscribeFromConversation, markMessagesAsRead]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !conversation || !user) return;

    const message = await sendMessage(
      conversation.other_participant.id,
      newMessage,
      'text'
    );

    if (message) {
      setNewMessage('');
    }
  };

  if (!conversation) {
    return (
      <Card className={`h-full flex items-center justify-center ${className}`}>
        <CardContent className="text-center">
          <h3 className="text-lg font-semibold mb-2">Select a conversation</h3>
          <p className="text-muted-foreground">
            Choose a conversation to start messaging
          </p>
        </CardContent>
      </Card>
    );
  }

  const otherParticipant = conversation.other_participant;
  const displayName = otherParticipant.cloaked_name || otherParticipant.display_name;

  return (
    <Card className={`h-full flex flex-col ${className}`}>
      {/* Header */}
      <CardHeader className="flex flex-row items-center space-y-0 pb-4 border-b">
        <Button
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="mr-2 md:hidden"
        >
          <ArrowLeft className="w-4 h-4" />
        </Button>
        
        <Avatar className="w-10 h-10 mr-3">
          <AvatarImage src={otherParticipant.avatar_url} />
          <AvatarFallback>
            {displayName?.split(' ').map(n => n[0]).join('').slice(0, 2)}
          </AvatarFallback>
        </Avatar>
        
        <div className="flex-1">
          <CardTitle className="text-lg">{displayName}</CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="text-xs">
              Online
            </Badge>
            {otherParticipant.cloaked_name && (
              <Badge variant="outline" className="text-xs">
                Anonymous
              </Badge>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm">
            <Phone className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm">
            <Video className="w-4 h-4" />
          </Button>
          <Button variant="ghost" size="sm">
            <MoreVertical className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>

      {/* Messages */}
      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-full p-4">
          <div className="space-y-4">
            {messages.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <p>No messages yet. Start the conversation!</p>
              </div>
            ) : (
              messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  isOwn={message.sender_id === user?.id}
                />
              ))
            )}
          </div>
          <div ref={messagesEndRef} />
        </ScrollArea>
      </CardContent>

      {/* Message Input */}
      <div className="border-t p-4">
        <form onSubmit={handleSendMessage} className="flex gap-2">
          <Input
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            placeholder="Type a message..."
            disabled={sendingMessage || conversation.blocked_by_them}
            className="flex-1"
          />
          <Button 
            type="submit" 
            size="sm"
            disabled={!newMessage.trim() || sendingMessage || conversation.blocked_by_them}
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
        
        {conversation.blocked_by_them && (
          <p className="text-xs text-muted-foreground mt-2">
            You cannot send messages to this user.
          </p>
        )}
      </div>
    </Card>
  );
}

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
}

function MessageBubble({ message, isOwn }: MessageBubbleProps) {
  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
      <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl ${
        isOwn 
          ? 'bg-primary text-primary-foreground' 
          : 'bg-muted'
      }`}>
        <p className="text-sm">{message.content}</p>
        <p className={`text-xs mt-1 ${
          isOwn ? 'text-primary-foreground/70' : 'text-muted-foreground'
        }`}>
          {formatDistanceToNow(new Date(message.created_at), { addSuffix: true })}
          {isOwn && message.is_read && (
            <span className="ml-1">✓✓</span>
          )}
        </p>
      </div>
    </div>
  );
}