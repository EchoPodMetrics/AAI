import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, MessageSquare, RefreshCw, Copy } from 'lucide-react';
import { toast } from 'sonner';

interface ConversationStarter {
  text: string;
  category: string;
  tone: 'casual' | 'flirty' | 'deep' | 'funny';
}

interface ConversationStarterGeneratorProps {
  profileData?: {
    interests?: string[];
    bio?: string;
    profession?: string;
  };
  matchData?: {
    sharedInterests?: string[];
    compatibilityScore?: number;
  };
}

export default function ConversationStarterGenerator({ 
  profileData, 
  matchData 
}: ConversationStarterGeneratorProps) {
  const [starters, setStarters] = useState<ConversationStarter[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedTone, setSelectedTone] = useState<'casual' | 'flirty' | 'deep' | 'funny'>('casual');

  const generateStarters = async () => {
    setLoading(true);
    try {
      // Simulate AI generation with sample data
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const sampleStarters: ConversationStarter[] = [
        {
          text: "I noticed you're into hiking! What's the most breathtaking view you've ever seen on a trail?",
          category: "Shared Interests",
          tone: selectedTone
        },
        {
          text: "Your profile caught my attention - what's one thing that always makes you smile?",
          category: "Personal",
          tone: selectedTone
        },
        {
          text: "If you could have dinner with anyone in history, who would it be and why?",
          category: "Deep Question",
          tone: selectedTone
        },
        {
          text: "I see we both love coffee! What's your go-to order at a café?",
          category: "Common Ground",
          tone: selectedTone
        }
      ];
      
      setStarters(sampleStarters);
      toast.success("Generated new conversation starters!");
    } catch (error) {
      toast.error("Failed to generate conversation starters");
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Copied to clipboard!");
  };

  const getToneColor = (tone: string) => {
    switch (tone) {
      case 'casual': return 'bg-blue-100 text-blue-800';
      case 'flirty': return 'bg-pink-100 text-pink-800';
      case 'deep': return 'bg-purple-100 text-purple-800';
      case 'funny': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquare className="h-5 w-5" />
            AI Conversation Starters
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium mb-2 block">Choose Tone:</label>
            <div className="flex gap-2 flex-wrap">
              {(['casual', 'flirty', 'deep', 'funny'] as const).map((tone) => (
                <Button
                  key={tone}
                  variant={selectedTone === tone ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedTone(tone)}
                  className="capitalize"
                >
                  {tone}
                </Button>
              ))}
            </div>
          </div>

          <Button 
            onClick={generateStarters} 
            disabled={loading}
            className="w-full"
          >
            {loading ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <RefreshCw className="mr-2 h-4 w-4" />
                Generate Starters
              </>
            )}
          </Button>

          {starters.length > 0 && (
            <div className="space-y-3">
              <h3 className="font-medium">Your Conversation Starters:</h3>
              {starters.map((starter, index) => (
                <Card key={index} className="border-l-4 border-l-primary">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start gap-3">
                      <div className="flex-1">
                        <p className="text-sm mb-2">{starter.text}</p>
                        <div className="flex gap-2">
                          <Badge variant="outline" className="text-xs">
                            {starter.category}
                          </Badge>
                          <Badge className={`text-xs ${getToneColor(starter.tone)}`}>
                            {starter.tone}
                          </Badge>
                        </div>
                      </div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => copyToClipboard(starter.text)}
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}