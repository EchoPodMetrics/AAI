import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Heart, Check, Star, Bot, Users, Play, Pause, Volume2, Loader2, RefreshCw } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import PersonalityNamingModal from "@/components/PersonalityNamingModal";
import { usePersonalityVoice } from "@/hooks/usePersonalityVoice";

interface ConciergePersonality {
  id: string;
  name: string;
  description: string;
  price: number;
  is_active: boolean;
  service_type?: string;
  avatar_url?: string;
  personality_type?: string;
  communication_style?: string;
  traits?: any;
  avatar_emoji?: string;
  voice_id?: string;
  voice_sample_url?: string; // Add pre-generated voice sample URL
}

interface UserSelection {
  id: string;
  personality_id: string;
  service_type?: string;
  is_active: boolean;
  selected_at: string;
  [key: string]: any; // For additional database fields
}

interface UniversalPersonalitySelectorProps {
  mode?: 'full' | 'compact';
  serviceType?: 'concierge' | 'personal_assistant' | 'both';
  onPersonalitySelected?: (personality: ConciergePersonality, serviceType: string) => void;
}

export default function UniversalPersonalitySelector({ 
  mode = 'full',
  serviceType = 'both',
  onPersonalitySelected 
}: UniversalPersonalitySelectorProps) {
  const [personalities, setPersonalities] = useState<ConciergePersonality[]>([]);
  const [userSelections, setUserSelections] = useState<UserSelection[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPersonality, setSelectedPersonality] = useState<ConciergePersonality | null>(null);
  const [showNamingModal, setShowNamingModal] = useState(false);
  const [namingServiceType, setNamingServiceType] = useState<string>('');
  const [playingPersonality, setPlayingPersonality] = useState<string | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [playingAudio, setPlayingAudio] = useState<{ [key: string]: HTMLAudioElement }>({}); // Track audio elements
  const [selectedTab, setSelectedTab] = useState<'concierge' | 'personal_assistant'>(
    serviceType === 'both' ? 'concierge' : serviceType as 'concierge' | 'personal_assistant'
  );
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const { speakText, stopSpeaking, isGenerating, isPlaying, playingPersonalityId, statusMessage, getVoiceConfig } = usePersonalityVoice();

  useEffect(() => {
    // Always load public personalities; only fetch user selections if logged in
    fetchPersonalities();
    if (user) {
      fetchUserSelections();
    } else {
      setLoading(false);
    }
  }, [user]);

  const fetchPersonalities = async () => {
    try {
      setFetchError(null);
      const { data, error } = await supabase
        .from('concierge_personalities_public')
        .select('id, name, description, avatar_url, avatar_emoji, voice_id, voice_sample_url, service_type, price, is_active, is_public')
        .eq('is_active', true)
        .order('name');

      if (error) throw error;
      
      setPersonalities((data as any) || []);
    } catch (error) {
      console.error('Error fetching personalities:', error);
      setFetchError('Failed to load personality options. Please try again.');
      toast({
        title: "Error",
        description: "Failed to load personality options",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchUserSelections = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('user_concierge_selections')
        .select('*')
        .eq('user_id', user.id)
        .eq('is_active', true);

      if (error) throw error;
      setUserSelections(data || []);
    } catch (error) {
      console.error('Error fetching user selections:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePersonalitySelect = async (personality: ConciergePersonality, service: string) => {
    if (!user) {
      toast({
        title: "Please sign in",
        description: "You need to sign in to select a persona",
        variant: "destructive"
      });
      navigate('/login');
      return;
    }

    try {
      const { error } = await supabase
        .from('user_concierge_selections')
        .upsert({
          user_id: user.id,
          personality_id: personality.id,
          service_type: service,
          is_active: true
        }, { onConflict: 'user_id,service_type' });

      if (error) {
        console.error('persona select error', error);
        toast({
          title: "Error",
          description: "Could not save selection",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Success",
          description: `${personality.name} selected as your ${service}!`,
        });
        fetchUserSelections(); // Refresh selections
        onPersonalitySelected?.(personality, service);
        navigate('/profile-assistance');
      }
    } catch (error) {
      console.error('persona select error', error);
      toast({
        title: "Error",
        description: "Could not save selection",
        variant: "destructive"
      });
    }
  };

  const handleNamingSuccess = (customName: string, changeInfo: any) => {
    fetchUserSelections();
    onPersonalitySelected?.(selectedPersonality!, namingServiceType);

    // Navigate based on service type
    if (namingServiceType === 'concierge') {
      navigate('/profile-assistance');
    } else if (namingServiceType === 'personal_assistant') {
      navigate('/personal-assistant');
    }
  };

  const isPersonalitySelected = (personalityId: string, service: string) => {
    return userSelections.some(selection => 
      selection.personality_id === personalityId && 
      selection.service_type === service && 
      selection.is_active
    );
  };

  const handleVoiceTest = async (personality: ConciergePersonality) => {
    // Use pre-generated voice sample if available
    if (personality.voice_sample_url) {
      const audioKey = personality.id;
      
      // Stop any currently playing audio
      Object.values(playingAudio).forEach(audio => {
        if (!audio.paused) {
          audio.pause();
          audio.currentTime = 0;
        }
      });
      setPlayingPersonality(null);

      // Check if this audio is already loaded
      let audio = playingAudio[audioKey];
      if (!audio) {
        audio = new Audio(personality.voice_sample_url);
        audio.addEventListener('loadeddata', () => {
          console.log(`Voice sample loaded for ${personality.name}`);
        });
        audio.addEventListener('error', (e) => {
          console.error(`Failed to load voice sample for ${personality.name}:`, e);
          toast({
            title: "Voice Error",
            description: "Failed to load voice sample. Please try again.",
            variant: "destructive"
          });
        });
        audio.addEventListener('ended', () => {
          setPlayingPersonality(null);
        });
        setPlayingAudio(prev => ({ ...prev, [audioKey]: audio }));
      }

      // Play the audio
      try {
        setPlayingPersonality(personality.id);
        await audio.play();
        
        // Analytics event
        window.dispatchEvent(new CustomEvent('ux:persona_voice_play', { 
          detail: { persona_id: personality.id, ts: Date.now(), source: 'pre_generated' } 
        }));
      } catch (error) {
        console.error(`Error playing voice sample for ${personality.name}:`, error);
        setPlayingPersonality(null);
        
        // Fallback to on-demand generation
        const sampleText = `Hi! I'm ${personality.name}. ${personality.communication_style || 'I\'m here to help you with your dating journey and make meaningful connections.'}`;
        const personalityType = personality.personality_type?.toLowerCase().replace(/\s+/g, '_') || 'energetic';
        
        setPlayingPersonality(personality.id);
        try {
          await speakText(sampleText, personalityType, personality.voice_id, personality.id);
        } finally {
          setPlayingPersonality(null);
        }
      }
    } else {
      // Fall back to on-demand TTS generation
      if (playingPersonality === personality.id) {
        stopSpeaking();
        setPlayingPersonality(null);
        return;
      }

      const sampleText = `Hi! I'm ${personality.name}. ${personality.communication_style || 'I\'m here to help you with your dating journey and make meaningful connections.'}`;
      
      try {
        setPlayingPersonality(personality.id);
        
        const personalityType = personality.personality_type?.toLowerCase().replace(/\s+/g, '_') || 'energetic';
        await speakText(sampleText, personalityType, personality.voice_id, personality.id);
      } catch (error) {
        console.error('Voice test error:', error);
        toast({
          title: "Voice Error",
          description: "Failed to play voice sample. Please try again.",
          variant: "destructive"
        });
      } finally {
        setPlayingPersonality(null);
      }
    }
  };

  const isPersonalityPlaying = (personalityId: string) => {
    const audio = playingAudio[personalityId];
    const isAudioPlaying = audio && !audio.paused;
    const isTtsPlaying = playingPersonalityId === personalityId && (isPlaying || isGenerating);
    const isCurrentlyPlaying = playingPersonality === personalityId;
    
    return isAudioPlaying || isTtsPlaying || isCurrentlyPlaying;
  };

  const serviceLabels = {
    concierge: {
      title: "Dating Concierge",
      description: "Your personal relationship guide and dating coach",
      icon: <Heart className="h-5 w-5" />,
      color: "bg-gradient-to-r from-love-red to-love-dark"
    },
    personal_assistant: {
      title: "Life Assistant", 
      description: "Your AI companion for managing every aspect of daily life",
      icon: <Bot className="h-5 w-5" />,
      color: "bg-gradient-to-r from-teal-500 to-emerald-600"
    }
  };

  const SkeletonCard = () => (
    <Card className="animate-pulse">
      <CardHeader className="text-center pb-4">
        <div className="flex justify-center mb-3">
          <div className="w-16 h-16 rounded-full bg-muted"></div>
        </div>
        <div className="h-6 bg-muted rounded w-3/4 mx-auto mb-2"></div>
        <div className="h-4 bg-muted rounded w-full mb-4"></div>
        <div className="flex gap-2 justify-center">
          <div className="h-6 bg-muted rounded w-16"></div>
          <div className="h-6 bg-muted rounded w-20"></div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="h-4 bg-muted rounded w-1/2 mx-auto"></div>
        <div className="h-10 bg-muted rounded w-full"></div>
        <div className="h-10 bg-muted rounded w-full"></div>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="text-center space-y-4">
          <div className="h-8 bg-muted rounded w-64 mx-auto animate-pulse"></div>
          <div className="h-6 bg-muted rounded w-96 mx-auto animate-pulse"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      </div>
    );
  }

  if (fetchError) {
    return (
      <div className="max-w-2xl mx-auto text-center p-8">
        <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-destructive mb-2">Unable to Load Personalities</h3>
          <p className="text-muted-foreground mb-4">Couldn't load personalities. Retry?</p>
          <Button onClick={fetchPersonalities} variant="outline" className="gap-2">
            <RefreshCw className="h-4 w-4" />
            Retry
          </Button>
        </div>
      </div>
    );
  }

  if (!loading && personalities.length === 0) {
    return (
      <div className="max-w-2xl mx-auto text-center p-8">
        <div className="bg-muted/50 border rounded-lg p-6">
          <Bot className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Personalities Available</h3>
          <p className="text-muted-foreground mb-4">
            No personalities are available right now. Please check back soon.
          </p>
          <Button onClick={fetchPersonalities} variant="outline" className="gap-2">
            <RefreshCw className="h-4 w-4" />
            Refresh
          </Button>
        </div>
      </div>
    );
  }

  const PersonalityGrid = ({ service }: { service: string }) => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {personalities.map((personality) => {
        const isSelected = isPersonalitySelected(personality.id, service);
        const serviceConfig = serviceLabels[service as keyof typeof serviceLabels];
        
        return (
          <Card 
            key={`${personality.id}-${service}`}
            className={`relative hover:shadow-xl transition-all duration-300 ${
              isSelected ? 'ring-2 ring-primary shadow-lg' : ''
            }`}
          >
            {isSelected && (
              <div className="absolute -top-2 -right-2 bg-primary rounded-full p-1">
                <Check className="h-4 w-4 text-white" />
              </div>
            )}
            
            <CardHeader className="text-center pb-4">
              <div className="flex justify-center mb-3">
                <div className={`w-16 h-16 rounded-full ${serviceConfig.color} flex items-center justify-center text-2xl`}>
                  {personality.avatar_emoji || '🎭'}
                </div>
              </div>
              <CardTitle className="text-xl">{personality.name}</CardTitle>
              <CardDescription className="text-sm">{personality.description}</CardDescription>
              
              <div className="flex flex-wrap gap-1 justify-center mt-3">
                {personality.service_type && (
                  <Badge variant="secondary" className="text-xs">
                    {personality.service_type}
                  </Badge>
                )}
                {personality.personality_type && (
                  <Badge variant="outline" className="text-xs">
                    {personality.personality_type}
                  </Badge>
                )}
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {Array.isArray(personality.traits) && personality.traits.length > 0 && (
                <div>
                  <h4 className="font-semibold text-sm mb-2">Personality Traits:</h4>
                  <div className="flex flex-wrap gap-1">
                    {personality.traits.map((trait: string, index: number) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {trait}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-3">
                <div className="text-center">
                  <p className="text-lg font-bold text-primary">$1/month</p>
                </div>

                {/* Voice Test Button */}
                <div className="relative">
                  <Button
                    onClick={() => handleVoiceTest(personality)}
                    variant="outline"
                    size="sm"
                    className="w-full"
                    disabled={isGenerating}
                    aria-label={
                      isPersonalityPlaying(personality.id) && isPlaying
                        ? `Pause voice sample for ${personality.name}`
                        : `Play voice sample for ${personality.name}`
                    }
                  >
                    {isPersonalityPlaying(personality.id) ? (
                      isGenerating ? (
                        <>
                          <Loader2 className="mr-2 h-4 w-4 animate-spin motion-reduce:animate-none" />
                          Loading…
                        </>
                      ) : (
                        <>
                          <Pause className="mr-2 h-4 w-4" />
                          Pause ⏸
                        </>
                      )
                    ) : (
                      <>
                        <Play className="mr-2 h-4 w-4" />
                        Play ▶︎
                      </>
                    )}
                  </Button>
                  
                  {/* Screen reader status updates */}
                  {statusMessage && playingPersonalityId === personality.id && (
                    <span className="sr-only" role="status" aria-live="polite">
                      {statusMessage}
                    </span>
                  )}
                </div>

                {/* Select Button */}
                <Button
                  onClick={() => handlePersonalitySelect(personality, service)}
                  variant={service === 'concierge' ? 'hero' : 'default'}
                  className="w-full font-semibold"
                  disabled={isSelected}
                >
                  {isSelected ? (
                    <>
                      <Check className="mr-2 h-4 w-4" />
                      Selected
                    </>
                  ) : (
                    `Select ${personality.name}`
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );

  if (mode === 'compact') {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h3 className="text-2xl font-bold mb-2">Choose Your AI Personality</h3>
          <p className="text-muted-foreground">
            Select the personality type that resonates with you for a more personalized experience
          </p>
        </div>
        <PersonalityGrid service={serviceType === 'both' ? 'concierge' : serviceType} />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Users className="h-8 w-8 text-primary" />
          <h2 className="text-3xl font-bold">Choose Your AI Personalities</h2>
        </div>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Select the perfect AI personalities for your dating journey and life management. 
          Each personality offers a unique interaction style to make your experience more enjoyable and effective.
        </p>
      </div>

      {serviceType === 'both' ? (
        <Tabs value={selectedTab} onValueChange={(value) => setSelectedTab(value as 'concierge' | 'personal_assistant')} className="w-full">
          <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto">
            <TabsTrigger value="concierge" className="flex items-center gap-2">
              <Heart className="h-4 w-4" />
              Dating Concierge
            </TabsTrigger>
            <TabsTrigger value="personal_assistant" className="flex items-center gap-2">
              <Bot className="h-4 w-4" />
              Life Assistant
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="concierge" className="space-y-6">
            <div className="text-center">
              <h3 className="text-2xl font-bold mb-2 text-love-red">Dating Concierge Personalities</h3>
              <p className="text-muted-foreground">
                Your personal relationship guide and dating coach
              </p>
            </div>
            <PersonalityGrid service="concierge" />
          </TabsContent>
          
          <TabsContent value="personal_assistant" className="space-y-6">
            <div className="text-center">
              <h3 className="text-2xl font-bold mb-2 text-teal-600">Life Assistant Personalities</h3>
              <p className="text-muted-foreground">
                Your AI companion for managing every aspect of daily life
              </p>
            </div>
            <PersonalityGrid service="personal_assistant" />
          </TabsContent>
        </Tabs>
      ) : (
        <div className="space-y-6">
          <div className="text-center">
            <h3 className="text-2xl font-bold mb-2">
              {serviceLabels[serviceType as keyof typeof serviceLabels]?.title} Personalities
            </h3>
            <p className="text-muted-foreground">
              {serviceLabels[serviceType as keyof typeof serviceLabels]?.description}
            </p>
          </div>
          <PersonalityGrid service={serviceType} />
        </div>
      )}

      <div className="bg-muted/50 rounded-lg p-6 text-center">
        <div className="flex items-center justify-center gap-2 mb-3">
          <Star className="h-5 w-5 text-yellow-500" />
          <h4 className="font-semibold">Why Choose Different Personalities?</h4>
        </div>
        <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
          Each AI personality has a unique communication style, approach, and set of traits. 
          Choose personalities that match your preferences for a more natural, enjoyable, and effective interaction experience.
          You can select different personalities for different services to get the best experience for each area of your life.
        </p>
      </div>

      {/* Personality Naming Modal */}
      <PersonalityNamingModal
        isOpen={showNamingModal}
        onClose={() => setShowNamingModal(false)}
        personality={selectedPersonality as any}
        serviceType={namingServiceType}
        onSuccess={handleNamingSuccess}
      />
    </div>
  );
}