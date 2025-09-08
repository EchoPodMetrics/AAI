import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Initialize Supabase client with service role key for admin operations
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    )

    console.log('Starting voice sample generation for all personas...')

    // Get all active public personas that need voice samples
    const { data: personas, error: fetchError } = await supabase
      .from('concierge_personalities')
      .select('id, name, voice_id, voice_sample_url')
      .eq('is_active', true)
      .eq('is_public', true)
      .is('voice_sample_url', null) // Only generate for those without samples

    if (fetchError) {
      console.error('Error fetching personas:', fetchError)
      throw new Error(`Failed to fetch personas: ${fetchError.message}`)
    }

    console.log(`Found ${personas?.length || 0} personas needing voice samples`)

    const results = []

    // Generate voice sample for each persona
    for (const persona of personas || []) {
      try {
        console.log(`Generating voice sample for ${persona.name} (${persona.id})`)

        // Create sample text
        const sampleText = `Hi! I'm ${persona.name}. Here's a quick sample of my voice to help you get to know me better.`

        // Call ElevenLabs TTS API
        const elevenLabsResponse = await fetch('https://api.elevenlabs.io/v1/text-to-speech/' + persona.voice_id, {
          method: 'POST',
          headers: {
            'Accept': 'audio/mpeg',
            'Content-Type': 'application/json',
            'xi-api-key': Deno.env.get('ELEVENLABS_API_KEY') ?? '',
          },
          body: JSON.stringify({
            text: sampleText,
            model_id: 'eleven_multilingual_v2',
            voice_settings: {
              stability: 0.5,
              similarity_boost: 0.5,
              style: 0.0,
              use_speaker_boost: true
            }
          })
        })

        if (!elevenLabsResponse.ok) {
          const errorText = await elevenLabsResponse.text()
          console.error(`ElevenLabs API error for ${persona.name}:`, errorText)
          results.push({ persona: persona.name, status: 'failed', error: `ElevenLabs API error: ${errorText}` })
          continue
        }

        // Get the audio data
        const audioBuffer = await elevenLabsResponse.arrayBuffer()
        const audioData = new Uint8Array(audioBuffer)

        // Upload to Supabase Storage
        const fileName = `${persona.id}.mp3`
        const { error: uploadError } = await supabase.storage
          .from('persona-voice-samples')
          .upload(fileName, audioData, {
            contentType: 'audio/mpeg',
            upsert: true
          })

        if (uploadError) {
          console.error(`Storage upload error for ${persona.name}:`, uploadError)
          results.push({ persona: persona.name, status: 'failed', error: `Storage error: ${uploadError.message}` })
          continue
        }

        // Get public URL
        const { data: urlData } = supabase.storage
          .from('persona-voice-samples')
          .getPublicUrl(fileName)

        if (!urlData?.publicUrl) {
          console.error(`Failed to get public URL for ${persona.name}`)
          results.push({ persona: persona.name, status: 'failed', error: 'Failed to get public URL' })
          continue
        }

        // Update database with the voice sample URL
        const { error: updateError } = await supabase
          .from('concierge_personalities')
          .update({
            voice_sample_url: urlData.publicUrl,
            voice_sample_generated_at: new Date().toISOString()
          })
          .eq('id', persona.id)

        if (updateError) {
          console.error(`Database update error for ${persona.name}:`, updateError)
          results.push({ persona: persona.name, status: 'failed', error: `Database error: ${updateError.message}` })
          continue
        }

        console.log(`Successfully generated voice sample for ${persona.name}`)
        results.push({ 
          persona: persona.name, 
          status: 'success', 
          url: urlData.publicUrl 
        })

      } catch (error) {
        console.error(`Error processing ${persona.name}:`, error)
        results.push({ 
          persona: persona.name, 
          status: 'failed', 
          error: error.message 
        })
      }
    }

    const successCount = results.filter(r => r.status === 'success').length
    const failureCount = results.filter(r => r.status === 'failed').length

    console.log(`Voice sample generation complete: ${successCount} success, ${failureCount} failures`)

    return new Response(
      JSON.stringify({
        success: true,
        message: `Generated ${successCount} voice samples successfully`,
        results,
        summary: {
          total: results.length,
          successful: successCount,
          failed: failureCount
        }
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )

  } catch (error) {
    console.error('Voice sample generation error:', error)
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message,
        details: 'Check edge function logs for more information'
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }
})