import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Heart, Bot, ArrowLeft, Sparkles, Crown, Zap, Volume2, Play, Pause } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate, useSearchParams } from "react-router-dom";
import PersonalityNamingModal from "@/components/PersonalityNamingModal";
import NavigationHeader from "@/components/NavigationHeader";
import { PersonalityVoiceSamples } from "@/components/PersonalityVoiceSamples";
import { usePersonalityVoice } from "@/hooks/usePersonalityVoice";

// Import all specific personality avatars
import avatarBestFriend from "@/assets/avatar-best-friend.jpg";
import avatarBrutallyHonest from "@/assets/avatar-brutally-honest.jpg";
import avatarChaosAgent from "@/assets/avatar-chaos-agent.jpg";
import avatarComedyRelief from "@/assets/avatar-comedy-relief.jpg";
import avatarDiva from "@/assets/avatar-diva.jpg";
import avatarGothicRomantic from "@/assets/avatar-gothic-romantic.jpg";
import avatarGuru from "@/assets/avatar-guru.jpg";
import avatarHopelessRomantic from "@/assets/avatar-hopeless-romantic.jpg";
import avatarHypePerson from "@/assets/avatar-hype-person.jpg";
import avatarJetSetter from "@/assets/avatar-jet-setter.jpg";
import avatarLGBTQAdvocate from "@/assets/avatar-lgbtq-advocate.jpg";
import avatarMatchmaker from "@/assets/avatar-matchmaker.jpg";
import avatarMemeLord from "@/assets/avatar-meme-lord.jpg";
import avatarMinimalist from "@/assets/avatar-minimalist.jpg";
import avatarOverachiever from "@/assets/avatar-overachiever.jpg";
import avatarPsychologyPhD from "@/assets/avatar-psychology-phd.jpg";
import avatarRebel from "@/assets/avatar-rebel.jpg";
import avatarSassyQueen from "@/assets/avatar-sassy-queen.jpg";
import avatarSouthernBelle from "@/assets/avatar-southern-belle.jpg";
import avatarStrategist from "@/assets/avatar-strategist.jpg";
import avatarWellnessGuru from "@/assets/avatar-wellness-guru.jpg";
import avatarWingPerson from "@/assets/avatar-wing-person.jpg";
import avatarZenMaster from "@/assets/avatar-zen-master.jpg";
import avatarRomantic from "@/assets/avatar-romantic.jpg";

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
}

const PersonalitySelector = () => {
  console.log('🎭 PersonalitySelector component is rendering!');
  
  const [personalities, setPersonalities] = useState<ConciergePersonality[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPersonality, setSelectedPersonality] = useState<ConciergePersonality | null>(null);
  const [showNamingModal, setShowNamingModal] = useState(false);
  const [playingPersonality, setPlayingPersonality] = useState<string | null>(null);
  const [searchParams] = useSearchParams();
  const serviceType = searchParams.get('service') || 'concierge';
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const { speakText, isGenerating, isPlaying, stopSpeaking, getVoiceConfig } = usePersonalityVoice();
  
  console.log('🎭 PersonalitySelector state:', { 
    personalitiesCount: personalities.length, 
    loading, 
    serviceType,
    userExists: !!user 
  });

  useEffect(() => {
    fetchPersonalities();
  }, []);

  const fetchPersonalities = async () => {
    try {
      console.log('Fetching personalities...');
    const { data, error } = await supabase
      .from('concierge_personalities_public')
      .select('*')
      .eq('is_active', true)
      .order('name', { ascending: true });

      console.log('Supabase response:', { data, error });

      if (error) {
        console.error('Supabase error:', error);
        throw error;
      }
      
      console.log('Processed personalities:', data);
      setPersonalities((data as any) || []);
    } catch (error) {
      console.error('Error fetching personalities:', error);
      toast({
        title: "Error",
        description: "Failed to load personality options",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handlePersonalitySelect = async (personality: ConciergePersonality) => {
    if (!user) {
      navigate('/signup');
      return;
    }

    setSelectedPersonality(personality);
    setShowNamingModal(true);
  };

  const handleNamingSuccess = (customName: string, changeInfo: any) => {
    // Navigate based on service type
    if (serviceType === 'concierge') {
      navigate('/profile-assistance');
    } else if (serviceType === 'personal_assistant') {
      navigate('/personal-assistant');
    }
  };

  const getPersonalityTypeIcon = (type: string) => {
    switch (type) {
      case 'Academic & Research':
      case 'Specialized':
        return <Sparkles className="h-5 w-5" />;
      case 'Fun & Playful':
      case 'Fun & Digital':
        return <Zap className="h-5 w-5" />;
      case 'Military & Tactical':
      case 'Strategic & Driven':
        return <Crown className="h-5 w-5" />;
      default:
        return <Heart className="h-5 w-5" />;
    }
  };

  const getPersonalityTypeColor = (type: string) => {
    // Gender neutral color scheme using blues, greens, and grays
    switch (type) {
      case 'Academic & Research':
      case 'Specialized':
        return 'from-slate-500 to-gray-600';
      case 'Fun & Playful':
      case 'Fun & Digital':
        return 'from-teal-500 to-cyan-600';
      case 'Military & Tactical':
      case 'Strategic & Driven':
        return 'from-blue-500 to-indigo-600';
      case 'Dark & Mysterious':
        return 'from-gray-700 to-slate-800';
      default:
        return 'from-emerald-500 to-green-600';
    }
  };

  const getPersonalityAvatar = (personalityName: string) => {
    // Map each specific personality name to its unique avatar
    const avatarMap: Record<string, string> = {
      'The Best Friend': avatarBestFriend,
      'The Brutally Honest': avatarBrutallyHonest,
      'The Chaos Agent': avatarChaosAgent,
      'The Comedy Relief': avatarComedyRelief,
      'The Diva': avatarDiva,
      'The Gothic Romantic': avatarGothicRomantic,
      'The Guru': avatarGuru,
      'The Hopeless Romantic': avatarHopelessRomantic,
      'The Hype Person': avatarHypePerson,
      'The International Jet Setter': avatarJetSetter,
      'The LGBTQ+ Advocate': avatarLGBTQAdvocate,
      'The Matchmaker': avatarMatchmaker,
      'The Meme Lord': avatarMemeLord,
      'The Minimalist': avatarMinimalist,
      'The Over Achiever': avatarOverachiever,
      'The Psychology PhD': avatarPsychologyPhD,
      'The Rebel Without a Cause': avatarRebel,
      'The Romantic': avatarRomantic,
      'The Sassy Queen': avatarSassyQueen,
      'The Southern Belle': avatarSouthernBelle,
      'The Strategist': avatarStrategist,
      'The Wellness Guru': avatarWellnessGuru,
      'The Wing Person': avatarWingPerson,
      'The Zen Master': avatarZenMaster,
    };
    
    // Add validation and fallback
    const selectedAvatar = avatarMap[personalityName];
    if (!selectedAvatar) {
      console.warn(`No avatar found for personality: ${personalityName}, using fallback`);
      return avatarBestFriend;
    }
    return selectedAvatar;
  };

  const getPersonalityVoiceType = (personalityName: string) => {
    // Map personalities to voice types
    const voiceMap: Record<string, string> = {
      'The Best Friend': 'supportive',
      'The Brutally Honest': 'confident', 
      'The Chaos Agent': 'playful',
      'The Comedy Relief': 'playful',
      'The Diva': 'caring',
      'The Gothic Romantic': 'romantic',
      'The Guru': 'wise',
      'The Hopeless Romantic': 'romantic',
      'The Hype Person': 'energetic',
      'The International Jet Setter': 'confident',
      'The LGBTQ+ Advocate': 'supportive',
      'The Matchmaker': 'caring',
      'The Meme Lord': 'playful',
      'The Minimalist': 'minimalist',
      'The Over Achiever': 'coaching',
      'The Psychology PhD': 'professional',
      'The Rebel Without a Cause': 'confident',
      'The Romantic': 'deep_romantic',
      'The Sassy Queen': 'confident',
      'The Southern Belle': 'southern_belle',
      'The Strategist': 'professional',
      'The Wellness Guru': 'wise',
      'The Wing Person': 'wing_person',
      'The Zen Master': 'minimalist',
    };
    
    return voiceMap[personalityName] || 'supportive';
  };

  const getPersonalityIntro = (personality: ConciergePersonality) => {
    const name = personality.name.replace('The ', '');
    const style = personality.service_type || 'AI companion';
    return `Hello! I'm your ${name} ${style}. I'm ready to help you on your journey. Let's make this amazing together!`;
  };

  const handleVoiceTest = async (personality: ConciergePersonality) => {
    console.log('🎤 Voice test clicked for:', personality.name);
    
    if (isPersonalityPlaying(personality.id)) {
      console.log('🛑 Stopping current playback');
      stopSpeaking();
      setPlayingPersonality(null);
      return;
    }

    try {
      console.log('🎵 Starting voice test for:', personality.name);
      setPlayingPersonality(personality.id);
      const voiceType = getPersonalityVoiceType(personality.name);
      const introText = getPersonalityIntro(personality);
      
      console.log('🎯 Voice type:', voiceType);
      console.log('📝 Intro text:', introText);
      
      const cfg = getVoiceConfig(voiceType);
      await speakText(introText, voiceType, cfg?.voice_id);
      
      console.log('✅ Voice test completed for:', personality.name);
    } catch (error) {
      console.error('❌ Error testing voice for', personality.name, ':', error);
      toast({
        title: "Voice Test Failed",
        description: "Could not play voice sample. Please try again.",
        variant: "destructive"
      });
    } finally {
      console.log('🏁 Cleaning up voice test for:', personality.name);
      setPlayingPersonality(null);
    }
  };

  const isPersonalityPlaying = (personalityId: string) => {
    return playingPersonality === personalityId && (isGenerating || isPlaying);
  };

  const serviceConfig = {
    concierge: {
      title: "Select Your AI Personas",
      subtitle: "Your personal relationship guide awaits!",
      description: "Select the personality that will guide your romantic journey with wisdom, support, and expertise.",
      icon: <Heart className="h-8 w-8" />,
      gradient: "from-blue-500 to-teal-600"
    },
    personal_assistant: {
      title: "Pick Your Life Assistant",
      subtitle: "Your AI companion for everything else!",
      description: "Choose the personality that will help you navigate daily life with intelligence, support, and guidance.",
      icon: <Bot className="h-8 w-8" />,
      gradient: "from-emerald-500 to-green-600"
    }
  };

  const config = serviceConfig[serviceType as keyof typeof serviceConfig] || serviceConfig.concierge;

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    );
  }

const groupedPersonalities = personalities.reduce((acc, personality) => {
  const key = personality.service_type || 'General';
  if (!acc[key]) acc[key] = [];
  acc[key].push(personality);
  return acc;
}, {} as Record<string, ConciergePersonality[]>);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted">
      <NavigationHeader />
      
      <div className="container mx-auto px-4 pt-4 pb-8">
        {/* Compact Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className={`w-12 h-12 rounded-full bg-gradient-to-r ${config.gradient} flex items-center justify-center text-white`}>
              <div className="text-xl">
                {config.icon}
              </div>
            </div>
          </div>
          
          <h1 className="text-3xl font-bold mb-3 bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            {config.title}
          </h1>
          <p className="text-xl text-muted-foreground mb-2">{config.subtitle}</p>
          <p className="text-base text-muted-foreground max-w-2xl mx-auto">
            {config.description}
          </p>
        </div>

        {/* Tabs for Personality Selection and Voice Samples */}
        <Tabs defaultValue="selector" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-8">
            <TabsTrigger value="selector">Choose Personality</TabsTrigger>
            <TabsTrigger value="voices">Voice Samples</TabsTrigger>
          </TabsList>
          
          <TabsContent value="selector" className="space-y-8">
            {/* All Personalities Mixed Together - 3 per row */}
            <div className="mb-8">
          <div className="flex items-center gap-3 mb-6 justify-center">
            <h2 className="text-xl font-bold">Choose Your Perfect AI Personality</h2>
            <Badge variant="outline" className="text-xs">
              {personalities.length} personalities
            </Badge>
          </div>
          
          {/* Fixed 3 columns layout - all personalities mixed together */}
          <div className="grid grid-cols-3 gap-6 justify-items-center">
            {personalities.map((personality) => (
              <Card 
                key={personality.id}
                className="relative hover:shadow-lg transition-all duration-300 transform hover:-translate-y-1 border hover:border-primary/30 bg-gradient-to-br from-card to-card/90 group w-full max-w-xs"
              >
                <CardContent className="p-5 text-center">
                  {/* Slightly larger avatar for 3-column layout */}
                  <div className="mb-4 flex justify-center">
                    <Button
                      onClick={() => handlePersonalitySelect(personality)}
                      className="w-20 h-20 rounded-full p-0 overflow-hidden hover:scale-105 transition-all duration-300 shadow-md hover:shadow-lg border-2 border-white/20"
                      size="icon"
                    >
                      <img 
                        src={getPersonalityAvatar(personality.name)} 
                        alt={`${personality.name} avatar`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          console.warn(`Avatar failed to load for ${personality.name}, using fallback`);
                          e.currentTarget.src = avatarBestFriend; // Fallback to default
                        }}
                        onLoad={() => {
                          console.log(`Avatar loaded successfully for ${personality.name}`);
                        }}
                      />
                    </Button>
                  </div>

                  {/* Name & Style with better spacing */}
                  <h3 className="text-lg font-semibold mb-3 leading-tight">{personality.name}</h3>
                  {personality.service_type && (
                    <Badge 
                      variant="secondary" 
                      className={`mb-4 bg-gradient-to-r ${getPersonalityTypeColor(personality.service_type)} text-white border-0 text-sm`}
                    >
                      {personality.service_type}
                    </Badge>
                  )}

                  {/* Description with better spacing */}
                  <p className="text-muted-foreground text-sm mb-4 leading-snug line-clamp-3">
                    {personality.description}
                  </p>

                  {/* Top 3 Traits */}
                  <div className="flex flex-wrap gap-1 justify-center mb-4">
                    {personality.traits?.slice(0, 3).map((trait: string, index: number) => (
                      <Badge key={index} variant="outline" className="text-xs px-2 py-1">
                        {trait}
                      </Badge>
                    ))}
                  </div>

                  {/* Voice Test & Price */}
                  <div className="space-y-3">
                    <Button
                      onClick={() => handleVoiceTest(personality)}
                      disabled={isGenerating && playingPersonality !== personality.id}
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      {isPersonalityPlaying(personality.id) ? (
                        <>
                          <Pause className="w-4 h-4 mr-2" />
                          {isGenerating ? 'Generating...' : 'Stop Voice'}
                        </>
                      ) : (
                        <>
                          <Volume2 className="w-4 h-4 mr-2" />
                          Test Voice
                        </>
                      )}
                    </Button>
                    
                    <p className="text-base font-semibold text-primary">${personality.price}/req</p>
                    <Button
                      onClick={() => handlePersonalitySelect(personality)}
                      className={`w-full bg-gradient-to-r ${getPersonalityTypeColor(personality.service_type || 'General')} hover:opacity-90 text-white border-0 text-sm py-2`}
                      size="default"
                    >
                      Choose ✨
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
            </div>

            {/* Compact Footer */}
            <div className="text-center mt-12 p-6 bg-muted/50 rounded-xl">
              <h3 className="text-xl font-bold mb-3">
                🎭 Why Pick Just One Personality? 🎭
              </h3>
              <p className="text-sm text-muted-foreground max-w-2xl mx-auto">
                Each personality brings their own unique flavor to your experience! 
                You can always come back and try different personalities for different moods. 
                Whether you need tough love, gentle guidance, or just someone to make you laugh - 
                we've got the perfect AI companion for every moment! 💖
              </p>
            </div>
          </TabsContent>
          
          <TabsContent value="voices">
            <PersonalityVoiceSamples />
          </TabsContent>
        </Tabs>
      </div>

      {/* Personality Naming Modal */}
      <PersonalityNamingModal
        isOpen={showNamingModal}
        onClose={() => setShowNamingModal(false)}
        personality={selectedPersonality as any}
        serviceType={serviceType}
        onSuccess={handleNamingSuccess}
      />
    </div>
  );
};

export default PersonalitySelector;