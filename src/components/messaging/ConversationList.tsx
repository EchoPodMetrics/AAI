import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { MessageCircle, Search, Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { useRealTimeChat, Conversation } from '@/hooks/useRealTimeChat';

interface ConversationListProps {
  selectedConversation: Conversation | null;
  onSelectConversation: (conversation: Conversation) => void;
  onNewConversation: () => void;
  className?: string;
}

export default function ConversationList({
  selectedConversation,
  onSelectConversation,
  onNewConversation,
  className = ""
}: ConversationListProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const { conversations, loading, getTotalUnreadCount } = useRealTimeChat();

  const filteredConversations = conversations.filter(conv => {
    const participantName = conv.other_participant.cloaked_name || conv.other_participant.display_name;
    return participantName?.toLowerCase().includes(searchQuery.toLowerCase());
  });

  const totalUnread = getTotalUnreadCount();

  return (
    <Card className={`h-full flex flex-col ${className}`}>
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5" />
            Messages
            {totalUnread > 0 && (
              <Badge variant="destructive" className="ml-2">
                {totalUnread}
              </Badge>
            )}
          </CardTitle>
          <Button
            variant="ghost"
            size="sm"
            onClick={onNewConversation}
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search conversations..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
      </CardHeader>

      <CardContent className="flex-1 p-0">
        <ScrollArea className="h-full">
          {loading ? (
            <div className="p-4 text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="text-sm text-muted-foreground mt-2">Loading conversations...</p>
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="p-4 text-center">
              {searchQuery ? (
                <div>
                  <p className="text-sm text-muted-foreground">No conversations found</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Try a different search term
                  </p>
                </div>
              ) : (
                <div>
                  <MessageCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-sm text-muted-foreground">No conversations yet</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={onNewConversation}
                    className="mt-2"
                  >
                    Start a conversation
                  </Button>
                </div>
              )}
            </div>
          ) : (
            <div className="divide-y">
              {filteredConversations.map((conversation) => (
                <ConversationItem
                  key={conversation.id}
                  conversation={conversation}
                  isSelected={selectedConversation?.id === conversation.id}
                  onClick={() => onSelectConversation(conversation)}
                />
              ))}
            </div>
          )}
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

interface ConversationItemProps {
  conversation: Conversation;
  isSelected: boolean;
  onClick: () => void;
}

function ConversationItem({ conversation, isSelected, onClick }: ConversationItemProps) {
  const otherParticipant = conversation.other_participant;
  const displayName = otherParticipant.cloaked_name || otherParticipant.display_name;
  const lastMessage = conversation.last_message;

  return (
    <div
      className={`p-4 cursor-pointer hover:bg-muted/50 transition-colors ${
        isSelected ? 'bg-muted' : ''
      }`}
      onClick={onClick}
    >
      <div className="flex items-center gap-3">
        <div className="relative">
          <Avatar className="w-12 h-12">
            <AvatarImage src={otherParticipant.avatar_url} />
            <AvatarFallback>
              {displayName?.split(' ').map(n => n[0]).join('').slice(0, 2)}
            </AvatarFallback>
          </Avatar>
          {/* Online status dot */}
          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-background rounded-full"></div>
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <h3 className="font-semibold text-sm truncate">
                {displayName}
              </h3>
              {otherParticipant.cloaked_name && (
                <Badge variant="outline" className="text-xs">
                  Anonymous
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-1">
              {conversation.unread_count > 0 && (
                <Badge variant="destructive" className="text-xs">
                  {conversation.unread_count}
                </Badge>
              )}
              {lastMessage && (
                <span className="text-xs text-muted-foreground">
                  {formatDistanceToNow(new Date(lastMessage.created_at), { addSuffix: true })}
                </span>
              )}
            </div>
          </div>

          {lastMessage && (
            <p className="text-sm text-muted-foreground truncate mt-1">
              {lastMessage.content}
            </p>
          )}

          {conversation.is_blocked && (
            <div className="mt-1">
              <Badge variant="secondary" className="text-xs">
                {conversation.blocked_by_me ? 'Blocked' : 'Blocked you'}
              </Badge>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}