import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface VoiceConversationRequest {
  personality_id: string;
  audio?: Blob;
  text?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false
        }
      }
    );

    const authHeader = req.headers.get('Authorization')!;
    const token = authHeader.replace('Bearer ', '');
    const { data: { user } } = await supabaseClient.auth.getUser(token);

    if (!user) {
      throw new Error('Unauthorized');
    }

    const formData = await req.formData();
    const personalityId = formData.get('personality_id') as string;
    const audioFile = formData.get('audio') as File;

    if (!personalityId) {
      throw new Error('Personality ID is required');
    }

    // Get personality details
    const { data: personality, error: personalityError } = await supabaseClient
      .from('concierge_personalities')
      .select('*')
      .eq('id', personalityId)
      .single();

    if (personalityError || !personality) {
      throw new Error('Personality not found');
    }

    let transcription = '';
    
    // If audio file is provided, transcribe it
    if (audioFile && audioFile.size > 0) {
      console.log('Processing audio file...');
      
      const audioBuffer = await audioFile.arrayBuffer();
      const audioData = new Uint8Array(audioBuffer);
      
      // Convert audio to text using OpenAI Whisper
      const whisperResponse = await fetch('https://api.openai.com/v1/audio/transcriptions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
        },
        body: (() => {
          const formData = new FormData();
          formData.append('file', new Blob([audioData], { type: 'audio/webm' }), 'audio.webm');
          formData.append('model', 'whisper-1');
          formData.append('language', 'en');
          return formData;
        })()
      });

      if (!whisperResponse.ok) {
        throw new Error(`Whisper API error: ${whisperResponse.statusText}`);
      }

      const whisperResult = await whisperResponse.json();
      transcription = whisperResult.text;
      console.log('Transcription:', transcription);
    }

    if (!transcription.trim()) {
      throw new Error('No audio content detected');
    }

    // Get conversation history
    const { data: conversationData } = await supabaseClient
      .from('concierge_conversations')
      .select('conversation_data')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false })
      .limit(1)
      .single();

    const conversationHistory = conversationData?.conversation_data || [];
    
    // Prepare the AI prompt based on personality
    const systemPrompt = `You are ${personality.name}, a ${personality.personality_type} AI dating concierge with a ${personality.communication_style} communication style.

Your traits: ${personality.traits.join(', ')}
Your description: ${personality.description}

You are having a voice conversation with a user seeking dating advice and support. Respond in a natural, conversational way that matches your personality. Keep responses concise but helpful, as this will be converted to speech. Focus on practical dating advice, emotional support, and relationship guidance.

Previous conversation context:
${conversationHistory.slice(-6).map((msg: any) => `${msg.role}: ${msg.content}`).join('\n')}`;

    // Get AI response
    const openaiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${Deno.env.get('OPENAI_API_KEY')}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: transcription }
        ],
        max_tokens: 300,
        temperature: 0.8,
      }),
    });

    if (!openaiResponse.ok) {
      throw new Error(`OpenAI API error: ${openaiResponse.statusText}`);
    }

    const openaiResult = await openaiResponse.json();
    const aiResponse = openaiResult.choices[0]?.message?.content || 'I apologize, but I could not generate a response at this time.';

    console.log('AI Response:', aiResponse);

    // Generate audio using ElevenLabs
    let audioUrl = null;
    try {
      const elevenLabsResponse = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/21m00Tcm4TlvDq8ikWAM`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${Deno.env.get('ELEVENLABS_API_KEY')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: aiResponse,
          model_id: 'eleven_monolingual_v1',
          voice_settings: {
            stability: 0.5,
            similarity_boost: 0.5,
          }
        }),
      });

      if (elevenLabsResponse.ok) {
        const audioBuffer = await elevenLabsResponse.arrayBuffer();
        const audioBase64 = btoa(String.fromCharCode(...new Uint8Array(audioBuffer)));
        audioUrl = `data:audio/mpeg;base64,${audioBase64}`;
        console.log('Audio generated successfully');
      } else {
        console.error('ElevenLabs API error:', elevenLabsResponse.statusText);
      }
    } catch (audioError) {
      console.error('Audio generation failed:', audioError);
    }

    // Update conversation history
    const updatedHistory = [
      ...conversationHistory,
      { role: 'user', content: transcription, timestamp: new Date().toISOString() },
      { role: 'assistant', content: aiResponse, timestamp: new Date().toISOString() }
    ].slice(-20); // Keep last 20 messages

    // Save conversation
    await supabaseClient
      .from('concierge_conversations')
      .upsert({
        user_id: user.id,
        conversation_data: updatedHistory,
        last_message_at: new Date().toISOString(),
      });

    // Log the activity
    await supabaseClient
      .from('concierge_activity_log')
      .insert({
        user_id: user.id,
        action: 'voice_conversation',
        details: {
          personality_id: personalityId,
          transcription_length: transcription.length,
          response_length: aiResponse.length,
          audio_generated: !!audioUrl
        }
      });

    return new Response(
      JSON.stringify({
        success: true,
        transcription,
        response: aiResponse,
        audioUrl,
        personality: personality.name
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );

  } catch (error) {
    console.error('Voice conversation error:', error);
    return new Response(
      JSON.stringify({
        success: false,
        error: error.message
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});