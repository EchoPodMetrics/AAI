import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface SecurityCheck {
  id: string;
  name: string;
  status: 'pass' | 'fail' | 'warning';
  message: string;
  priority: 'high' | 'medium' | 'low';
  category: string;
}

// Security headers for all responses
const securityHeaders = {
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
};

function withSecurityHeaders(headers: HeadersInit = {}) {
  return { ...corsHeaders, ...securityHeaders, ...headers } as HeadersInit;
}

// Simple server-side rate limiter backed by rate_limit_events
async function enforceRateLimit(
  supabase: any,
  userId: string,
  scope: string,
  limit: number,
  windowSeconds: number,
): Promise<boolean> {
  const since = new Date(Date.now() - windowSeconds * 1000).toISOString();
  const { data: events } = await supabase
    .from('rate_limit_events')
    .select('id')
    .gte('created_at', since)
    .eq('user_id', userId)
    .eq('scope', scope);
  if (events && events.length >= limit) return true;
  await supabase.from('rate_limit_events').insert({ user_id: userId, scope });
  return false;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: withSecurityHeaders() });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    // Identify caller (optional) and apply rate limiting
    const authHeader = req.headers.get('Authorization');
    let currentUserId = '00000000-0000-0000-0000-000000000000';
    if (authHeader?.startsWith('Bearer ')) {
      const jwt = authHeader.replace('Bearer ', '');
      const { data: { user } } = await supabase.auth.getUser(jwt);
      if (user?.id) currentUserId = user.id;
    }
    const limited = await enforceRateLimit(supabase, currentUserId, 'security_audit_runner', 5, 60);
    if (limited) {
      return new Response(JSON.stringify({ error: 'rate_limited' }), {
        status: 429,
        headers: withSecurityHeaders({ 'Content-Type': 'application/json' })
      });
    }

    // Starting comprehensive security audit
    
    const checks: SecurityCheck[] = [];

    // 1. Check RLS policies for data leaks
    const { data: tables } = await supabase.rpc('get_tables_without_rls');
    if (tables && tables.length > 0) {
      checks.push({
        id: 'rls-missing',
        name: 'Tables Missing RLS',
        status: 'fail',
        message: `${tables.length} tables found without Row Level Security enabled`,
        priority: 'high',
        category: 'Data Protection'
      });
    } else {
      checks.push({
        id: 'rls-enabled',
        name: 'RLS Coverage',
        status: 'pass',
        message: 'All tables have Row Level Security enabled',
        priority: 'high',
        category: 'Data Protection'
      });
    }

    // 2. Check for exposed sensitive data
    const { data: profiles } = await supabase
      .from('profiles')
      .select('user_id, email')
      .limit(1);
    
    if (profiles && profiles.length > 0 && profiles[0].email) {
      checks.push({
        id: 'email-exposure',
        name: 'Email Exposure Risk',
        status: 'warning',
        message: 'Email fields may be exposed in profiles table',
        priority: 'medium',
        category: 'Data Protection'
      });
    }

    // 3. Check API rate limiting
    const { data: rateLimits } = await supabase
      .from('api_rate_limits')
      .select('*')
      .eq('is_active', true);
    
    if (!rateLimits || rateLimits.length === 0) {
      checks.push({
        id: 'rate-limiting',
        name: 'API Rate Limiting',
        status: 'fail',
        message: 'No active rate limiting rules configured',
        priority: 'high',
        category: 'API Security'
      });
    } else {
      checks.push({
        id: 'rate-limiting-active',
        name: 'API Rate Limiting',
        status: 'pass',
        message: `${rateLimits.length} rate limiting rules active`,
        priority: 'high',
        category: 'API Security'
      });
    }

    // 4. Check for proper user isolation
    const { data: userInteractions } = await supabase
      .from('user_interactions')
      .select('user_id, target_user_id')
      .limit(100);
    
    const selfInteractions = userInteractions?.filter(i => i.user_id === i.target_user_id) || [];
    if (selfInteractions.length > 0) {
      checks.push({
        id: 'self-interactions',
        name: 'Self-Interaction Prevention',
        status: 'warning',
        message: `${selfInteractions.length} self-interactions found`,
        priority: 'medium',
        category: 'Data Integrity'
      });
    }

    // 5. Check content moderation coverage
    const { data: moderationRules } = await supabase
      .from('content_moderation_rules')
      .select('*')
      .eq('is_active', true);
    
    if (!moderationRules || moderationRules.length < 5) {
      checks.push({
        id: 'moderation-coverage',
        name: 'Content Moderation Coverage',
        status: 'warning',
        message: 'Insufficient content moderation rules configured',
        priority: 'medium',
        category: 'Content Safety'
      });
    } else {
      checks.push({
        id: 'moderation-active',
        name: 'Content Moderation',
        status: 'pass',
        message: `${moderationRules.length} moderation rules active`,
        priority: 'medium',
        category: 'Content Safety'
      });
    }

    // 6. Check for proper authentication flows
    const { data: securityIncidents } = await supabase
      .from('security_incidents')
      .select('*')
      .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());
    
    if (securityIncidents && securityIncidents.length > 10) {
      checks.push({
        id: 'security-incidents',
        name: 'Recent Security Incidents',
        status: 'fail',
        message: `${securityIncidents.length} security incidents in last 24h`,
        priority: 'high',
        category: 'Threat Detection'
      });
    } else {
      checks.push({
        id: 'security-stable',
        name: 'Security Incident Rate',
        status: 'pass',
        message: 'Low security incident rate',
        priority: 'high',
        category: 'Threat Detection'
      });
    }

    // 7. Check for proper data encryption
    const { data: socialTokens } = await supabase
      .from('user_social_tokens')
      .select('*')
      .limit(1);
    
    if (socialTokens && socialTokens.length > 0) {
      // Check if tokens appear to be encrypted (basic heuristic)
      const token = socialTokens[0].access_token;
      if (token && (token.startsWith('ya29.') || token.startsWith('AAAA') || token.length < 50)) {
        checks.push({
          id: 'token-encryption',
          name: 'Token Encryption',
          status: 'fail',
          message: 'Social tokens may not be properly encrypted',
          priority: 'high',
          category: 'Data Encryption'
        });
      } else {
        checks.push({
          id: 'token-encryption-ok',
          name: 'Token Encryption',
          status: 'pass',
          message: 'Social tokens appear properly encrypted',
          priority: 'high',
          category: 'Data Encryption'
        });
      }
    }

    // 8. Check environment separation
    const currentUrl = supabaseUrl;
    if (currentUrl.includes('localhost') || currentUrl.includes('staging')) {
      checks.push({
        id: 'environment-separation',
        name: 'Environment Separation',
        status: 'warning',
        message: 'Using non-production Supabase instance',
        priority: 'medium',
        category: 'Infrastructure'
      });
    } else {
      checks.push({
        id: 'environment-production',
        name: 'Environment Separation',
        status: 'pass',
        message: 'Using production Supabase instance',
        priority: 'medium',
        category: 'Infrastructure'
      });
    }

    // Security audit completed

    return new Response(JSON.stringify({ 
      checks,
      summary: {
        total: checks.length,
        passed: checks.filter(c => c.status === 'pass').length,
        warnings: checks.filter(c => c.status === 'warning').length,
        failed: checks.filter(c => c.status === 'fail').length
      }
    }), {
      headers: withSecurityHeaders({ "Content-Type": "application/json" }),
      status: 200,
    });

  } catch (error) {
    // Security audit error (details suppressed)
    return new Response(JSON.stringify({ 
      error: error.message,
      checks: []
    }), {
      headers: withSecurityHeaders({ "Content-Type": "application/json" }),
      status: 500,
    });
  }
});