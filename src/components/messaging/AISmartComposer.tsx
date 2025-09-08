import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Sparkles, 
  Send, 
  RefreshCw, 
  MessageSquare, 
  Heart, 
  Lightbulb,
  Zap,
  Target
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useConciergePersonality } from "@/hooks/useConciergePersonality";

interface MessageSuggestion {
  id: string;
  type: 'opener' | 'response' | 'follow_up' | 'flirty';
  content: string;
  reasoning: string;
  tone: string;
  confidence_score: number;
}

interface AISmartComposerProps {
  recipientProfile?: any;
  conversationContext?: string[];
  onSendMessage: (message: string) => void;
  isLoading?: boolean;
}

export default function AISmartComposer({ 
  recipientProfile, 
  conversationContext, 
  onSendMessage, 
  isLoading 
}: AISmartComposerProps) {
  const [message, setMessage] = useState("");
  const [suggestions, setSuggestions] = useState<MessageSuggestion[]>([]);
  const [generating, setGenerating] = useState(false);
  const [activeTab, setActiveTab] = useState("compose");
  
  const { user } = useAuth();
  const { activePersonality } = useConciergePersonality();
  const { toast } = useToast();

  const generateSuggestions = async (type: 'opener' | 'response' | 'follow_up' | 'flirty') => {
    if (!user || !activePersonality) return;

    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('smart-message-composer', {
        body: {
          action: 'generate_suggestions',
          suggestion_type: type,
          recipient_profile: recipientProfile,
          conversation_context: conversationContext?.slice(-5) || [], // Last 5 messages
          personality_id: activePersonality.id,
          user_id: user.id
        }
      });

      if (error) throw error;
      setSuggestions(data.suggestions || []);
      setActiveTab("suggestions");
      
      toast({
        title: "AI Suggestions Ready! ✨",
        description: `Generated ${data.suggestions?.length || 0} personalized message ideas`
      });
    } catch (error) {
      console.error('Error generating suggestions:', error);
      toast({
        title: "Generation Failed",
        description: "Failed to generate message suggestions",
        variant: "destructive"
      });
    } finally {
      setGenerating(false);
    }
  };

  const analyzeTone = async () => {
    if (!message.trim() || !activePersonality) return;

    try {
      const { data, error } = await supabase.functions.invoke('smart-message-composer', {
        body: {
          action: 'analyze_tone',
          message_content: message,
          personality_id: activePersonality.id,
          recipient_profile: recipientProfile
        }
      });

      if (error) throw error;

      toast({
        title: `Tone Analysis: ${data.analysis.tone}`,
        description: `Confidence: ${data.analysis.confidence_score}/10 - ${data.analysis.feedback}`
      });
    } catch (error) {
      console.error('Error analyzing tone:', error);
    }
  };

  const improveSuggestion = async (currentMessage: string) => {
    if (!currentMessage.trim() || !activePersonality) return;

    setGenerating(true);
    try {
      const { data, error } = await supabase.functions.invoke('smart-message-composer', {
        body: {
          action: 'improve_message',
          original_message: currentMessage,
          personality_id: activePersonality.id,
          recipient_profile: recipientProfile,
          conversation_context: conversationContext?.slice(-3) || []
        }
      });

      if (error) throw error;
      
      setMessage(data.improved_message);
      toast({
        title: "Message Enhanced! ⚡",
        description: data.improvement_reasoning
      });
    } catch (error) {
      console.error('Error improving message:', error);
      toast({
        title: "Enhancement Failed",
        description: "Failed to enhance message",
        variant: "destructive"
      });
    } finally {
      setGenerating(false);
    }
  };

  const handleSuggestionClick = (suggestion: MessageSuggestion) => {
    setMessage(suggestion.content);
    setActiveTab("compose");
  };

  const getSuggestionIcon = (type: string) => {
    switch (type) {
      case 'opener': return <Zap className="w-4 h-4" />;
      case 'response': return <MessageSquare className="w-4 h-4" />;
      case 'follow_up': return <Target className="w-4 h-4" />;
      case 'flirty': return <Heart className="w-4 h-4" />;
      default: return <Sparkles className="w-4 h-4" />;
    }
  };

  const getConfidenceColor = (score: number) => {
    if (score >= 8) return "text-green-600";
    if (score >= 6) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="w-5 h-5" />
          AI Message Composer
        </CardTitle>
        <CardDescription>
          Craft the perfect message with AI assistance
        </CardDescription>
      </CardHeader>
      
      <CardContent>
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="compose">Compose</TabsTrigger>
            <TabsTrigger value="suggestions">
              AI Suggestions {suggestions.length > 0 && `(${suggestions.length})`}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="compose" className="space-y-4 mt-4">
            <div className="space-y-3">
              <Textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message here..."
                rows={4}
                className="resize-none"
              />
              
              <div className="flex flex-wrap gap-2">
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => generateSuggestions('opener')}
                  disabled={generating}
                >
                  <Zap className="w-4 h-4 mr-1" />
                  Opener Ideas
                </Button>
                
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => generateSuggestions('response')}
                  disabled={generating || !conversationContext?.length}
                >
                  <MessageSquare className="w-4 h-4 mr-1" />
                  Response Ideas
                </Button>
                
                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => generateSuggestions('flirty')}
                  disabled={generating}
                >
                  <Heart className="w-4 h-4 mr-1" />
                  Flirty Ideas
                </Button>

                <Button 
                  size="sm" 
                  variant="outline" 
                  onClick={() => improveSuggestion(message)}
                  disabled={generating || !message.trim()}
                >
                  <RefreshCw className="w-4 h-4 mr-1" />
                  Enhance
                </Button>

                <Button 
                  size="sm" 
                  variant="ghost" 
                  onClick={analyzeTone}
                  disabled={!message.trim()}
                >
                  <Lightbulb className="w-4 h-4 mr-1" />
                  Analyze Tone
                </Button>
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Button 
                onClick={() => onSendMessage(message)}
                disabled={!message.trim() || isLoading}
                className="flex-1"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                    Sending...
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 mr-2" />
                    Send Message
                  </>
                )}
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="suggestions" className="space-y-4 mt-4">
            {generating ? (
              <div className="text-center py-8">
                <Sparkles className="w-8 h-8 mx-auto mb-2 animate-pulse text-primary" />
                <p className="text-sm text-muted-foreground">Generating AI suggestions...</p>
              </div>
            ) : suggestions.length > 0 ? (
              <div className="space-y-3">
                {suggestions.map((suggestion, index) => (
                  <Card 
                    key={suggestion.id || index} 
                    className="cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => handleSuggestionClick(suggestion)}
                  >
                    <CardContent className="p-4">
                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            {getSuggestionIcon(suggestion.type)}
                            <Badge variant="secondary" className="text-xs">
                              {suggestion.type}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {suggestion.tone}
                            </Badge>
                          </div>
                          <div className={`text-sm font-medium ${getConfidenceColor(suggestion.confidence_score)}`}>
                            {suggestion.confidence_score}/10
                          </div>
                        </div>
                        
                        <p className="text-sm font-medium">{suggestion.content}</p>
                        
                        {suggestion.reasoning && (
                          <p className="text-xs text-muted-foreground">
                            💡 {suggestion.reasoning}
                          </p>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <MessageSquare className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                <p className="text-sm text-muted-foreground mb-4">No suggestions yet</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  <Button 
                    size="sm" 
                    onClick={() => generateSuggestions('opener')}
                    disabled={generating}
                  >
                    Get Opener Ideas
                  </Button>
                  {conversationContext?.length && (
                    <Button 
                      size="sm" 
                      onClick={() => generateSuggestions('response')}
                      disabled={generating}
                    >
                      Get Response Ideas
                    </Button>
                  )}
                </div>
              </div>
            )}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}