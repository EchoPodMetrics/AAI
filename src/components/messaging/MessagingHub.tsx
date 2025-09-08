import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useMessaging, type Conversation } from "@/hooks/useMessaging";
import { useAuth } from "@/hooks/useAuth";
import EnhancedChatInterface from "./EnhancedChatInterface";
import { Search, MessageCircle, Heart, Star, Filter } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function MessagingHub() {
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [showMobileChat, setShowMobileChat] = useState(false);
  
  const { user } = useAuth();
  const { 
    loading, 
    conversations, 
    getConversations, 
    getUnreadCount, 
    getOtherParticipant 
  } = useMessaging();

  useEffect(() => {
    getConversations();
  }, []);

  const handleConversationSelect = (conversation: Conversation) => {
    setSelectedConversation(conversation);
    setShowMobileChat(true);
  };

  const handleBackToList = () => {
    setShowMobileChat(false);
    setSelectedConversation(null);
  };

  const filteredConversations = conversations.filter(conv => {
    const otherParticipantId = user ? getOtherParticipant(conv, user.id) : "";
    const searchMatch = otherParticipantId.toLowerCase().includes(searchQuery.toLowerCase());
    
    switch (activeTab) {
      case "unread":
        return searchMatch && user && getUnreadCount(conv, user.id) > 0;
      case "matches":
        return searchMatch;
      default:
        return searchMatch;
    }
  });

  const formatLastMessage = (conversation: Conversation) => {
    const lastMessage = conversation.messages?.[0];
    if (!lastMessage) return "No messages yet";
    
    const isMyMessage = lastMessage.sender_id === user?.id;
    const prefix = isMyMessage ? "You: " : "";
    const content = lastMessage.content.length > 30 
      ? lastMessage.content.substring(0, 30) + "..."
      : lastMessage.content;
    
    return prefix + content;
  };

  const getTotalUnreadCount = () => {
    if (!user) return 0;
    return conversations.reduce((total, conv) => {
      return total + getUnreadCount(conv, user.id);
    }, 0);
  };

  return (
    <div className="h-full flex flex-col lg:flex-row gap-4">
      <div className={`w-full lg:w-96 ${showMobileChat ? 'hidden lg:block' : 'block'}`}>
        <Card className="h-full">
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center">
                <MessageCircle className="w-5 h-5 mr-2" />
                Messages
              </span>
              {getTotalUnreadCount() > 0 && (
                <Badge variant="destructive" className="rounded-full">
                  {getTotalUnreadCount()}
                </Badge>
              )}
            </CardTitle>
            
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="all" className="text-xs">
                  All ({conversations.length})
                </TabsTrigger>
                <TabsTrigger value="unread" className="text-xs">
                  Unread ({getTotalUnreadCount()})
                </TabsTrigger>
                <TabsTrigger value="matches" className="text-xs">
                  <Heart className="w-3 h-3 mr-1" />
                  Matches
                </TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>
          
          <CardContent className="p-0 pb-4">
            <ScrollArea className="h-[600px]">
              {loading ? (
                <div className="p-4 space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="flex items-center space-x-3 p-3 rounded-lg bg-muted/50 animate-pulse">
                      <div className="w-12 h-12 bg-muted rounded-full" />
                      <div className="flex-1 space-y-2">
                        <div className="w-24 h-3 bg-muted rounded" />
                        <div className="w-32 h-3 bg-muted rounded" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : filteredConversations.length === 0 ? (
                <div className="p-8 text-center">
                  <MessageCircle className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                  <h3 className="font-medium mb-2">No conversations found</h3>
                  <p className="text-sm text-muted-foreground">
                    {searchQuery 
                      ? "Try adjusting your search terms"
                      : "Start matching to begin conversations!"
                    }
                  </p>
                </div>
              ) : (
                <div className="px-2">
                  {filteredConversations.map((conversation) => {
                    const otherParticipantId = user ? getOtherParticipant(conversation, user.id) : "";
                    const unreadCount = user ? getUnreadCount(conversation, user.id) : 0;
                    const isSelected = selectedConversation?.id === conversation.id;
                    
                    return (
                      <div
                        key={conversation.id}
                        className={`flex items-center space-x-3 p-3 rounded-lg cursor-pointer transition-colors hover:bg-muted/50 ${
                          isSelected ? 'bg-muted' : ''
                        }`}
                        onClick={() => handleConversationSelect(conversation)}
                      >
                        <div className="relative">
                          <Avatar>
                            <AvatarImage src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${otherParticipantId}`} />
                            <AvatarFallback>👤</AvatarFallback>
                          </Avatar>
                          
                          <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 border-2 border-background rounded-full" />
                        </div>
                        
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between">
                            <h4 className="font-medium truncate">
                              Match #{otherParticipantId.slice(-4)}
                            </h4>
                            <div className="flex items-center space-x-1">
                              {unreadCount > 0 && (
                                <Badge variant="destructive" className="text-xs rounded-full min-w-[20px] h-5 flex items-center justify-center p-1">
                                  {unreadCount}
                                </Badge>
                              )}
                              <Heart className="w-3 h-3 text-red-500" />
                            </div>
                          </div>
                          
                          <p className="text-sm text-muted-foreground truncate">
                            {formatLastMessage(conversation)}
                          </p>
                          
                          <p className="text-xs text-muted-foreground">
                            {formatDistanceToNow(new Date(conversation.last_message_at), { addSuffix: true })}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
      
      <div className={`flex-1 ${showMobileChat ? 'block' : 'hidden lg:block'}`}>
        <EnhancedChatInterface 
          selectedConversation={selectedConversation}
          onBackToList={handleBackToList}
        />
      </div>
    </div>
  );
}