import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { 
  Mic, 
  MicOff, 
  Volume2, 
  VolumeX, 
  Send, 
  Keyboard, 
  Phone, 
  Laptop, 
  Globe,
  X,
  Heart,
  Bot,
  Sparkles
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { useConcierge } from "@/hooks/useConcierge";
import { useNavigate } from "react-router-dom";
import { usePersonalityVoice } from "@/hooks/usePersonalityVoice";

interface UniversalAIInterfaceProps {
  isOpen: boolean;
  onClose: () => void;
  context?: string;
  initialMessage?: string;
  showPersonality?: boolean;
}

const contextConfig = {
  "general": {
    avatar: "💕",
    title: "AI Concierge",
    subtitle: "Your personal relationship assistant",
    placeholder: "Ask me anything about love, dating, or life...",
    suggestedActions: [
      "Help me improve my dating profile",
      "I need advice about a difficult conversation",
      "Plan a perfect first date for me"
    ]
  },
  "dating": {
    avatar: "💘",
    title: "Dating Coach",
    subtitle: "Expert guidance for your dating journey",
    placeholder: "What dating challenge can I help you with?",
    suggestedActions: [
      "How to start a great conversation",
      "Overcome dating anxiety",
      "Plan an amazing date"
    ]
  },
  "personal_assistant": {
    avatar: "🤖",
    title: "AI Life Assistant",
    subtitle: "ChatGPT-level intelligence for your entire life",
    placeholder: "Ask me anything - I'm here to help with everything!",
    suggestedActions: [
      "Help me analyze if my match and I are truly compatible",
      "What should I know about cat people vs dog people in relationships?",
      "Plan my week around my dating schedule"
    ]
  },
  "women-experience": {
    avatar: "🌸",
    title: "Women's Dating Concierge",
    subtitle: "Empowering your authentic dating journey",
    placeholder: "How can I support your dating goals today?",
    suggestedActions: [
      "Build confidence for dating",
      "Navigate online dating safely",
      "Find meaningful connections"
    ]
  },
  "men-experience": {
    avatar: "⚡",
    title: "Men's Dating Coach",
    subtitle: "Authentic approach to meaningful connections",
    placeholder: "What dating challenge can we tackle together?",
    suggestedActions: [
      "Improve conversation skills",
      "Show authentic interest",
      "Build lasting connections"
    ]
  },
  "pride-experience": {
    avatar: "🏳️‍🌈",
    title: "LGBTQ+ Dating Guide",
    subtitle: "Celebrating authentic love in all forms",
    placeholder: "How can I support your unique dating journey?",
    suggestedActions: [
      "Navigate LGBTQ+ dating spaces",
      "Build confidence in identity",
      "Find accepting communities"
    ]
  }
};

export default function UniversalAIInterface({ 
  isOpen, 
  onClose, 
  context = "general", 
  initialMessage,
  showPersonality = true 
}: UniversalAIInterfaceProps) {
  const [message, setMessage] = useState("");
  const [isVoiceMode, setIsVoiceMode] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [deviceType, setDeviceType] = useState<'mobile' | 'desktop' | 'tablet'>('desktop');
  const [showSuggestions, setShowSuggestions] = useState(true);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const { 
    conversations, 
    loading, 
    generateResponse, 
    activePersonality, 
    hasSelectedPersonality 
  } = useConcierge();

  const { speakText, stopSpeaking, isPlaying, getVoiceConfig } = usePersonalityVoice();

  const config = contextConfig[context as keyof typeof contextConfig] || contextConfig.general;

  useEffect(() => {
    // Detect device type for optimal interface
    const checkDevice = () => {
      const width = window.innerWidth;
      if (width < 768) setDeviceType('mobile');
      else if (width < 1024) setDeviceType('tablet');
      else setDeviceType('desktop');
    };

    checkDevice();
    window.addEventListener('resize', checkDevice);
    return () => window.removeEventListener('resize', checkDevice);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [conversations]);

  useEffect(() => {
    if (initialMessage && isOpen) {
      handleSendMessage(initialMessage);
    }
  }, [initialMessage, isOpen]);

  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          sampleRate: 44100,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      
      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      audioChunksRef.current = [];
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        await processVoiceInput(audioBlob);
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorderRef.current.start();
      setIsRecording(true);
      
      toast({
        title: "🎙️ Listening...",
        description: "Speak now, I'm here to help!"
      });
    } catch (error) {
      toast({
        title: "Microphone Access Needed", 
        description: "Please allow microphone access for voice interaction",
        variant: "destructive"
      });
    }
  };

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
    }
  };

  const processVoiceInput = async (audioBlob: Blob) => {
    try {
      // Simulate voice-to-text processing (you can implement actual API call)
      const reader = new FileReader();
      reader.onloadend = async () => {
        // For now, show a placeholder message
        toast({
          title: "Voice Processing",
          description: "Voice-to-text feature coming soon! Please type your message.",
          variant: "destructive"
        });
      };
      reader.readAsDataURL(audioBlob);
    } catch (error) {
      toast({
        title: "Voice Processing Error",
        description: "Please try typing your message instead.",
        variant: "destructive"
      });
    }
  };

  const handleSendMessage = async (msgText?: string) => {
    const messageToSend = msgText || message;
    if (!messageToSend.trim() || loading) return;

    setMessage("");
    setShowSuggestions(false);
    
    try {
      await generateResponse(messageToSend, context);

      // Auto-speak response if in voice mode
      if (isVoiceMode) {
        // Get the latest response from conversations
        setTimeout(async () => {
          const latestConv = conversations[0];
          if (latestConv) {
            const messages = (latestConv.conversation_data as any)?.messages || [];
            const latestResponse = messages[messages.length - 1]?.assistant;
            if (latestResponse && activePersonality) {
              try {
                await speakText(
                  latestResponse, 
                  activePersonality.personality_type || 'professional'
                );
              } catch (error) {
                console.error('Failed to speak response:', error);
              }
            }
          }
        }, 1000);
      }
    } catch (error) {
      toast({
        title: "Message Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive"
      });
    }
  };

  const speakResponse = async (text: string) => {
    if (activePersonality) {
      try {
        await speakText(text, activePersonality.personality_type || 'professional');
      } catch (error) {
        console.error('Failed to speak response:', error);
        toast({
          title: "Voice Error",
          description: "Failed to play voice response",
          variant: "destructive"
        });
      }
    }
  };

  const DeviceIcon = () => {
    switch (deviceType) {
      case 'mobile': return <Phone className="h-3 w-3" />;
      case 'tablet': return <Laptop className="h-3 w-3" />;
      default: return <Laptop className="h-3 w-3" />;
    }
  };

  const getNextActionButton = () => {
    if (!hasSelectedPersonality()) {
      return {
        label: "Select Your Concierge",
        action: () => navigate('/subscription'),
        variant: "default" as const
      };
    }

    if (context === "general" || context.includes("experience")) {
      return {
        label: "Start Your Journey",
        action: () => navigate('/profile-assistance'),
        variant: "default" as const
      };
    }

    if (context === "personal_assistant") {
      return {
        label: "Explore Dating Services",
        action: () => navigate('/women'),
        variant: "outline" as const
      };
    }

    return null;
  };

  if (!isOpen) return null;

  const nextAction = getNextActionButton();

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-4xl h-[80vh] flex flex-col">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4 border-b">
          <div className="flex items-center gap-3">
            <Avatar className="h-12 w-12 bg-gradient-to-r from-primary to-secondary">
              <AvatarFallback className="text-white text-2xl">
                {showPersonality && activePersonality ? activePersonality.avatar_emoji : config.avatar}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-lg">
                {showPersonality && activePersonality ? activePersonality.name : config.title}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {showPersonality && activePersonality 
                  ? `${activePersonality.communication_style} • $1 per request`
                  : config.subtitle
                }
              </p>
              <div className="flex items-center gap-2 mt-1">
                <DeviceIcon />
                <Globe className="h-3 w-3" />
                <Badge variant="secondary" className="text-xs">
                  Worldwide • {deviceType}
                </Badge>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <Button
              variant={isVoiceMode ? "default" : "outline"}
              size="sm"
              onClick={() => setIsVoiceMode(!isVoiceMode)}
              className={cn(
                "transition-all",
                isVoiceMode && "bg-primary hover:bg-primary/90"
              )}
            >
              {isVoiceMode ? <Mic className="h-4 w-4" /> : <Keyboard className="h-4 w-4" />}
            </Button>
            
            {isPlaying && (
              <Button
                variant="outline"
                size="sm"
                onClick={stopSpeaking}
                className="bg-blue-500/20 text-blue-600"
              >
                <VolumeX className="h-4 w-4" />
              </Button>
            )}
            
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 flex flex-col gap-4 overflow-hidden p-6">
          {/* Conversation Display */}
          <div className="flex-1 overflow-y-auto space-y-4" ref={scrollRef}>
            {conversations.length === 0 && showSuggestions && (
              <div className="text-center py-8">
                <div className="text-6xl mb-4">
                  {showPersonality && activePersonality ? activePersonality.avatar_emoji : config.avatar}
                </div>
                <h3 className="font-semibold text-lg mb-2">
                  {showPersonality && activePersonality 
                    ? `Welcome! I'm ${activePersonality.name}` 
                    : `Welcome to ${config.title}!`
                  }
                </h3>
                <p className="text-muted-foreground text-sm max-w-md mx-auto mb-6">
                  {config.subtitle}
                </p>
                
                {/* Suggested Actions */}
                <div className="space-y-2">
                  <p className="text-sm font-medium">Try asking:</p>
                  <div className="grid gap-2">
                    {config.suggestedActions.map((suggestion, index) => (
                      <Button
                        key={index}
                        variant="outline"
                        size="sm"
                        onClick={() => handleSendMessage(suggestion)}
                        className="text-left justify-start"
                        disabled={loading}
                      >
                        <Sparkles className="h-3 w-3 mr-2" />
                        {suggestion}
                      </Button>
                    ))}
                  </div>
                </div>

                {!hasSelectedPersonality() && (
                  <div className="mt-6 p-4 bg-muted/50 rounded-lg">
                    <p className="text-sm text-muted-foreground mb-3">
                      Get personalized assistance by selecting your AI concierge
                    </p>
                    <Button onClick={() => navigate('/subscription')}>
                      Select Your AI Personas
                    </Button>
                  </div>
                )}
              </div>
            )}
            
            {conversations.map((conv) => {
              const messages = (conv.conversation_data as any)?.messages || [];
              return messages.map((msg: any, msgIndex: number) => (
                <div key={`${conv.id}-${msgIndex}`} className="space-y-4">
                  <div className="flex justify-end">
                    <div className="bg-primary text-primary-foreground rounded-lg p-3 max-w-[70%]">
                      {msg.user}
                    </div>
                  </div>
                  <div className="flex gap-3">
                    <Avatar className="h-8 w-8 bg-gradient-to-r from-primary to-secondary flex-shrink-0">
                      <AvatarFallback className="text-white text-sm">
                        {showPersonality && activePersonality ? activePersonality.avatar_emoji : config.avatar}
                      </AvatarFallback>
                    </Avatar>
                    <div className="bg-muted rounded-lg p-3 max-w-[70%] relative">
                      {msg.assistant}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="absolute top-1 right-1 h-6 w-6 p-0"
                        onClick={() => speakResponse(msg.assistant)}
                        disabled={isPlaying}
                      >
                        <Volume2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                </div>
              ));
            })}
            
            {loading && (
              <div className="flex gap-3">
                <Avatar className="h-8 w-8 bg-gradient-to-r from-primary to-secondary">
                  <AvatarFallback className="text-white text-sm">
                    {showPersonality && activePersonality ? activePersonality.avatar_emoji : config.avatar}
                  </AvatarFallback>
                </Avatar>
                <div className="bg-muted rounded-lg p-3">
                  <div className="flex gap-1">
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                    <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Input Interface */}
          <div className="space-y-3 border-t pt-4">
            {isVoiceMode ? (
              <div className="flex flex-col items-center gap-4">
                <Button
                  size="lg"
                  onClick={isRecording ? stopVoiceRecording : startVoiceRecording}
                  className={cn(
                    "w-20 h-20 rounded-full transition-all",
                    isRecording 
                      ? "bg-red-500 hover:bg-red-600 animate-pulse" 
                      : "bg-primary hover:bg-primary/90"
                  )}
                  disabled={loading}
                >
                  {isRecording ? <MicOff className="h-8 w-8" /> : <Mic className="h-8 w-8" />}
                </Button>
                <p className="text-sm text-muted-foreground text-center">
                  {isRecording ? "Recording... Tap to stop" : "Tap to speak"}
                </p>
              </div>
            ) : (
              <div className="flex gap-2">
                <Input
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={hasSelectedPersonality() ? config.placeholder : "Select a concierge first..."}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  disabled={loading || !hasSelectedPersonality()}
                  className="flex-1"
                />
                <Button 
                  onClick={() => handleSendMessage()} 
                  disabled={loading || !message.trim() || !hasSelectedPersonality()}
                  className="bg-primary hover:bg-primary/90"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            )}

            {/* Next Action Button */}
            {nextAction && conversations.length > 0 && (
              <div className="flex justify-center pt-2">
                <Button 
                  variant={nextAction.variant}
                  onClick={nextAction.action}
                  className="gap-2"
                >
                  <Heart className="h-4 w-4" />
                  {nextAction.label}
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}