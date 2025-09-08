import { useState, useRef, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/components/ui/use-toast';

interface PersonalityVoiceConfig {
  voice_id: string;
  personality_type: string;
  voice_name: string;
  description: string;
}

// Personality voice mapping with ElevenLabs voices
const PERSONALITY_VOICES: Record<string, PersonalityVoiceConfig> = {
  'energetic': {
    voice_id: '9BWtsMINqrJLrRacOk9x',
    personality_type: 'energetic',
    voice_name: 'Aria',
    description: 'Bright, enthusiastic, and uplifting'
  },
  'supportive': {
    voice_id: 'EXAVITQu4vr4xnSDxMaL',
    personality_type: 'supportive',
    voice_name: 'Sarah',
    description: 'Warm, caring, and reassuring'
  },
  'professional': {
    voice_id: 'JBFqnCBsd6RMkjVDRZzb',
    personality_type: 'professional',
    voice_name: 'George',
    description: 'Confident, authoritative, and clear'
  },
  'playful': {
    voice_id: 'XB0fDUnXU5powFXDhCwa',
    personality_type: 'playful',
    voice_name: 'Charlotte',
    description: 'Fun, creative, and engaging'
  },
  'minimalist': {
    voice_id: 'TX3LPaxmHKxFdv7VOQHJ',
    personality_type: 'minimalist',
    voice_name: 'Liam',
    description: 'Calm, measured, and peaceful'
  },
  'romantic': {
    voice_id: 'pFZP5JQG7iQjIQuC4Bku',
    personality_type: 'romantic',
    voice_name: 'Lily',
    description: 'Soft, romantic, and intimate'
  },
  'coaching': {
    voice_id: 'CwhRBWXzGAHq8TQ4Fs17',
    personality_type: 'coaching',
    voice_name: 'Roger',
    description: 'Motivational, strong, and encouraging'
  },
  'caring': {
    voice_id: 'cgSgspJ2msm6clMCkdW9',
    personality_type: 'caring',
    voice_name: 'Jessica',
    description: 'Empathetic, gentle, and understanding'
  },
  'confident': {
    voice_id: 'Xb7hH8MSUJpSbSDYk0k2',
    personality_type: 'confident',
    voice_name: 'Alice',
    description: 'Sweet Southern American female voice with Louisiana charm'
  },
  'wise': {
    voice_id: 'onwK4e9ZLuTAKqWW03F9',
    personality_type: 'wise',
    voice_name: 'Daniel',
    description: 'Wise, thoughtful, and spiritual'
  },
  'southern_belle': {
    voice_id: 'XB0fDUnXU5powFXDhCwa',
    personality_type: 'southern_belle',
    voice_name: 'Charlotte',
    description: 'Sweet Southern American female voice'
  },
  'wing_person_duo': {
    voice_id: 'EXAVITQu4vr4xnSDxMaL', // Sarah (will alternate with Will)
    personality_type: 'wing_person_duo',
    voice_name: 'Sarah & Will',
    description: 'Male and female duo alternating conversation'
  },
  'deep_romantic': {
    voice_id: 'N2lVS1w4EtoT3dr4eOWO',
    personality_type: 'deep_romantic',
    voice_name: 'Callum',
    description: 'Deep, husky masculine voice - very sexy and romantic'
  },
  'wing_person': {
    voice_id: 'bIHbv24MWmeRgasZH58o',
    personality_type: 'wing_person',
    voice_name: 'Will',
    description: 'Confident supportive male voice - perfect wingman energy'
  },
  'sultry': {
    voice_id: 'N2lVS1w4EtoT3dr4eOWO',
    personality_type: 'sultry',
    voice_name: 'Callum',
    description: 'Deep, husky masculine voice - very seductive'
  },
  'southern_charm': {
    voice_id: 'Xb7hH8MSUJpSbSDYk0k2',
    personality_type: 'southern_charm',
    voice_name: 'Alice',
    description: 'Sweet Southern American female voice with Louisiana charm'
  },
  'therapist': {
    voice_id: 'FGY2WhTYpPnrIDTdsKH5',
    personality_type: 'therapist',
    voice_name: 'Laura',
    description: 'Calm, professional female voice'
  },
  'friend': {
    voice_id: 'IKne3meq5aSn9XLyUdCD',
    personality_type: 'friend',
    voice_name: 'Charlie',
    description: 'Friendly, approachable unisex voice'
  },
  'free_spirit': {
    voice_id: 'SAz9YHcvj6GT2YYXdXww',
    personality_type: 'free_spirit',
    voice_name: 'River',
    description: 'Flowing, artistic unisex voice'
  },
  'intellectual': {
    voice_id: 'XrExE9yKIg1WjnnlVkGX',
    personality_type: 'intellectual',
    voice_name: 'Matilda',
    description: 'Articulate, intelligent female voice'
  },
  'motivator': {
    voice_id: 'cjVigY5qzO86Huf0OWal',
    personality_type: 'motivator',
    voice_name: 'Eric',
    description: 'Dynamic, energetic male voice'
  },
  'advisor': {
    voice_id: 'iP95p4xoKVk53GoZ742B',
    personality_type: 'advisor',
    voice_name: 'Chris',
    description: 'Steady, reliable male voice'
  },
  'buddy': {
    voice_id: 'nPczCjzI2devNBz1zQrb',
    personality_type: 'buddy',
    voice_name: 'Brian',
    description: 'Casual, humorous male voice'
  },
  'mentor': {
    voice_id: 'pqHfZKP75CvOlQylNhV4',
    personality_type: 'mentor',
    voice_name: 'Bill',
    description: 'Mature, wise male voice'
  },
  'enchantress': {
    voice_id: 'Xb7hH8MSUJpSbSDYk0k2',
    personality_type: 'enchantress',
    voice_name: 'Alice',
    description: 'Mesmerizing, sophisticated female voice'
  },
  'rebel': {
    voice_id: 'SAz9YHcvj6GT2YYXdXww',
    personality_type: 'rebel',
    voice_name: 'River',
    description: 'Bold, edgy unisex voice'
  },
  'zen_master': {
    voice_id: 'TX3LPaxmHKxFdv7VOQHJ',
    personality_type: 'zen_master',
    voice_name: 'Liam',
    description: 'Serene, meditative male voice'
  },
  'diva': {
    voice_id: 'XrExE9yKIg1WjnnlVkGX',
    personality_type: 'diva',
    voice_name: 'Matilda',
    description: 'Glamorous, dramatic female voice'
  }
};

export function usePersonalityVoice() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playingPersonalityId, setPlayingPersonalityId] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string>('');
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const voiceCache = useRef<Map<string, string>>(new Map()); // persona_id -> objectURL
  const debounceRef = useRef<Map<string, number>>(new Map());
  const playedInSessionRef = useRef<Set<string>>(new Set());
  const abortControllerRef = useRef<AbortController | null>(null);
  const { toast } = useToast();

  const generateSpeechToObjectUrl = useCallback(async (
    text: string, 
    personalityType: string = 'energetic',
    voiceId?: string,
    personalityId?: string
  ): Promise<string | null> => {
    if (!text.trim()) {
      toast({
        title: "No text provided",
        description: "Please provide text to convert to speech",
        variant: "destructive"
      });
      return null;
    }

    // Check cache first - use persona_id as key for better caching
    const cachedUrl = personalityId ? voiceCache.current.get(personalityId) : null;
    if (cachedUrl) {
      console.log('Using cached audio URL for persona:', personalityId);
      return cachedUrl;
    }

    setIsGenerating(true);
    setStatusMessage('Loading voice sample…');
    
    // Create abort controller for timeout
    abortControllerRef.current = new AbortController();
    
    try {
      console.log('Generating speech with:', { text: text.slice(0, 50), personalityType, voiceId });
      
      // Setup timeout promise
      const timeoutPromise = new Promise<never>((_, reject) => {
        const timeoutId = setTimeout(() => {
          abortControllerRef.current?.abort();
          reject(new Error('Voice sample timed out. Please try again.'));
        }, 12000);
        
        // Clean up timeout if operation completes first
        abortControllerRef.current?.signal.addEventListener('abort', () => {
          clearTimeout(timeoutId);
        });
      });

      const functionPromise = supabase.functions.invoke('text-to-speech-personality', {
        body: {
          text: text.trim(),
          personality_type: personalityType,
          voice_id: voiceId
        }
      });

      const { data, error } = await Promise.race([functionPromise, timeoutPromise]);

      if (abortControllerRef.current?.signal.aborted) {
        throw new Error('Voice sample timed out. Please try again.');
      }

      if (error) {
        console.error('Supabase function error:', error);
        throw error;
      }

      if (!data?.audioContent) {
        throw new Error('Couldn\'t load this voice sample. Please try again.');
      }

      // Convert base64 to objectURL and cache it
      const binaryString = atob(data.audioContent);
      const bytes = new Uint8Array(binaryString.length);
      for (let i = 0; i < binaryString.length; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      
      const blob = new Blob([bytes], { type: 'audio/mpeg' });
      const objectUrl = URL.createObjectURL(blob);
      
      // Cache the object URL
      if (personalityId) {
        voiceCache.current.set(personalityId, objectUrl);
      }
      
      console.log('Successfully generated and cached audio object URL');
      return objectUrl;
    } catch (error: any) {
      console.error('Speech generation error:', error);
      
      let errorMessage = "Couldn't load this voice sample. Please try again.";
      if (error.message?.includes('timed out')) {
        errorMessage = "Voice sample timed out. Please try again.";
      }
      
      toast({
        title: "Voice Error",
        description: errorMessage,
        variant: "destructive"
      });
      return null;
    } finally {
      setIsGenerating(false);
      setStatusMessage('');
      abortControllerRef.current = null;
    }
  }, [toast]);

  const playAudioFromObjectUrl = useCallback(async (objectUrl: string, personalityId?: string): Promise<void> => {
    try {
      setIsPlaying(true);
      if (personalityId) {
        setPlayingPersonalityId(personalityId);
      }
      
      // Stop any currently playing audio
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.currentTime = 0;
      }
      
      // Create new audio element with cached object URL
      audioRef.current = new Audio(objectUrl);
      
      return new Promise((resolve, reject) => {
        if (!audioRef.current) {
          reject(new Error('Audio element not available'));
          return;
        }

        audioRef.current.onended = () => {
          setIsPlaying(false);
          setPlayingPersonalityId(null);
          resolve();
        };
        
        audioRef.current.onerror = (error) => {
          setIsPlaying(false);
          setPlayingPersonalityId(null);
          console.error('Audio playback error:', error);
          reject(new Error('Audio playback failed'));
        };
        
        audioRef.current.play().catch((error) => {
          setIsPlaying(false);
          setPlayingPersonalityId(null);
          console.error('Audio play error:', error);
          reject(error);
        });
      });
    } catch (error) {
      setIsPlaying(false);
      setPlayingPersonalityId(null);
      console.error('Audio playback setup error:', error);
      throw error;
    }
  }, []);

  const speakText = useCallback(async (
    text: string, 
    personalityType: string = 'energetic',
    voiceId?: string,
    personalityId?: string
  ): Promise<void> => {
    // Check debounce - ignore subsequent clicks for 1.5s
    if (personalityId) {
      const now = Date.now();
      const lastClick = debounceRef.current.get(personalityId) || 0;
      if (now - lastClick < 1500) {
        console.log('Debounced click for personality:', personalityId);
        return;
      }
      debounceRef.current.set(personalityId, now);
    }

    try {
      const audioObjectUrl = await generateSpeechToObjectUrl(text, personalityType, voiceId, personalityId);
      if (audioObjectUrl) {
        // Dispatch analytics event (once per session per persona) on first successful playback
        if (personalityId && !playedInSessionRef.current.has(personalityId)) {
          window.dispatchEvent(new CustomEvent('ux:persona_voice_play', {
            detail: { persona_id: personalityId, ts: Date.now() }
          }));
          playedInSessionRef.current.add(personalityId);
          console.log('[Analytics] ux:persona_voice_play event fired:', { persona_id: personalityId, ts: Date.now() });
        }
        
        await playAudioFromObjectUrl(audioObjectUrl, personalityId);
      }
    } catch (error: any) {
      console.error('Speak text error:', error);
      toast({
        title: "Playback Failed",
        description: error.message || "Failed to play audio",
        variant: "destructive"
      });
    }
  }, [generateSpeechToObjectUrl, playAudioFromObjectUrl, toast]);

  const stopSpeaking = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
      setPlayingPersonalityId(null);
    }
  }, []);

  const getVoiceConfig = useCallback((personalityType: string): PersonalityVoiceConfig => {
    return PERSONALITY_VOICES[personalityType] || PERSONALITY_VOICES.energetic;
  }, []);

  const getAllVoices = useCallback((): PersonalityVoiceConfig[] => {
    return Object.values(PERSONALITY_VOICES);
  }, []);

  return {
    speakText,
    stopSpeaking,
    getVoiceConfig,
    getAllVoices,
    isGenerating,
    isPlaying,
    playingPersonalityId,
    statusMessage,
    personalityVoices: PERSONALITY_VOICES
  };
}