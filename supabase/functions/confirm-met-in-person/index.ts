import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_ANON_KEY')!
)

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Get the authorization header
    const authHeader = req.headers.get('Authorization')
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: 'Missing authorization header' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Set the auth token for this request
    supabase.auth.session = () => ({ access_token: authHeader.replace('Bearer ', '') } as any)
    
    // Get the authenticated user
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid or expired token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const { match_id } = await req.json()
    if (!match_id) {
      return new Response(
        JSON.stringify({ error: 'match_id is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Verify the user is part of this match
    const { data: match, error: matchError } = await supabase
      .from('user_matches')
      .select('*')
      .eq('id', match_id)
      .or(`user_a.eq.${user.id},user_b.eq.${user.id}`)
      .single()

    if (matchError || !match) {
      return new Response(
        JSON.stringify({ error: 'Match not found or access denied' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Determine which user is confirming
    const isUserA = match.user_a === user.id
    const updateField = isUserA ? 'a_confirm_met' : 'b_confirm_met'
    
    // Update the confirmation
    const updateData: any = { [updateField]: true }
    
    // Check if both users have now confirmed
    const otherConfirmed = isUserA ? match.b_confirm_met : match.a_confirm_met
    if (otherConfirmed) {
      updateData.status = 'met_in_person'
    }

    const { error: updateError } = await supabase
      .from('user_matches')
      .update(updateData)
      .eq('id', match_id)

    if (updateError) {
      console.error('Error updating match confirmation:', updateError)
      return new Response(
        JSON.stringify({ error: 'Failed to update confirmation' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Log this action
    await supabase.from('photo_access_log').insert({
      user_id: user.id,
      action: 'confirm_met',
      match_id: match_id,
      metadata: { user_role: isUserA ? 'user_a' : 'user_b' }
    })

    return new Response(
      JSON.stringify({ 
        ok: true, 
        message: otherConfirmed && updateData.status === 'met_in_person' 
          ? 'Both confirmed - photo reveal now available!' 
          : 'Confirmation saved'
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error in confirm-met-in-person:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})