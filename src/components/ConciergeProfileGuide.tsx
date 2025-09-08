import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Send, Heart, Sparkles, User, Camera, Target } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useConciergePersonality } from "@/hooks/useConciergePersonality";

interface ChatMessage {
  id: string;
  role: 'user' | 'concierge';
  content: string;
  timestamp: string;
  profileField?: string;
  suggestions?: string[];
}

interface ProfileSection {
  id: string;
  title: string;
  icon: React.ReactNode;
  completed: boolean;
  fields: string[];
}

const profileSections: ProfileSection[] = [
  {
    id: 'basic_info',
    title: 'Basic Information',
    icon: <User className="w-5 h-5" />,
    completed: false,
    fields: ['display_name', 'age', 'location', 'profession']
  },
  {
    id: 'photos',
    title: 'Photos & Visual',
    icon: <Camera className="w-5 h-5" />,
    completed: false,
    fields: ['photos', 'style_preferences']
  },
  {
    id: 'personality',
    title: 'Personality & Interests',
    icon: <Sparkles className="w-5 h-5" />,
    completed: false,
    fields: ['bio', 'interests', 'personality_traits', 'values']
  },
  {
    id: 'preferences',
    title: 'Dating Preferences',
    icon: <Target className="w-5 h-5" />,
    completed: false,
    fields: ['relationship_goals', 'matching_preferences']
  }
];

export default function ConciergeProfileGuide() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [inputMessage, setInputMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [currentSection, setCurrentSection] = useState(0);
  const [profileData, setProfileData] = useState<any>({});
  const [sections, setSections] = useState(profileSections);
  const navigate = useNavigate();
  const { user } = useAuth();
  const { activePersonality } = useConciergePersonality();
  const { toast } = useToast();

  useEffect(() => {
    if (user && activePersonality) {
      initializeConciergeChat();
    }
  }, [user, activePersonality]);

  const initializeConciergeChat = async () => {
    if (!activePersonality) return;

    const welcomeMessage: ChatMessage = {
      id: '1',
      role: 'concierge',
      content: `Hi there! I'm ${activePersonality.name}, your personal dating concierge! ${activePersonality.avatar_emoji} 

I'm here to help you create an amazing profile that truly represents who you are. We'll go through this together step by step, and I'll make sure your personality shines through.

Let's start with getting to know you better. What's your name, and what should I know about what you're looking for in dating?`,
      timestamp: new Date().toISOString()
    };

    setMessages([welcomeMessage]);
  };

  const sendMessage = async () => {
    if (!inputMessage.trim() || loading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputMessage,
      timestamp: new Date().toISOString()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage("");
    setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('concierge-profile-guide', {
        body: {
          message: inputMessage,
          personality_id: activePersonality?.id,
          current_section: currentSection,
          profile_data: profileData,
          conversation_history: messages.slice(-10) // Send last 10 messages for context
        }
      });

      if (error) throw error;

      const conciergeResponse: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'concierge',
        content: data.response,
        timestamp: new Date().toISOString(),
        profileField: data.profile_field,
        suggestions: data.suggestions
      };

      setMessages(prev => [...prev, conciergeResponse]);

      // Update profile data if the concierge extracted information
      if (data.profile_updates) {
        setProfileData(prev => ({ ...prev, ...data.profile_updates }));
      }

      // Update section completion
      if (data.section_completed) {
        setSections(prev => prev.map((section, index) => 
          index === currentSection 
            ? { ...section, completed: true }
            : section
        ));
        
        if (currentSection < sections.length - 1) {
          setCurrentSection(prev => prev + 1);
        }
      }
    } catch (error) {
      console.error('Error sending message:', error);
      toast({
        title: "Chat Error",
        description: "Failed to send message to concierge",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const applySuggestion = (suggestion: string) => {
    setInputMessage(suggestion);
  };

  const saveProfile = async () => {
    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          user_id: user?.id,
          ...profileData,
          updated_at: new Date().toISOString()
        });

      if (error) throw error;

      // Update session completion
      await supabase
        .from('profile_assistance_sessions')
        .update({
          status: 'completed',
          completion_percentage: 100,
          completed_at: new Date().toISOString()
        })
        .eq('user_id', user?.id)
        .eq('status', 'active');

      toast({
        title: "Profile Saved!",
        description: "Your profile has been created successfully",
      });

      navigate('/matches');
    } catch (error) {
      console.error('Error saving profile:', error);
      toast({
        title: "Save Error",
        description: "Failed to save profile",
        variant: "destructive"
      });
    }
  };

  const progress = ((sections.filter(s => s.completed).length / sections.length) * 100);
  const allSectionsCompleted = sections.every(s => s.completed);

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Profile Progress Sidebar */}
        <div className="lg:col-span-1">
          <Card className="sticky top-4">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Heart className="w-5 h-5 text-primary" />
                Profile Progress
              </CardTitle>
              <CardDescription>Complete each section with your concierge</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-sm font-medium">Overall Progress</span>
                    <span className="text-sm text-muted-foreground">{Math.round(progress)}%</span>
                  </div>
                  <Progress value={progress} className="w-full" />
                </div>

                <div className="space-y-2">
                  {sections.map((section, index) => (
                    <div 
                      key={section.id}
                      className={`flex items-center gap-3 p-2 rounded-lg transition-colors ${
                        index === currentSection ? 'bg-primary/10 border border-primary/20' : ''
                      }`}
                    >
                      <div className={`${section.completed ? 'text-green-500' : 'text-muted-foreground'}`}>
                        {section.icon}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium">{section.title}</div>
                        {section.completed && (
                          <Badge variant="secondary" className="text-xs mt-1">Completed</Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {allSectionsCompleted && (
                  <Button 
                    onClick={saveProfile}
                    className="w-full bg-gradient-to-r from-primary to-primary/80"
                  >
                    Complete Profile
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Chat Interface */}
        <div className="lg:col-span-3">
          <Card className="h-[700px] flex flex-col">
            <CardHeader className="border-b">
              <div className="flex items-center gap-3">
                <div className="text-2xl">{activePersonality?.avatar_emoji}</div>
                <div>
                  <CardTitle className="text-lg">{activePersonality?.name}</CardTitle>
                  <CardDescription>Your Personal Dating Concierge</CardDescription>
                </div>
              </div>
            </CardHeader>

            {/* Messages */}
            <CardContent className="flex-1 overflow-y-auto p-4">
              <div className="space-y-4">
                {messages.map((message) => (
                  <div 
                    key={message.id}
                    className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div 
                      className={`max-w-[80%] p-3 rounded-lg ${
                        message.role === 'user' 
                          ? 'bg-primary text-primary-foreground' 
                          : 'bg-muted'
                      }`}
                    >
                      <div className="whitespace-pre-wrap">{message.content}</div>
                      
                      {message.suggestions && message.suggestions.length > 0 && (
                        <div className="mt-3 space-y-2">
                          <div className="text-xs opacity-70">Quick responses:</div>
                          {message.suggestions.map((suggestion, index) => (
                            <Button
                              key={index}
                              variant="outline"
                              size="sm"
                              onClick={() => applySuggestion(suggestion)}
                              className="text-xs mr-2 mb-1"
                            >
                              {suggestion}
                            </Button>
                          ))}
                        </div>
                      )}
                      
                      <div className="text-xs opacity-50 mt-1">
                        {new Date(message.timestamp).toLocaleTimeString()}
                      </div>
                    </div>
                  </div>
                ))}
                
                {loading && (
                  <div className="flex justify-start">
                    <div className="bg-muted p-3 rounded-lg">
                      <div className="flex items-center gap-2">
                        <div className="animate-pulse">💭</div>
                        <span className="text-sm">Your concierge is thinking...</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>

            {/* Input */}
            <div className="border-t p-4">
              <div className="flex gap-2">
                <Input
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && !e.shiftKey && sendMessage()}
                  placeholder="Type your message..."
                  disabled={loading}
                  className="flex-1"
                />
                <Button 
                  onClick={sendMessage}
                  disabled={loading || !inputMessage.trim()}
                  size="icon"
                >
                  <Send className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}