import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  Send, 
  Sparkles, 
  Wand2, 
  MessageCircle, 
  RefreshCw,
  Check,
  X
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface SmartMessageComposerProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
  disabled?: boolean;
  placeholder?: string;
  conversationId?: string;
  messageHistory?: any[];
  currentUserId?: string;
}

const SmartMessageComposer: React.FC<SmartMessageComposerProps> = ({
  value,
  onChange,
  onSend,
  disabled,
  placeholder = "Type a message...",
  conversationId,
  messageHistory = [],
  currentUserId
}) => {
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [messageAnalysis, setMessageAnalysis] = useState<any>(null);

  // Auto-analyze message as user types
  useEffect(() => {
    if (value.length > 10) {
      analyzeMessage(value);
    }
  }, [value]);

  const analyzeMessage = async (message: string) => {
    if (!message.trim() || message.length < 10) return;

    try {
      // Simple analysis without API call for demo
      const analysis = {
        tone: detectTone(message),
        length: message.length,
        sentiment: detectSentiment(message),
        suggestions: []
      };

      setMessageAnalysis(analysis);
    } catch (error) {
      console.error('Error analyzing message:', error);
    }
  };

  const detectTone = (message: string): string => {
    const text = message.toLowerCase();
    
    if (text.includes('!') || text.includes('amazing') || text.includes('awesome')) {
      return 'enthusiastic';
    } else if (text.includes('?')) {
      return 'curious';
    } else if (text.includes('sorry') || text.includes('unfortunately')) {
      return 'apologetic';
    } else if (text.includes('love') || text.includes('beautiful') || text.includes('wonderful')) {
      return 'romantic';
    } else if (text.includes('haha') || text.includes('lol') || text.includes('funny')) {
      return 'playful';
    }
    
    return 'neutral';
  };

  const detectSentiment = (message: string): 'positive' | 'neutral' | 'negative' => {
    const positiveWords = ['love', 'great', 'amazing', 'wonderful', 'fantastic', 'beautiful', 'awesome'];
    const negativeWords = ['hate', 'terrible', 'awful', 'bad', 'horrible', 'sad', 'angry'];
    
    const text = message.toLowerCase();
    const hasPositive = positiveWords.some(word => text.includes(word));
    const hasNegative = negativeWords.some(word => text.includes(word));
    
    if (hasPositive && !hasNegative) return 'positive';
    if (hasNegative && !hasPositive) return 'negative';
    return 'neutral';
  };

  const generateQuickSuggestions = async () => {
    setLoadingSuggestions(true);
    try {
      if (conversationId && messageHistory.length > 0) {
        const { data, error } = await supabase.functions.invoke('ai-conversation-helper', {
          body: {
            conversationId,
            messageHistory: messageHistory.slice(-4), // Last 4 messages for context
            analysisType: 'reply_suggestions',
            userId: currentUserId
          }
        });

        if (error) throw error;
        setSuggestions(data.data.suggestions || []);
      } else {
        // Fallback suggestions for new conversations
        setSuggestions([
          { text: "That sounds really interesting! Tell me more about that.", tone: "curious" },
          { text: "I love that! What got you into it?", tone: "enthusiastic" },
          { text: "That's so cool! I'd love to hear more.", tone: "engaging" }
        ]);
      }
      
      setShowSuggestions(true);
    } catch (error) {
      console.error('Error generating suggestions:', error);
      toast.error('Failed to generate suggestions');
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const applySuggestion = (suggestion: any) => {
    onChange(suggestion.text);
    setShowSuggestions(false);
  };

  const enhanceMessage = async () => {
    if (!value.trim()) return;

    try {
      const prompt = `Improve this dating message to be more engaging and authentic while keeping the original intent: "${value}"`;
      
      // For demo, provide simple enhancements
      const enhancements = {
        "hi": "Hey! Hope you're having a great day!",
        "hello": "Hello! Love your photos by the way!",
        "how are you": "How's your day going? You seem like someone who always has something interesting happening!",
        "what's up": "Hey! What's the most exciting thing that happened to you today?"
      };

      const enhanced = enhancements[value.toLowerCase()] || value + " 😊";
      onChange(enhanced);
      toast.success('Message enhanced!');
    } catch (error) {
      console.error('Error enhancing message:', error);
      toast.error('Failed to enhance message');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSend();
    }
  };

  const getToneColor = (tone: string) => {
    const colors = {
      enthusiastic: 'bg-orange-100 text-orange-700',
      curious: 'bg-blue-100 text-blue-700',
      romantic: 'bg-pink-100 text-pink-700',
      playful: 'bg-green-100 text-green-700',
      neutral: 'bg-gray-100 text-gray-700'
    };
    return colors[tone] || colors.neutral;
  };

  return (
    <div className="space-y-2">
      {/* Message Analysis */}
      {messageAnalysis && value.length > 10 && (
        <Card className="bg-muted/50">
          <CardContent className="p-2">
            <div className="flex items-center gap-2 text-xs">
              <Badge className={getToneColor(messageAnalysis.tone)}>
                {messageAnalysis.tone}
              </Badge>
              <Badge variant="outline">
                {messageAnalysis.sentiment}
              </Badge>
              <span className="text-muted-foreground">
                {messageAnalysis.length} chars
              </span>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Quick Suggestions */}
      {showSuggestions && (
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium">Quick Replies</span>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowSuggestions(false)}
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
            <div className="space-y-2">
              {suggestions.map((suggestion, index) => (
                <div
                  key={index}
                  className="p-2 bg-muted rounded cursor-pointer hover:bg-muted/80 transition-colors"
                  onClick={() => applySuggestion(suggestion)}
                >
                  <p className="text-sm">{suggestion.text}</p>
                  <Badge variant="secondary" className="mt-1 text-xs">
                    {suggestion.tone}
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Message Input */}
      <div className="flex items-end gap-2">
        <div className="flex-1 space-y-2">
          <div className="relative">
            <Textarea
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder={placeholder}
              onKeyPress={handleKeyPress}
              disabled={disabled}
              className="min-h-[44px] max-h-[120px] resize-none pr-24"
              rows={1}
            />
            
            {/* Enhancement buttons */}
            <div className="absolute right-2 top-2 flex gap-1">
              <Button
                variant="ghost"
                size="sm"
                onClick={generateQuickSuggestions}
                disabled={loadingSuggestions}
                className="h-6 w-6 p-0"
              >
                <Sparkles className={`h-3 w-3 ${loadingSuggestions ? 'animate-spin' : ''}`} />
              </Button>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={enhanceMessage}
                disabled={!value.trim()}
                className="h-6 w-6 p-0"
              >
                <Wand2 className="h-3 w-3" />
              </Button>
            </div>
          </div>
        </div>

        <Button
          onClick={onSend}
          disabled={!value.trim() || disabled}
          size="sm"
          className="px-4 h-[44px]"
        >
          <Send className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default SmartMessageComposer;