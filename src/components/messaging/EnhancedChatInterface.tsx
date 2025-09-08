import React, { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useMessaging, type Message, type Conversation } from "@/hooks/useMessaging";
import { useAuth } from "@/hooks/useAuth";
import { Send, Phone, Video, MoreVertical, Heart, Smile } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

interface EnhancedChatInterfaceProps {
  selectedConversation?: Conversation;
  onBackToList?: () => void;
}

export default function EnhancedChatInterface({ selectedConversation, onBackToList }: EnhancedChatInterfaceProps) {
  const [messageText, setMessageText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  const { user } = useAuth();
  const { 
    loading, 
    messages, 
    sendMessage, 
    getMessages, 
    markAsRead,
    getOtherParticipant 
  } = useMessaging();

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (selectedConversation) {
      getMessages(selectedConversation.id);
      markAsRead(selectedConversation.id);
    }
  }, [selectedConversation]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !selectedConversation || !user) return;

    const otherParticipantId = getOtherParticipant(selectedConversation, user.id);
    
    setIsTyping(true);
    await sendMessage(otherParticipantId, messageText.trim(), selectedConversation.id);
    setMessageText("");
    setIsTyping(false);
  };

  const formatMessageTime = (timestamp: string) => {
    return formatDistanceToNow(new Date(timestamp), { addSuffix: true });
  };

  if (!selectedConversation) {
    return (
      <Card className="h-full flex items-center justify-center">
        <CardContent className="text-center">
          <div className="space-y-4">
            <div className="text-6xl mb-4">💬</div>
            <h3 className="text-xl font-semibold">Select a Conversation</h3>
            <p className="text-muted-foreground">
              Choose a conversation from the list to start messaging
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const otherParticipantId = user ? getOtherParticipant(selectedConversation, user.id) : null;

  return (
    <Card className="h-full flex flex-col">
      {/* Chat Header */}
      <CardHeader className="flex-row items-center justify-between space-y-0 pb-4 border-b">
        <div className="flex items-center space-x-3">
          <Button variant="ghost" size="sm" onClick={onBackToList} className="lg:hidden">
            ←
          </Button>
          <Avatar>
            <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${otherParticipantId}`} />
            <AvatarFallback>👤</AvatarFallback>
          </Avatar>
          <div>
            <h3 className="font-semibold">Match #{otherParticipantId?.slice(-4)}</h3>
            <p className="text-sm text-muted-foreground">Online now</p>
          </div>
          <Badge variant="secondary" className="ml-2">
            <Heart className="w-3 h-3 mr-1" />
            Matched
          </Badge>
        </div>
        
        <div className="flex items-center space-x-2">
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

      {/* Messages Area */}
      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-full p-4">
          <div className="space-y-4">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${
                  message.sender_id === user?.id ? "justify-end" : "justify-start"
                }`}
              >
                <div className={`max-w-xs lg:max-w-md`}>
                  <div
                    className={`p-3 rounded-lg ${
                      message.sender_id === user?.id
                        ? "bg-primary text-primary-foreground ml-8"
                        : "bg-muted mr-8"
                    }`}
                  >
                    <p className="text-sm">{message.content}</p>
                  </div>
                  <p className="text-xs text-muted-foreground mt-1 px-1">
                    {formatMessageTime(message.created_at)}
                    {message.sender_id === user?.id && (
                      <span className="ml-2">
                        {message.is_read ? "✓✓" : "✓"}
                      </span>
                    )}
                  </p>
                </div>
              </div>
            ))}
            
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-muted p-3 rounded-lg mr-8">
                  <div className="flex space-x-1">
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" />
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.1s' }} />
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: '0.2s' }} />
                  </div>
                </div>
              </div>
            )}
            
            <div ref={messagesEndRef} />
          </div>
        </ScrollArea>
      </CardContent>

      {/* Message Input */}
      <div className="p-4 border-t">
        <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
          <Button type="button" variant="ghost" size="sm">
            <Smile className="w-4 h-4" />
          </Button>
          
          <Input
            value={messageText}
            onChange={(e) => setMessageText(e.target.value)}
            placeholder="Type a message..."
            className="flex-1"
            disabled={loading}
          />
          
          <Button 
            type="submit" 
            size="sm"
            disabled={loading || !messageText.trim()}
          >
            <Send className="w-4 h-4" />
          </Button>
        </form>
        
        <p className="text-xs text-muted-foreground mt-2 text-center">
          Be respectful and kind in your conversations 💕
        </p>
      </div>
    </Card>
  );
}