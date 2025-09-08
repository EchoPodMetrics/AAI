import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Sparkles, 
  MessageSquare, 
  Lightbulb, 
  TrendingUp,
  Copy,
  RefreshCw,
  Brain,
  Heart
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface Message {
  id: string;
  sender_id: string;
  content: string;
  created_at: string;
}

interface AIConversationHelperProps {
  conversationId: string;
  messages: Message[];
  currentUserId: string;
  otherUserId: string;
  matchData?: any;
  onSuggestionSelect: (suggestion: string) => void;
}

const AIConversationHelper: React.FC<AIConversationHelperProps> = ({
  conversationId,
  messages,
  currentUserId,
  otherUserId,
  matchData,
  onSuggestionSelect
}) => {
  const [loading, setLoading] = useState(false);
  const [replySuggestions, setReplySuggestions] = useState<any[]>([]);
  const [conversationInsights, setConversationInsights] = useState<any>(null);
  const [iceBreakers, setIceBreakers] = useState<any[]>([]);
  const [conversationStarters, setConversationStarters] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState('suggestions');

  const getAIHelp = async (analysisType: string) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('ai-conversation-helper', {
        body: {
          conversationId,
          messageHistory: messages.map(m => ({
            sender_id: m.sender_id,
            content: m.content,
            created_at: m.created_at
          })),
          analysisType,
          userId: currentUserId,
          matchData
        }
      });

      if (error) throw error;

      switch (analysisType) {
        case 'reply_suggestions':
          setReplySuggestions(data.data.suggestions || []);
          break;
        case 'conversation_insights':
          setConversationInsights(data.data);
          break;
        case 'ice_breakers':
          setIceBreakers(data.data.ice_breakers || []);
          break;
        case 'conversation_starters':
          setConversationStarters(data.data.topics || []);
          break;
      }

      toast.success('AI insights generated!');
    } catch (error) {
      console.error('Error getting AI help:', error);
      toast.error('Failed to get AI suggestions');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const renderReplySuggestions = () => (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-medium">Smart Reply Suggestions</h4>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => getAIHelp('reply_suggestions')}
          disabled={loading || messages.length === 0}
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Generate
        </Button>
      </div>

      {replySuggestions.length > 0 && (
        <div className="space-y-2">
          {replySuggestions.map((suggestion, index) => (
            <Card key={index} className="cursor-pointer hover:bg-muted/50 transition-colors">
              <CardContent className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <p className="text-sm">{suggestion.text}</p>
                    <Badge variant="secondary" className="mt-1 text-xs">
                      {suggestion.tone}
                    </Badge>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(suggestion.text)}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onSuggestionSelect(suggestion.text)}
                    >
                      <MessageSquare className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );

  const renderConversationInsights = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-medium">Conversation Analysis</h4>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => getAIHelp('conversation_insights')}
          disabled={loading || messages.length < 3}
        >
          <Brain className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Analyze
        </Button>
      </div>

      {conversationInsights && (
        <div className="space-y-3">
          {/* Conversation Health */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center gap-2">
                <TrendingUp className="h-4 w-4" />
                Conversation Health
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 mb-2">
                <div className="text-2xl font-bold text-primary">
                  {conversationInsights.conversation_health?.score || 'N/A'}/10
                </div>
                <div className="text-sm text-muted-foreground">
                  {conversationInsights.conversation_health?.explanation}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Shared Interests */}
          {conversationInsights.shared_interests?.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Heart className="h-4 w-4" />
                  Shared Interests
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-1">
                  {conversationInsights.shared_interests.map((interest: string, index: number) => (
                    <Badge key={index} variant="secondary">
                      {interest}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Suggestions */}
          {conversationInsights.suggestions?.length > 0 && (
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm flex items-center gap-2">
                  <Lightbulb className="h-4 w-4" />
                  Improvement Suggestions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2 text-sm">
                  {conversationInsights.suggestions.map((suggestion: string, index: number) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-primary">•</span>
                      <span>{suggestion}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );

  const renderIceBreakers = () => (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-medium">Ice Breakers</h4>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => getAIHelp('ice_breakers')}
          disabled={loading}
        >
          <Sparkles className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Generate
        </Button>
      </div>

      {iceBreakers.length > 0 && (
        <div className="space-y-2">
          {iceBreakers.map((iceBreaker, index) => (
            <Card key={index} className="cursor-pointer hover:bg-muted/50 transition-colors">
              <CardContent className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <p className="text-sm mb-1">{iceBreaker.message}</p>
                    <Badge variant="outline" className="text-xs">
                      {iceBreaker.focus}
                    </Badge>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(iceBreaker.message)}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onSuggestionSelect(iceBreaker.message)}
                    >
                      <MessageSquare className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );

  const renderConversationStarters = () => (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h4 className="font-medium">Conversation Topics</h4>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => getAIHelp('conversation_starters')}
          disabled={loading}
        >
          <MessageSquare className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          Generate
        </Button>
      </div>

      {conversationStarters.length > 0 && (
        <div className="space-y-2">
          {conversationStarters.map((starter, index) => (
            <Card key={index} className="cursor-pointer hover:bg-muted/50 transition-colors">
              <CardContent className="p-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1">
                    <p className="text-sm mb-1">{starter.topic}</p>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-xs">
                        {starter.category}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {starter.why}
                      </span>
                    </div>
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(starter.topic)}
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => onSuggestionSelect(starter.topic)}
                    >
                      <MessageSquare className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          AI Conversation Assistant
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="suggestions">Replies</TabsTrigger>
            <TabsTrigger value="insights">Insights</TabsTrigger>
            <TabsTrigger value="icebreakers">Ice Breakers</TabsTrigger>
            <TabsTrigger value="topics">Topics</TabsTrigger>
          </TabsList>
          
          <div className="mt-4">
            <ScrollArea className="h-[400px]">
              <TabsContent value="suggestions" className="mt-0">
                {renderReplySuggestions()}
              </TabsContent>
              <TabsContent value="insights" className="mt-0">
                {renderConversationInsights()}
              </TabsContent>
              <TabsContent value="icebreakers" className="mt-0">
                {renderIceBreakers()}
              </TabsContent>
              <TabsContent value="topics" className="mt-0">
                {renderConversationStarters()}
              </TabsContent>
            </ScrollArea>
          </div>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default AIConversationHelper;