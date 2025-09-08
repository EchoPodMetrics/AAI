import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { corsHeaders } from '../_shared/cors.ts'

const supabase = createClient(
  Deno.env.get('SUPABASE_URL')!,
  Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
)

// Rate limiting - simple in-memory store (consider Redis for production)
const rateLimitStore = new Map<string, { count: number; resetAt: number }>()

function isRateLimited(userId: string): boolean {
  const key = `photo_reveal:${userId}`
  const now = Date.now()
  const limit = 10 // 10 requests per hour
  const windowMs = 60 * 60 * 1000

  const record = rateLimitStore.get(key)
  if (!record || now > record.resetAt) {
    rateLimitStore.set(key, { count: 1, resetAt: now + windowMs })
    return false
  }

  if (record.count >= limit) {
    return true
  }

  record.count++
  return false
}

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

    // Extract token and get user
    const token = authHeader.replace('Bearer ', '')
    const { data: { user }, error: userError } = await supabase.auth.getUser(token)
    if (userError || !user) {
      return new Response(
        JSON.stringify({ error: 'Invalid or expired token' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Rate limiting
    if (isRateLimited(user.id)) {
      return new Response(
        JSON.stringify({ error: 'Rate limit exceeded. Try again later.' }),
        { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const { target_user_id } = await req.json()
    if (!target_user_id) {
      return new Response(
        JSON.stringify({ error: 'target_user_id is required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Verify there's a valid match allowing photo reveal
    const { data: matches, error: matchError } = await supabase
      .from('user_matches')
      .select('*')
      .or(`and(user_a.eq.${user.id},user_b.eq.${target_user_id}),and(user_a.eq.${target_user_id},user_b.eq.${user.id})`)
      .in('status', ['met_in_person', 'revealed'])

    if (matchError || !matches || matches.length === 0) {
      return new Response(
        JSON.stringify({ error: 'No valid match found or photos not yet available for reveal' }),
        { status: 403, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    const match = matches[0]

    // Get target user's profile to find their photo
    const { data: profile, error: profileError } = await supabase
      .from('profiles')
      .select('photos, avatar_url')
      .eq('user_id', target_user_id)
      .single()

    if (profileError || !profile) {
      return new Response(
        JSON.stringify({ error: 'Target user profile not found' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Find the first photo URL from their photos array or avatar_url
    let photoPath: string | null = null
    
    if (profile.photos && Array.isArray(profile.photos) && profile.photos.length > 0) {
      // Extract path from full URL if needed
      const photoUrl = profile.photos[0]
      if (typeof photoUrl === 'string') {
        // Extract path from URL like: https://khxzzheoitshgtluhkjt.supabase.co/storage/v1/object/public/profile-photos/uuid.jpg
        const urlParts = photoUrl.split('/profile-photos/')
        if (urlParts.length > 1) {
          photoPath = urlParts[1]
        }
      }
    } else if (profile.avatar_url) {
      // Similar extraction for avatar_url
      const urlParts = profile.avatar_url.split('/profile-photos/')
      if (urlParts.length > 1) {
        photoPath = urlParts[1]
      }
    }

    if (!photoPath) {
      return new Response(
        JSON.stringify({ error: 'No photo available for this user' }),
        { status: 404, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Generate signed URL (10 minutes expiry)
    const { data: signedUrlData, error: signedError } = await supabase.storage
      .from('profile-photos')
      .createSignedUrl(photoPath, 600) // 10 minutes

    if (signedError || !signedUrlData) {
      console.error('Error generating signed URL:', signedError)
      return new Response(
        JSON.stringify({ error: 'Failed to generate photo access URL' }),
        { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Log this access for audit
    await supabase.from('photo_access_log').insert({
      user_id: user.id,
      target_user_id: target_user_id,
      match_id: match.id,
      action: 'photo_reveal',
      metadata: { 
        photo_path: photoPath,
        expires_at: new Date(Date.now() + 10 * 60 * 1000).toISOString()
      }
    })

    return new Response(
      JSON.stringify({ 
        url: signedUrlData.signedUrl,
        expires_in_seconds: 600
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )

  } catch (error) {
    console.error('Error in get-profile-photo-signed-url:', error)
    return new Response(
      JSON.stringify({ error: 'Internal server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})