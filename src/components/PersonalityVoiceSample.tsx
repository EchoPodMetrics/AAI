import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Play, 
  Pause, 
  Volume2, 
  Download,
  Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/integrations/supabase/client';

interface PersonalityVoiceSampleProps {
  personality: {
    id: string;
    name: string;
    description: string;
    communication_style?: string;
  };
}

const PersonalityVoiceSample = ({ 
  personality
}: PersonalityVoiceSampleProps) => {
  const sampleText = "Hi there! I'm your AI dating concierge and I'm excited to help you find meaningful connections. Let's work together to build your confidence and create amazing dating experiences.";
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  const generateVoiceSample = async () => {
    try {
      setIsGenerating(true);
      
      // Select voice based on personality communication style
      const voiceMap: Record<string, string> = {
        'warm_and_supportive': 'alloy',
        'direct_and_honest': 'echo',
        'playful_and_energetic': 'fable',
        'calm_and_analytical': 'onyx',
        'empathetic_and_caring': 'nova',
        'confident_and_motivating': 'shimmer'
      };
      
      const selectedVoice = voiceMap[personality.communication_style] || 'alloy';
      
      const personalizedText = `Hello! I'm ${personality.name}. ${sampleText}`;
      
      const { data, error } = await supabase.functions.invoke('text-to-speech', {
        body: {
          text: personalizedText,
          voice: selectedVoice
        }
      });

      if (error) {
        throw error;
      }

      // Convert base64 to blob and create URL
      const audioBlob = new Blob([
        Uint8Array.from(atob(data.audioContent), c => c.charCodeAt(0))
      ], { type: 'audio/mpeg' });
      
      const url = URL.createObjectURL(audioBlob);
      setAudioUrl(url);
      
      toast.success('Voice sample generated!');
      
    } catch (error) {
      console.error('Error generating voice sample:', error);
      toast.error('Failed to generate voice sample');
    } finally {
      setIsGenerating(false);
    }
  };

  const playAudio = () => {
    if (audioRef.current && audioUrl) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play();
        setIsPlaying(true);
      }
    }
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
  };

  const downloadAudio = () => {
    if (audioUrl) {
      const a = document.createElement('a');
      a.href = audioUrl;
      a.download = `${personality.name}_voice_sample.mp3`;
      a.click();
    }
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Volume2 className="h-5 w-5" />
            Voice Preview
          </div>
          <Badge variant="outline">{personality.communication_style}</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <h4 className="font-medium">{personality.name}</h4>
          <p className="text-sm text-muted-foreground">
            {personality.description}
          </p>
        </div>

        <div className="bg-muted/50 p-3 rounded-lg">
          <p className="text-sm italic">
            "{sampleText}"
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!audioUrl ? (
            <Button
              onClick={generateVoiceSample}
              disabled={isGenerating}
              className="flex-1"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Volume2 className="h-4 w-4 mr-2" />
                  Generate Voice Sample
                </>
              )}
            </Button>
          ) : (
            <>
              <Button
                onClick={playAudio}
                variant="outline"
                className="flex-1"
              >
                {isPlaying ? (
                  <>
                    <Pause className="h-4 w-4 mr-2" />
                    Pause
                  </>
                ) : (
                  <>
                    <Play className="h-4 w-4 mr-2" />
                    Play Sample
                  </>
                )}
              </Button>
              
              <Button
                onClick={downloadAudio}
                variant="outline"
                size="sm"
              >
                <Download className="h-4 w-4" />
              </Button>
              
              <Button
                onClick={generateVoiceSample}
                variant="outline" 
                size="sm"
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  '🔄'
                )}
              </Button>
            </>
          )}
        </div>

        {audioUrl && (
          <audio
            ref={audioRef}
            src={audioUrl}
            onEnded={handleAudioEnded}
            style={{ display: 'none' }}
          />
        )}

        <div className="text-xs text-muted-foreground">
          Voice sample uses OpenAI TTS. Actual conversations use ElevenLabs for more natural speech.
        </div>
      </CardContent>
    </Card>
  );
};

export default PersonalityVoiceSample;