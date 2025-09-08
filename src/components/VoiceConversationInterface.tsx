import { useState, useRef, useEffect } from "react";
import { Mic, MicOff, Play, Pause, Volume2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { useVoiceRecording } from "@/hooks/useVoiceRecording";
import { useConciergePersonality } from "@/hooks/useConciergePersonality";
import { useNavigate } from "react-router-dom";

interface VoiceMessage {
  id: string;
  type: 'user' | 'ai';
  text: string;
  audioUrl?: string;
  timestamp: Date;
  isPlaying?: boolean;
}

export default function VoiceConversationInterface() {
  const [messages, setMessages] = useState<VoiceMessage[]>([]);
  const [isGeneratingResponse, setIsGeneratingResponse] = useState(false);
  const [currentPlayingId, setCurrentPlayingId] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const {
    isRecording,
    startRecording,
    stopRecording,
    audioBlob,
    resetRecording
  } = useVoiceRecording();
  
  const { activePersonality, loading: personalityLoading } = useConciergePersonality();

  useEffect(() => {
    if (audioBlob) {
      handleVoiceMessage();
    }
  }, [audioBlob]);

  const handleVoiceMessage = async () => {
    if (!audioBlob || !activePersonality) return;

    setIsGeneratingResponse(true);
    try {
      // Convert voice to text and send to AI
      const formData = new FormData();
      formData.append('audio', audioBlob, 'voice_message.webm');
      formData.append('personality_id', activePersonality.id);

      const { data, error } = await supabase.functions.invoke('voice-conversation', {
        body: formData
      });

      if (error) throw error;

      // Add user message
      const userMessage: VoiceMessage = {
        id: Date.now().toString(),
        type: 'user',
        text: data.transcription,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, userMessage]);

      // Add AI response
      const aiMessage: VoiceMessage = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        text: data.response,
        audioUrl: data.audioUrl,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, aiMessage]);
      resetRecording();

    } catch (error) {
      console.error('Voice conversation error:', error);
      toast({
        title: "Voice Error",
        description: "Failed to process voice message. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsGeneratingResponse(false);
    }
  };

  const handleStartRecording = async () => {
    try {
      await startRecording();
    } catch (error) {
      toast({
        title: "Microphone Error",
        description: "Unable to access microphone. Please check permissions.",
        variant: "destructive"
      });
    }
  };

  const playAudio = async (message: VoiceMessage) => {
    if (!message.audioUrl) return;

    try {
      // Stop any currently playing audio
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }

      if (currentPlayingId === message.id) {
        setCurrentPlayingId(null);
        return;
      }

      const audio = new Audio(message.audioUrl);
      audioRef.current = audio;
      setCurrentPlayingId(message.id);

      audio.onended = () => {
        setCurrentPlayingId(null);
        audioRef.current = null;
      };

      audio.onerror = () => {
        toast({
          title: "Audio Error",
          description: "Failed to play audio response.",
          variant: "destructive"
        });
        setCurrentPlayingId(null);
        audioRef.current = null;
      };

      await audio.play();

    } catch (error) {
      console.error('Audio playback error:', error);
      toast({
        title: "Playback Error",
        description: "Unable to play audio response.",
        variant: "destructive"
      });
      setCurrentPlayingId(null);
    }
  };

  const clearConversation = () => {
    setMessages([]);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    setCurrentPlayingId(null);
  };

  if (personalityLoading) {
    return (
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Volume2 className="h-5 w-5" />
            Voice Conversation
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
      <Card className="w-full max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Volume2 className="h-5 w-5" />
            Voice Conversation
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8">
            <p className="text-muted-foreground mb-4">
              Please select a concierge personality to start voice conversations.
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
    <div className="w-full max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Volume2 className="h-5 w-5" />
            Voice Conversation with {activePersonality.name}
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant="secondary">{activePersonality.personality_type}</Badge>
            <span className="text-sm text-muted-foreground">
              {activePersonality.avatar_emoji} {activePersonality.communication_style}
            </span>
          </div>
        </CardHeader>
      </Card>

      {/* Conversation Area */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle className="text-lg">Conversation</CardTitle>
          {messages.length > 0 && (
            <Button variant="outline" size="sm" onClick={clearConversation}>
              Clear Chat
            </Button>
          )}
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-96 w-full pr-4">
            {messages.length === 0 ? (
              <div className="text-center py-8">
                <MessageCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  Start your voice conversation by pressing the record button below.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[80%] rounded-lg p-4 ${
                        message.type === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <div className="flex-1">
                          <p className="text-sm">{message.text}</p>
                          <p className="text-xs opacity-70 mt-1">
                            {message.timestamp.toLocaleTimeString()}
                          </p>
                        </div>
                        {message.audioUrl && (
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-8 w-8 p-0"
                            onClick={() => playAudio(message)}
                          >
                            {currentPlayingId === message.id ? (
                              <Pause className="h-4 w-4" />
                            ) : (
                              <Play className="h-4 w-4" />
                            )}
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </ScrollArea>
        </CardContent>
      </Card>

      {/* Voice Controls */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col items-center space-y-4">
            <div className="text-center">
              <p className="text-sm text-muted-foreground mb-2">
                {isRecording 
                  ? "Recording... Speak now" 
                  : "Press and hold to record your message"
                }
              </p>
              <div className="flex items-center justify-center space-x-4">
                <Button
                  size="lg"
                  variant={isRecording ? "destructive" : "default"}
                  className="h-16 w-16 rounded-full"
                  onMouseDown={handleStartRecording}
                  onMouseUp={stopRecording}
                  onTouchStart={handleStartRecording}
                  onTouchEnd={stopRecording}
                  disabled={isGeneratingResponse}
                >
                  {isRecording ? (
                    <MicOff className="h-6 w-6" />
                  ) : (
                    <Mic className="h-6 w-6" />
                  )}
                </Button>
              </div>
            </div>

            {isGeneratingResponse && (
              <div className="text-center">
                <div className="animate-pulse text-sm text-muted-foreground">
                  Processing your message...
                </div>
              </div>
            )}

            <div className="text-xs text-center text-muted-foreground max-w-md">
              <p>Hold the microphone button to record your voice message.</p>
              <p>Release to send and get an AI voice response.</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}