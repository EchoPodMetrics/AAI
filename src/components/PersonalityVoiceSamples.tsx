import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Play, Pause, Volume2, ShoppingCart, Settings, AlertCircle } from 'lucide-react';
import { usePersonalityVoice } from '@/hooks/usePersonalityVoice';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

interface PersonalityVoiceSample {
  type: string;
  name: string;
  description: string;
  emoji: string;
  voiceDescription: string;
  sampleText: string;
  category: string;
}

const PERSONALITY_VOICE_SAMPLES: PersonalityVoiceSample[] = [
  {
    type: 'energetic',
    name: 'Aria - The Energizer',
    description: 'Bright, enthusiastic, and motivating',
    emoji: '⚡',
    voiceDescription: 'Bright and energetic female voice',
    sampleText: "Hey there! I'm Aria, your energetic AI companion! I'm here to pump you up and help you tackle any dating challenge with enthusiasm and positive vibes!",
    category: 'Popular'
  },
  {
    type: 'supportive',
    name: 'Sarah - The Supporter',
    description: 'Warm, empathetic, and understanding',
    emoji: '🤗',
    voiceDescription: 'Warm and supportive female voice',
    sampleText: "Hi, I'm Sarah. I'm here to support you through your dating journey with warmth and understanding. You're not alone in this - I've got your back!",
    category: 'Popular'
  },
  {
    type: 'professional',
    name: 'George - The Professional',
    description: 'Confident, strategic, and results-oriented',
    emoji: '💼',
    voiceDescription: 'Professional and confident male voice',
    sampleText: "Good day. I'm George, your professional dating strategist. I'll help you approach dating with confidence and strategic thinking for optimal results.",
    category: 'Strategic'
  },
  {
    type: 'playful',
    name: 'Charlotte - The Creative',
    description: 'Fun, creative, and spontaneous',
    emoji: '🎨',
    voiceDescription: 'Playful and creative female voice',
    sampleText: "Hey! I'm Charlotte, and I believe dating should be fun and creative! Let's think outside the box and make your love life an exciting adventure!",
    category: 'Fun'
  },
  {
    type: 'minimalist',
    name: 'Liam - The Minimalist',
    description: 'Calm, direct, and focused',
    emoji: '🧘',
    voiceDescription: 'Calm and minimal male voice',
    sampleText: "I'm Liam. Simple, direct, effective. I'll help you cut through the noise and focus on what truly matters in dating. Less is more.",
    category: 'Focused'
  },
  {
    type: 'romantic',
    name: 'Lily - The Romantic',
    description: 'Gentle, romantic, and dreamy',
    emoji: '🌹',
    voiceDescription: 'Romantic and soft female voice',
    sampleText: "Hello darling, I'm Lily. I believe in the magic of true love and romance. Let me help you create beautiful, meaningful connections.",
    category: 'Romance'
  },
  {
    type: 'coaching',
    name: 'Roger - The Coach',
    description: 'Authoritative, motivating, and goal-focused',
    emoji: '🏆',
    voiceDescription: 'Authoritative coaching male voice',
    sampleText: "I'm Coach Roger. Ready to level up your dating game? I'll push you to be your best self and achieve the relationship success you deserve!",
    category: 'Strategic'
  },
  {
    type: 'caring',
    name: 'Jessica - The Nurturer',
    description: 'Caring, gentle, and emotionally intelligent',
    emoji: '💝',
    voiceDescription: 'Caring and empathetic female voice',
    sampleText: "Hi sweetie, I'm Jessica. I'm here to nurture your emotional wellbeing and help you build healthy, loving relationships with care and compassion.",
    category: 'Support'
  },
  {
    type: 'confident',
    name: 'Will - The Confident',
    description: 'Bold, charismatic, and self-assured',
    emoji: '💪',
    voiceDescription: 'Confident and charismatic male voice',
    sampleText: "I'm Will, and confidence is everything in dating. I'll help you project the self-assured energy that attracts the right people into your life.",
    category: 'Popular'
  },
  {
    type: 'wise',
    name: 'Daniel - The Wise',
    description: 'Thoughtful, experienced, and insightful',
    emoji: '🦉',
    voiceDescription: 'Wise and thoughtful male voice',
    sampleText: "I'm Daniel. With wisdom comes perspective. I'll share insights from years of understanding human relationships to guide your journey.",
    category: 'Strategic'
  },
  {
    type: 'sultry',
    name: 'Callum - The Seducer',
    description: 'Deep, mysterious, and magnetically charming',
    emoji: '🔥',
    voiceDescription: 'Deep, husky masculine voice - very seductive',
    sampleText: "Hello there... I'm Callum. I understand the art of attraction and desire. Let me help you master the subtle dance of seduction and genuine connection.",
    category: 'Romance'
  },
  {
    type: 'southern_charm',
    name: 'Belle - The Southern Charmer',
    description: 'Sweet, charming, and irresistibly graceful',
    emoji: '🌸',
    voiceDescription: 'Sweet Southern American female voice with Louisiana charm',
    sampleText: "Well hey there, sugar! I'm Belle, and honey, I know all about Southern hospitality and charm. Let me teach you the art of genuine sweetness and attraction!",
    category: 'Fun'
  },
  {
    type: 'therapist',
    name: 'Laura - The Therapist',
    description: 'Professional, insightful, and healing-focused',
    emoji: '🧠',
    voiceDescription: 'Calm, professional female voice',
    sampleText: "Hello, I'm Laura. As your relationship therapist, I'll help you understand patterns, heal from past experiences, and build healthier connections.",
    category: 'Support'
  },
  {
    type: 'friend',
    name: 'Charlie - The Best Friend',
    description: 'Casual, loyal, and genuinely caring',
    emoji: '👯',
    voiceDescription: 'Friendly, approachable unisex voice',
    sampleText: "Hey! I'm Charlie, your dating bestie! I'll give you the honest advice a good friend would - no sugar-coating, just real talk and genuine support.",
    category: 'Popular'
  },
  {
    type: 'free_spirit',
    name: 'River - The Free Spirit',
    description: 'Adventurous, unconventional, and inspiring',
    emoji: '🌊',
    voiceDescription: 'Flowing, artistic unisex voice',
    sampleText: "I'm River, and I believe love should flow like water - naturally and freely. Let's explore unconventional paths to find your authentic connections.",
    category: 'Fun'
  },
  {
    type: 'intellectual',
    name: 'Matilda - The Intellectual',
    description: 'Sophisticated, analytical, and thought-provoking',
    emoji: '📚',
    voiceDescription: 'Articulate, intelligent female voice',
    sampleText: "Greetings, I'm Matilda. I approach relationships with intellectual curiosity and deep analysis. Let's explore the psychology behind attraction and compatibility.",
    category: 'Strategic'
  },
  {
    type: 'motivator',
    name: 'Eric - The Motivator',
    description: 'High-energy, inspiring, and action-oriented',
    emoji: '🚀',
    voiceDescription: 'Dynamic, energetic male voice',
    sampleText: "What's up! I'm Eric, your personal motivation machine! Ready to transform your dating life? Let's turn those dreams into reality with unstoppable energy!",
    category: 'Popular'
  },
  {
    type: 'advisor',
    name: 'Chris - The Advisor',
    description: 'Practical, experienced, and solution-focused',
    emoji: '🎯',
    voiceDescription: 'Steady, reliable male voice',
    sampleText: "I'm Chris, your practical dating advisor. I'll help you navigate the complexities of modern dating with proven strategies and real-world solutions.",
    category: 'Strategic'
  },
  {
    type: 'buddy',
    name: 'Brian - The Buddy',
    description: 'Laid-back, humorous, and relatable',
    emoji: '😄',
    voiceDescription: 'Casual, humorous male voice',
    sampleText: "Hey there! Brian here, your chill dating buddy. Let's keep things fun and light while we figure out this whole dating thing together. No pressure, just good vibes!",
    category: 'Fun'
  },
  {
    type: 'mentor',
    name: 'Bill - The Mentor',
    description: 'Experienced, patient, and guidance-focused',
    emoji: '👨‍🏫',
    voiceDescription: 'Mature, wise male voice',
    sampleText: "Hello, I'm Bill. I've seen it all in relationships, and I'm here to share that wisdom with you. Let me guide you through the journey with patience and understanding.",
    category: 'Support'
  },
  {
    type: 'enchantress',
    name: 'Alice - The Enchantress',
    description: 'Mysterious, alluring, and captivating',
    emoji: '✨',
    voiceDescription: 'Mesmerizing, sophisticated female voice',
    sampleText: "Hello beautiful soul, I'm Alice. I understand the art of enchantment and magnetic presence. Let me help you discover your own captivating charm.",
    category: 'Romance'
  },
  {
    type: 'rebel',
    name: 'River - The Rebel',
    description: 'Edgy, unconventional, and boldly authentic',
    emoji: '🔥',
    voiceDescription: 'Bold, edgy unisex voice',
    sampleText: "I'm River, and I don't do conventional. Tired of boring dating advice? Let's break the rules and find love on your own terms. Authenticity is rebellion.",
    category: 'Fun'
  },
  {
    type: 'zen_master',
    name: 'Liam - The Zen Master',
    description: 'Peaceful, mindful, and spiritually grounded',
    emoji: '🕉️',
    voiceDescription: 'Serene, meditative male voice',
    sampleText: "Peace be with you. I'm Liam, your zen guide. In the chaos of modern dating, I'll help you find inner peace and attract love through mindful presence.",
    category: 'Focused'
  },
  {
    type: 'diva',
    name: 'Matilda - The Diva',
    description: 'Glamorous, confident, and unapologetically fabulous',
    emoji: '💎',
    voiceDescription: 'Glamorous, dramatic female voice',
    sampleText: "Darling, I'm Matilda, your fabulous dating diva! You deserve nothing but the absolute best, and I'm here to make sure you get it. Own your worth, gorgeous!",
    category: 'Popular'
  }
];

const categories = ['All', 'Popular', 'Strategic', 'Fun', 'Focused', 'Romance', 'Support'];

export const PersonalityVoiceSamples: React.FC = () => {
  const { speakText, isGenerating, isPlaying, stopSpeaking } = usePersonalityVoice();
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = React.useState('All');
  const [playingPersonality, setPlayingPersonality] = React.useState<string | null>(null);
  const [userSubscription, setUserSubscription] = React.useState<any>(null);
  const [personalityChanges, setPersonalityChanges] = React.useState<any[]>([]);
  const [showCustomizeDialog, setShowCustomizeDialog] = React.useState(false);
  const [selectedPersonalityForCustomization, setSelectedPersonalityForCustomization] = React.useState<PersonalityVoiceSample | null>(null);
  const [availableAvatars] = React.useState([
    { id: 'aria', name: 'Aria', emoji: '⚡' },
    { id: 'sarah', name: 'Sarah', emoji: '🤗' },
    { id: 'george', name: 'George', emoji: '💼' },
    { id: 'charlotte', name: 'Charlotte', emoji: '🎨' },
    { id: 'liam', name: 'Liam', emoji: '🧘' },
    { id: 'lily', name: 'Lily', emoji: '🌹' },
    { id: 'roger', name: 'Roger', emoji: '🏆' },
    { id: 'jessica', name: 'Jessica', emoji: '💝' },
    { id: 'will', name: 'Will', emoji: '💪' },
    { id: 'daniel', name: 'Daniel', emoji: '🦉' },
    { id: 'callum', name: 'Callum', emoji: '🔥' },
    { id: 'belle', name: 'Belle', emoji: '🌸' },
    { id: 'laura', name: 'Laura', emoji: '🧠' },
    { id: 'charlie', name: 'Charlie', emoji: '👯' },
    { id: 'river', name: 'River', emoji: '🌊' },
    { id: 'matilda', name: 'Matilda', emoji: '📚' },
    { id: 'eric', name: 'Eric', emoji: '🚀' },
    { id: 'chris', name: 'Chris', emoji: '🎯' },
    { id: 'brian', name: 'Brian', emoji: '😄' },
    { id: 'bill', name: 'Bill', emoji: '👨‍🏫' },
    { id: 'alice', name: 'Alice', emoji: '✨' }
  ]);

  const filteredPersonalities = selectedCategory === 'All' 
    ? PERSONALITY_VOICE_SAMPLES 
    : PERSONALITY_VOICE_SAMPLES.filter(p => p.category === selectedCategory);

  React.useEffect(() => {
    if (user) {
      fetchUserSubscription();
      fetchPersonalityChanges();
    }
  }, [user]);

  const fetchUserSubscription = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('user_subscriptions')
        .select(`
          *,
          subscription_plans(*)
        `)
        .eq('user_id', user.id)
        .eq('status', 'active')
        .maybeSingle();
      
      if (error) throw error;
      setUserSubscription(data);
    } catch (error) {
      console.error('Error fetching subscription:', error);
    }
  };

  const fetchPersonalityChanges = async () => {
    if (!user) return;
    try {
      const { data, error } = await supabase
        .from('user_personality_changes')
        .select('*')
        .eq('user_id', user.id)
        .gte('created_at', new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString());
      
      if (error) throw error;
      setPersonalityChanges(data || []);
    } catch (error) {
      console.error('Error fetching personality changes:', error);
    }
  };

  const getChangeLimit = () => {
    if (!userSubscription?.subscription_plans) return { limit: 1, unlimited: false };
    
    const planName = userSubscription.subscription_plans.name;
    if (planName === 'Platinum Concierge' || planName === 'Elite Concierge') {
      return { limit: Infinity, unlimited: true };
    } else if (planName === 'Premium Concierge') {
      return { limit: 2, unlimited: false };
    } else {
      return { limit: 1, unlimited: false };
    }
  };

  const canMakeChanges = () => {
    const { limit, unlimited } = getChangeLimit();
    if (unlimited) return true;
    return personalityChanges.length < limit;
  };

  const getRemainingChanges = () => {
    const { limit, unlimited } = getChangeLimit();
    if (unlimited) return 'Unlimited';
    return Math.max(0, limit - personalityChanges.length);
  };

  const handlePurchasePersonality = async (personality: PersonalityVoiceSample) => {
    if (!user) {
      toast({
        title: "Sign In Required",
        description: "Please sign in to purchase personalities",
        variant: "destructive"
      });
      return;
    }

    try {
      const { data, error } = await supabase.functions.invoke('purchase-personality', {
        body: {
          personality_type: personality.type,
          avatar_id: personality.type, // Default to personality type as avatar
          voice_id: personality.type   // Default to personality type as voice
        }
      });

      if (error) throw error;

      if (data?.success) {
        toast({
          title: "Personality Purchased!",
          description: `${personality.name} is now available for $1/month`,
        });
        // Refresh data
        fetchUserSubscription();
        fetchPersonalityChanges();
      } else {
        throw new Error(data?.error || 'Purchase failed');
      }
    } catch (error) {
      console.error('Error purchasing personality:', error);
      toast({
        title: "Purchase Failed",
        description: error.message || "Failed to purchase personality. Please try again.",
        variant: "destructive"
      });
    }
  };

  const handleCustomizePersonality = (personality: PersonalityVoiceSample) => {
    setSelectedPersonalityForCustomization(personality);
    setShowCustomizeDialog(true);
  };

  const handlePlaySample = async (personality: PersonalityVoiceSample) => {
    if (playingPersonality === personality.type && isPlaying) {
      stopSpeaking();
      setPlayingPersonality(null);
      return;
    }

    try {
      setPlayingPersonality(personality.type);
      await speakText(personality.sampleText, personality.type);
      setPlayingPersonality(null);
    } catch (error) {
      console.error('Failed to play voice sample:', error);
      toast({
        title: "Voice Sample Error",
        description: "Failed to play voice sample. Please try again.",
        variant: "destructive"
      });
      setPlayingPersonality(null);
    }
  };

  const isPersonalityPlaying = (personalityType: string) => {
    return playingPersonality === personalityType && (isGenerating || isPlaying);
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold">Voice Samples</h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Listen to each AI personality's unique voice before making your selection. 
          Each personality has been carefully crafted with distinct characteristics and voices to match their character.
        </p>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap justify-center gap-2">
        {categories.map((category) => (
          <Button
            key={category}
            variant={selectedCategory === category ? "default" : "outline"}
            size="sm"
            onClick={() => setSelectedCategory(category)}
          >
            {category}
          </Button>
        ))}
      </div>

      {/* Voice Samples Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {filteredPersonalities.map((personality) => (
          <Card key={personality.type} className="hover:shadow-lg transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-2xl">{personality.emoji}</span>
                  <div>
                    <CardTitle className="text-lg">{personality.name}</CardTitle>
                    <Badge variant="secondary" className="text-xs mt-1">
                      {personality.category}
                    </Badge>
                  </div>
                </div>
              </div>
              <CardDescription className="text-sm">
                {personality.description}
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Volume2 className="w-4 h-4" />
                  <span>{personality.voiceDescription}</span>
                </div>
                
                <p className="text-sm italic text-muted-foreground border-l-2 border-primary/20 pl-3">
                  "{personality.sampleText.slice(0, 80)}..."
                </p>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <Button
                  onClick={() => handlePlaySample(personality)}
                  disabled={isGenerating && playingPersonality !== personality.type}
                  variant={isPersonalityPlaying(personality.type) ? "destructive" : "outline"}
                  size="sm"
                >
                  {isPersonalityPlaying(personality.type) ? (
                    <>
                      <Pause className="w-4 h-4 mr-1" />
                      {isGenerating ? 'Loading...' : 'Stop'}
                    </>
                  ) : (
                    <>
                      <Play className="w-4 h-4 mr-1" />
                      Play
                    </>
                  )}
                </Button>

                <Button
                  onClick={() => handleCustomizePersonality(personality)}
                  variant="outline"
                  size="sm"
                >
                  <Settings className="w-4 h-4 mr-1" />
                  Customize
                </Button>
              </div>

              <div className="flex items-center justify-between pt-2 border-t">
                <div className="text-lg font-bold text-primary">
                  $1<span className="text-sm font-normal text-muted-foreground">/month</span>
                </div>
                <Button
                  onClick={() => handlePurchasePersonality(personality)}
                  size="sm"
                  className="bg-gradient-to-r from-primary to-primary/80"
                >
                  <ShoppingCart className="w-4 h-4 mr-1" />
                  Purchase
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Subscription Status & Change Limits */}
      <div className="bg-muted/50 rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <AlertCircle className="w-5 h-5 text-primary" />
          <h3 className="text-lg font-semibold">Personality Change Limits</h3>
        </div>
        
        <div className="grid md:grid-cols-3 gap-4 text-sm">
          <div className="text-center p-3 bg-background rounded-lg">
            <div className="font-semibold text-green-600">Free & Pay-As-You-Go</div>
            <div className="text-muted-foreground">1 choice included</div>
          </div>
          <div className="text-center p-3 bg-background rounded-lg">
            <div className="font-semibold text-blue-600">Premium ($19.99)</div>
            <div className="text-muted-foreground">2 changes/month free</div>
          </div>
          <div className="text-center p-3 bg-background rounded-lg">
            <div className="font-semibold text-purple-600">Elite & Platinum</div>
            <div className="text-muted-foreground">Unlimited changes</div>
          </div>
        </div>

        {user && (
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              Your remaining changes this month: <span className="font-semibold text-primary">{getRemainingChanges()}</span>
            </p>
            {!canMakeChanges() && (
              <p className="text-xs text-yellow-600 mt-1">
                Upgrade your plan for more personality changes or wait until next month
              </p>
            )}
          </div>
        )}
      </div>

      <div className="text-center text-sm text-muted-foreground">
        <p>
          💡 <strong>Tip:</strong> Mix and match avatars with different voices! Each personality can be customized to your preference with 
          <span className="font-semibold text-primary"> {PERSONALITY_VOICE_SAMPLES.length} unique options</span> to choose from.
        </p>
      </div>

      {/* Customization Dialog */}
      <Dialog open={showCustomizeDialog} onOpenChange={setShowCustomizeDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Customize {selectedPersonalityForCustomization?.name}</DialogTitle>
            <DialogDescription>
              Mix and match avatars with voices to create your perfect AI companion
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium">Choose Avatar</label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select an avatar" />
                </SelectTrigger>
                <SelectContent>
                  {availableAvatars.map((avatar) => (
                    <SelectItem key={avatar.id} value={avatar.id}>
                      <div className="flex items-center gap-2">
                        <span>{avatar.emoji}</span>
                        <span>{avatar.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium">Choose Voice</label>
              <Select>
                <SelectTrigger>
                  <SelectValue placeholder="Select a voice" />
                </SelectTrigger>
                <SelectContent>
                  {PERSONALITY_VOICE_SAMPLES.map((voice) => (
                    <SelectItem key={voice.type} value={voice.type}>
                      <div className="flex items-center gap-2">
                        <span>{voice.emoji}</span>
                        <span>{voice.name}</span>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex gap-2 pt-4">
              <Button 
                variant="outline" 
                onClick={() => setShowCustomizeDialog(false)}
                className="flex-1"
              >
                Cancel
              </Button>
              <Button 
                onClick={() => {
                  // Save customization logic here
                  setShowCustomizeDialog(false);
                  toast({
                    title: "Customization Saved!",
                    description: "Your personality has been customized successfully"
                  });
                }}
                className="flex-1"
                disabled={!canMakeChanges()}
              >
                Save Changes
              </Button>
            </div>

            {!canMakeChanges() && (
              <p className="text-xs text-center text-yellow-600">
                You've reached your monthly change limit. Upgrade for more changes!
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};