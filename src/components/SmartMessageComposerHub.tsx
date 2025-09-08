import { useState, useEffect } from "react";
import { MessageSquare, Lightbulb, Target, TrendingUp, Send, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useConciergePersonality } from "@/hooks/useConciergePersonality";
import { useNavigate } from "react-router-dom";

interface MessageSuggestion {
  id: string;
  text: string;
  tone: string;
  effectiveness: number;
  reasoning: string;
}

interface ConversationAnalysis {
  sentiment: string;
  engagement_level: number;
  conversation_health: string;
  suggestions: string[];
  red_flags: string[];
  next_steps: string[];
}

interface MessageCoaching {
  score: number;
  feedback: string;
  improvements: string[];
  tone_analysis: string;
  engagement_potential: number;
}

export default function SmartMessageComposerHub() {
  const [currentMessage, setCurrentMessage] = useState("");
  const [suggestions, setSuggestions] = useState<MessageSuggestion[]>([]);
  const [coaching, setCoaching] = useState<MessageCoaching | null>(null);
  const [conversationHistory, setConversationHistory] = useState("");
  const [analysis, setAnalysis] = useState<ConversationAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedContext, setSelectedContext] = useState("first_message");

  const { activePersonality, loading: personalityLoading } = useConciergePersonality();
  const { toast } = useToast();
  const navigate = useNavigate();

  const contextOptions = [
    { value: "first_message", label: "First Message", description: "Opening conversation" },
    { value: "follow_up", label: "Follow-up", description: "Continuing conversation" },
    { value: "asking_out", label: "Asking Out", description: "Planning a date" },
    { value: "flirting", label: "Flirting", description: "Playful conversation" },
    { value: "getting_personal", label: "Getting Personal", description: "Deeper topics" },
    { value: "conflict_resolution", label: "Conflict Resolution", description: "Addressing issues" }
  ];

  const generateSuggestions = async () => {
    if (!activePersonality) {
      toast({
        title: "No Personality Selected",
        description: "Please select a concierge personality first.",
        variant: "destructive"
      });
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('smart-message-composer', {
        body: {
          action: 'generate_suggestions',
          context: selectedContext,
          conversation_history: conversationHistory,
          personality_id: activePersonality.id
        }
      });

      if (error) throw error;

      setSuggestions(data.suggestions || []);
      
      toast({
        title: "Suggestions Generated",
        description: `Generated ${data.suggestions?.length || 0} message suggestions.`
      });

    } catch (error) {
      console.error('Suggestion error:', error);
      toast({
        title: "Generation Failed",
        description: "Unable to generate suggestions. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const analyzeMessage = async () => {
    if (!currentMessage.trim() || !activePersonality) return;

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('smart-message-composer', {
        body: {
          action: 'analyze_message',
          message: currentMessage,
          context: selectedContext,
          conversation_history: conversationHistory,
          personality_id: activePersonality.id
        }
      });

      if (error) throw error;

      setCoaching(data.coaching);

    } catch (error) {
      console.error('Analysis error:', error);
      toast({
        title: "Analysis Failed",
        description: "Unable to analyze message. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const analyzeConversation = async () => {
    if (!conversationHistory.trim() || !activePersonality) return;

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('smart-message-composer', {
        body: {
          action: 'analyze_conversation',
          conversation_history: conversationHistory,
          personality_id: activePersonality.id
        }
      });

      if (error) throw error;

      setAnalysis(data.analysis);

    } catch (error) {
      console.error('Conversation analysis error:', error);
      toast({
        title: "Analysis Failed",
        description: "Unable to analyze conversation. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const useSuggestion = (suggestion: MessageSuggestion) => {
    setCurrentMessage(suggestion.text);
    toast({
      title: "Suggestion Applied",
      description: "Message updated with suggestion. You can edit it further."
    });
  };

  useEffect(() => {
    if (currentMessage.trim() && activePersonality) {
      const debounceTimer = setTimeout(() => {
        analyzeMessage();
      }, 1000);

      return () => clearTimeout(debounceTimer);
    }
  }, [currentMessage, selectedContext]);

  if (personalityLoading) {
    return (
      <Card className="w-full max-w-6xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Smart Message Coaching
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-muted-foreground">Loading your concierge personality...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!activePersonality) {
    return (
      <Card className="w-full max-w-6xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Smart Message Coaching
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-muted-foreground mb-4">
              Please select a concierge personality to access message coaching.
            </p>
            <Button variant="outline" onClick={() => navigate('/concierge')}>
              Select Personality
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            Smart Message Coaching with {activePersonality.name}
          </CardTitle>
          <p className="text-muted-foreground">
            Get AI-powered suggestions and coaching to improve your dating conversations
          </p>
        </CardHeader>
      </Card>

      <Tabs defaultValue="composer" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="composer">Message Composer</TabsTrigger>
          <TabsTrigger value="suggestions">Suggestions</TabsTrigger>
          <TabsTrigger value="analysis">Conversation Analysis</TabsTrigger>
        </TabsList>

        {/* Message Composer Tab */}
        <TabsContent value="composer" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Message Input */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Compose Your Message</CardTitle>
                <div className="flex flex-wrap gap-2">
                  {contextOptions.map((option) => (
                    <Badge
                      key={option.value}
                      variant={selectedContext === option.value ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => setSelectedContext(option.value)}
                    >
                      {option.label}
                    </Badge>
                  ))}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <Textarea
                  placeholder="Type your message here..."
                  value={currentMessage}
                  onChange={(e) => setCurrentMessage(e.target.value)}
                  className="min-h-32"
                />
                <div className="flex gap-2">
                  <Button 
                    onClick={analyzeMessage} 
                    disabled={!currentMessage.trim() || isLoading}
                    className="flex-1"
                  >
                    <Target className="h-4 w-4 mr-2" />
                    Analyze Message
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Message Coaching */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Message Coaching</CardTitle>
              </CardHeader>
              <CardContent>
                {coaching ? (
                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">Score:</span>
                      <Badge variant={coaching.score >= 80 ? "default" : coaching.score >= 60 ? "secondary" : "destructive"}>
                        {coaching.score}/100
                      </Badge>
                    </div>
                    
                    <div>
                      <h4 className="font-medium mb-2">Feedback</h4>
                      <p className="text-sm text-muted-foreground">{coaching.feedback}</p>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2">Tone Analysis</h4>
                      <p className="text-sm text-muted-foreground">{coaching.tone_analysis}</p>
                    </div>

                    {coaching.improvements.length > 0 && (
                      <div>
                        <h4 className="font-medium mb-2">Improvements</h4>
                        <ul className="text-sm text-muted-foreground space-y-1">
                          {coaching.improvements.map((improvement, index) => (
                            <li key={index} className="flex items-start gap-2">
                              <span className="text-primary">•</span>
                              {improvement}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    <div className="flex items-center gap-2">
                      <TrendingUp className="h-4 w-4" />
                      <span className="text-sm">Engagement Potential: {coaching.engagement_potential}%</span>
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Target className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>Type a message to get coaching feedback</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Suggestions Tab */}
        <TabsContent value="suggestions" className="space-y-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-lg">Message Suggestions</CardTitle>
              <Button onClick={generateSuggestions} disabled={isLoading}>
                <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? 'animate-spin' : ''}`} />
                Generate New
              </Button>
            </CardHeader>
            <CardContent>
              <div className="mb-4">
                <label className="text-sm font-medium mb-2 block">Context</label>
                <div className="flex flex-wrap gap-2">
                  {contextOptions.map((option) => (
                    <Badge
                      key={option.value}
                      variant={selectedContext === option.value ? "default" : "outline"}
                      className="cursor-pointer"
                      onClick={() => setSelectedContext(option.value)}
                    >
                      {option.label}
                    </Badge>
                  ))}
                </div>
              </div>

              <ScrollArea className="h-96">
                {suggestions.length > 0 ? (
                  <div className="space-y-4">
                    {suggestions.map((suggestion) => (
                      <Card key={suggestion.id} className="p-4">
                        <div className="space-y-3">
                          <div className="flex items-start justify-between">
                            <p className="text-sm flex-1">{suggestion.text}</p>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => useSuggestion(suggestion)}
                            >
                              <Send className="h-3 w-3 mr-1" />
                              Use
                            </Button>
                          </div>
                          
                          <div className="flex items-center gap-4 text-xs text-muted-foreground">
                            <span>Tone: {suggestion.tone}</span>
                            <span>Effectiveness: {suggestion.effectiveness}%</span>
                          </div>
                          
                          <p className="text-xs text-muted-foreground">{suggestion.reasoning}</p>
                        </div>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    <Lightbulb className="h-8 w-8 mx-auto mb-2 opacity-50" />
                    <p>Click "Generate New" to get message suggestions</p>
                  </div>
                )}
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Conversation Analysis Tab */}
        <TabsContent value="analysis" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Conversation Analysis</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Conversation History</label>
                <Textarea
                  placeholder="Paste your conversation history here for analysis..."
                  value={conversationHistory}
                  onChange={(e) => setConversationHistory(e.target.value)}
                  className="min-h-32"
                />
              </div>
              
              <Button 
                onClick={analyzeConversation} 
                disabled={!conversationHistory.trim() || isLoading}
              >
                <TrendingUp className="h-4 w-4 mr-2" />
                Analyze Conversation
              </Button>

              {analysis && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                  <Card className="p-4">
                    <h4 className="font-medium mb-3">Conversation Health</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Sentiment:</span>
                        <Badge variant="outline">{analysis.sentiment}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Engagement:</span>
                        <span className="text-sm">{analysis.engagement_level}/10</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Health:</span>
                        <Badge variant={analysis.conversation_health === 'Healthy' ? 'default' : 'secondary'}>
                          {analysis.conversation_health}
                        </Badge>
                      </div>
                    </div>
                  </Card>

                  <Card className="p-4">
                    <h4 className="font-medium mb-3">Suggestions</h4>
                    <ul className="text-sm space-y-1">
                      {analysis.suggestions.map((suggestion, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-primary">•</span>
                          {suggestion}
                        </li>
                      ))}
                    </ul>
                  </Card>

                  {analysis.red_flags.length > 0 && (
                    <Card className="p-4">
                      <h4 className="font-medium mb-3 text-destructive">Red Flags</h4>
                      <ul className="text-sm space-y-1">
                        {analysis.red_flags.map((flag, index) => (
                          <li key={index} className="flex items-start gap-2">
                            <span className="text-destructive">⚠</span>
                            {flag}
                          </li>
                        ))}
                      </ul>
                    </Card>
                  )}

                  <Card className="p-4">
                    <h4 className="font-medium mb-3">Next Steps</h4>
                    <ul className="text-sm space-y-1">
                      {analysis.next_steps.map((step, index) => (
                        <li key={index} className="flex items-start gap-2">
                          <span className="text-primary">→</span>
                          {step}
                        </li>
                      ))}
                    </ul>
                  </Card>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}