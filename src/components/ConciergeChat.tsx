import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Heart, Send, Mic, MicOff, Volume2, VolumeX, X } from "lucide-react";
import { useConcierge } from "@/hooks/useConcierge";
// import { useConversation } from "@11labs/react"; // Temporarily disabled until agent setup
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

interface ConciergeChatProps {
  isOpen: boolean;
  onClose: () => void;
  context?: string;
  initialMessage?: string;
}

export default function ConciergeChat({ isOpen, onClose, context = "general", initialMessage }: ConciergeChatProps) {
  const [message, setMessage] = useState("");
  const [isVoiceEnabled, setIsVoiceEnabled] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const navigate = useNavigate();
  
  const { conversations, loading, generateResponse, preferences, activePersonality, hasSelectedPersonality } = useConcierge();

  // ElevenLabs voice conversation - temporarily disabled until agent setup
  const conversation = {
    startSession: async () => {},
    endSession: async () => {},
    status: "disconnected" as const
  };

  /*
  const conversation = useConversation({
    onConnect: () => console.log("Voice connected"),
    onDisconnect: () => setIsVoiceEnabled(false),
    onMessage: (message) => {
      console.log("Voice message:", message);
    },
    onError: (error) => {
      console.error("Voice error:", error);
      toast({ title: "Voice Error", description: "Voice chat encountered an issue", variant: "destructive" });
    }
  });
  */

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

  const handleSendMessage = async (msgText?: string) => {
    const messageToSend = msgText || message;
    if (!messageToSend.trim()) return;

    setMessage("");
    await generateResponse(messageToSend, context);
  };

  const toggleVoice = async () => {
    try {
      if (isVoiceEnabled) {
        setIsVoiceEnabled(false);
        toast({ title: "Voice Disabled", description: "Switched to text-only mode" });
      } else {
        await navigator.mediaDevices.getUserMedia({ audio: true });
        setIsVoiceEnabled(true);
        toast({ title: "Voice Enabled", description: "You can now use voice input with your concierge!" });
      }
    } catch (error) {
      toast({ 
        title: "Voice Unavailable", 
        description: "Microphone access is required for voice chat. Works on all devices worldwide.",
        variant: "destructive" 
      });
    }
  };

  const speakResponse = async (text: string) => {
    if ('speechSynthesis' in window) {
      setIsSpeaking(true);
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.9;
      utterance.pitch = 1.1;
      utterance.volume = 0.8;
      
      utterance.onend = () => setIsSpeaking(false);
      utterance.onerror = () => setIsSpeaking(false);
      
      speechSynthesis.speak(utterance);
    }
  };

  const stopSpeaking = () => {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
      setIsSpeaking(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <Card className="w-full max-w-2xl h-[600px] flex flex-col">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10 bg-gradient-to-r from-love-red to-love-dark">
              <AvatarFallback className="text-white">
                {activePersonality ? (
                  <span className="text-xl">{activePersonality.avatar_emoji}</span>
                ) : (
                  <Heart className="h-5 w-5" />
                )}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-lg">
                {activePersonality ? activePersonality.name : "Your Personal Concierge"}
              </CardTitle>
              <p className="text-sm text-muted-foreground">
                {activePersonality 
                  ? `${activePersonality.communication_style} • $1 per request`
                  : "Here to guide you through your life connections journey"
                }
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={toggleVoice}
              className={cn(isVoiceEnabled && "bg-green-500/20 text-green-600")}
            >
              {isVoiceEnabled ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={isSpeaking ? stopSpeaking : undefined}
              className={cn(isSpeaking && "bg-blue-500/20 text-blue-600")}
            >
              {isSpeaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </Button>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 flex flex-col gap-4 overflow-hidden">
          <ScrollArea className="flex-1 pr-4" ref={scrollRef}>
            <div className="space-y-4">
              {conversations.length === 0 && (
                <div className="text-center py-8">
                  {activePersonality ? (
                    <div className="text-6xl mb-4">{activePersonality.avatar_emoji}</div>
                  ) : (
                    <Heart className="h-12 w-12 text-love-red mx-auto mb-4" />
                  )}
                  <h3 className="font-semibold text-lg mb-2">
                    {activePersonality 
                      ? `Welcome! I'm ${activePersonality.name}` 
                      : "Welcome to your personal concierge!"
                    }
                  </h3>
                  <p className="text-muted-foreground text-sm max-w-md mx-auto">
                    {activePersonality 
                      ? `${activePersonality.description}. I'm here to support your life connections journey - each conversation costs $1.`
                      : hasSelectedPersonality()
                        ? "I'm here to support you through every step of your life connections journey."
                        : "Please select a concierge personality first to start chatting!"
                    }
                  </p>
                  {!hasSelectedPersonality() && (
                     <Button 
                      className="mt-4" 
                      onClick={() => navigate('/subscription')}
                    >
                      Select Your Concierge
                    </Button>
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
                      <Avatar className="h-8 w-8 bg-gradient-to-r from-love-red to-love-dark flex-shrink-0">
                        <AvatarFallback className="text-white">
                          {activePersonality ? (
                            <span className="text-sm">{activePersonality.avatar_emoji}</span>
                          ) : (
                            <Heart className="h-4 w-4" />
                          )}
                        </AvatarFallback>
                      </Avatar>
                      <div className="bg-muted rounded-lg p-3 max-w-[70%] relative">
                        {msg.assistant}
                        <Button
                          variant="ghost"
                          size="sm"
                          className="absolute top-1 right-1 h-6 w-6 p-0"
                          onClick={() => speakResponse(msg.assistant)}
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
                  <Avatar className="h-8 w-8 bg-gradient-to-r from-love-red to-love-dark">
                    <AvatarFallback className="text-white">
                      {activePersonality ? (
                        <span className="text-sm">{activePersonality.avatar_emoji}</span>
                      ) : (
                        <Heart className="h-4 w-4" />
                      )}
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
          </ScrollArea>
          
          <div className="flex gap-2">
            <Input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder={hasSelectedPersonality() ? "Share what's on your mind..." : "Select a concierge first..."}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              disabled={loading || !hasSelectedPersonality()}
            />
            <Button 
              onClick={() => handleSendMessage()} 
              disabled={loading || !message.trim() || !hasSelectedPersonality()}
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}