import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { encode as b64encode } from "https://deno.land/std@0.168.0/encoding/base64.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    console.log('Received request:', req.method);
    const requestBody = await req.json();
    console.log('Request body:', requestBody);
    
    const { text, voice_id, personality_type } = requestBody;

    if (!text) {
      console.error('No text provided in request');
      throw new Error('Text is required');
    }

    const ELEVENLABS_API_KEY = Deno.env.get('ELEVENLABS_API_KEY');
    if (!ELEVENLABS_API_KEY) {
      console.error('ElevenLabs API key not found in environment');
      throw new Error('ElevenLabs API key not configured');
    }
    
    console.log('ElevenLabs API key found:', ELEVENLABS_API_KEY ? 'Yes' : 'No');

    // Map personality types to ElevenLabs voice IDs
    const personalityVoices = {
      'energetic': '9BWtsMINqrJLrRacOk9x', // Aria - bright and energetic
      'supportive': 'EXAVITQu4vr4xnSDxMaL', // Sarah - warm and supportive
      'professional': 'JBFqnCBsd6RMkjVDRZzb', // George - professional and confident
      'playful': 'XB0fDUnXU5powFXDhCwa', // Charlotte - playful and creative
      'minimalist': 'TX3LPaxmHKxFdv7VOQHJ', // Liam - calm and minimal
      'romantic': 'pFZP5JQG7iQjIQuC4Bku', // Lily - romantic and soft
      'coaching': 'CwhRBWXzGAHq8TQ4Fs17', // Roger - authoritative coaching
      'caring': 'cgSgspJ2msm6clMCkdW9', // Jessica - caring and empathetic
      'confident': 'bIHbv24MWmeRgasZH58o', // Will - confident and charismatic
      'wise': 'onwK4e9ZLuTAKqWW03F9', // Daniel - wise and thoughtful
      'default': '9BWtsMINqrJLrRacOk9x' // Aria as default
    };

    // Use provided voice_id or map from personality_type
    const selectedVoiceId = voice_id || personalityVoices[personality_type] || personalityVoices.default;

    console.log(`Generating speech for personality: ${personality_type}, voice: ${selectedVoiceId}`);

    // Generate speech using ElevenLabs API
    const headers = new Headers();
    headers.set('Accept', 'audio/mpeg');
    headers.set('Content-Type', 'application/json');
    headers.set('xi-api-key', String(ELEVENLABS_API_KEY));

    const response = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${selectedVoiceId}` , {
      method: 'POST',
      headers,
      body: JSON.stringify({
        text: String(text),
        model_id: 'eleven_multilingual_v2',
        voice_settings: {
          stability: 0.5,
          similarity_boost: 0.75,
          style: 0,
          use_speaker_boost: true
        }
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('ElevenLabs API error:', {
        status: response.status,
        statusText: response.statusText,
        error: errorText,
        voiceId: selectedVoiceId
      });
      throw new Error(`ElevenLabs API error: ${response.status} - ${errorText}`);
    }

    // Convert audio buffer to base64
    const arrayBuffer = await response.arrayBuffer();
    const base64Audio = b64encode(new Uint8Array(arrayBuffer));

    console.log(`Successfully generated speech, audio length: ${arrayBuffer.byteLength} bytes`);

    return new Response(
      JSON.stringify({ 
        audioContent: base64Audio,
        voice_id: selectedVoiceId,
        personality_type: personality_type
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );
  } catch (error) {
    console.error('Text-to-speech error details:', {
      message: error.message,
      stack: error.stack,
      name: error.name
    });
    return new Response(
      JSON.stringify({ 
        error: error.message,
        details: 'Check function logs for more information' 
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      },
    );
  }
});