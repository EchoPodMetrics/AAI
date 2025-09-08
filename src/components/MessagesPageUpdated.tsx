import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import NavigationHeader from '@/components/NavigationHeader';
import ConversationList from '@/components/ConversationList';
import RealtimeChat from '@/components/RealtimeChat';
import ConciergeFloatingButton from '@/components/ConciergeFloatingButton';

const MessagesPageUpdated = () => {
  const { conversationId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [selectedConversation, setSelectedConversation] = useState<{
    conversationId: string;
    otherUserId: string;
  } | null>(null);

  // If URL has conversationId, use it, otherwise use state
  const activeConversationId = conversationId || selectedConversation?.conversationId;
  const activeOtherUserId = selectedConversation?.otherUserId;

  const handleSelectConversation = (convId: string, otherUserId: string) => {
    setSelectedConversation({ conversationId: convId, otherUserId });
    navigate(`/messages/${convId}`);
  };

  const handleBackToList = () => {
    setSelectedConversation(null);
    navigate('/messages');
  };

  const handleStartPersonalGrowth = () => {
    navigate('/personal-growth');
  };

  const handleDiscoverMatches = () => {
    navigate('/matches');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
        <NavigationHeader title="Messages" />
        <main className="container mx-auto px-4 py-8">
          <h1 className="text-4xl font-bold text-center mb-8">Messages</h1>
          <div className="text-center">
            <p className="text-muted-foreground">Please sign in to view your messages.</p>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
      <NavigationHeader title={activeConversationId ? "Chat" : "Messages"} />
      
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {!activeConversationId && <h1 className="text-4xl font-bold text-center mb-8">Messages</h1>}
        {activeConversationId && activeOtherUserId ? (
          <RealtimeChat
            conversationId={activeConversationId}
            otherUserId={activeOtherUserId}
            onBack={handleBackToList}
          />
        ) : (
          <ConversationList
            onSelectConversation={handleSelectConversation}
            onStartPersonalGrowth={handleStartPersonalGrowth}
            onDiscoverMatches={handleDiscoverMatches}
          />
        )}
      </main>
      <ConciergeFloatingButton context="dating" />
    </div>
  );
};

export default MessagesPageUpdated;