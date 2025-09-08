import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { z } from "https://deno.land/x/zod@v3.22.4/mod.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const securityHeaders = {
  'Strict-Transport-Security': 'max-age=63072000; includeSubDomains; preload',
  'X-Content-Type-Options': 'nosniff',
  'Referrer-Policy': 'no-referrer',
};
function withSecurityHeaders(headers: HeadersInit = {}) {
  return { ...corsHeaders, ...securityHeaders, ...headers } as HeadersInit;
}

interface SecurityRequest {
  action: 'check_user_risk' | 'record_incident' | 'analyze_device' | 'audit_action';
  userId?: string;
  incidentType?: string;
  severity?: string;
  incidentData?: Record<string, any>;
  deviceFingerprint?: Record<string, any>;
  actionType?: string;
  resourceType?: string;
  resourceId?: string;
  actionDetails?: Record<string, any>;
}

const SecurityRequestSchema = z.object({
  action: z.enum(['check_user_risk','record_incident','analyze_device','audit_action']),
  userId: z.string().uuid().optional(),
  incidentType: z.string().optional(),
  severity: z.string().optional(),
  incidentData: z.record(z.any()).optional(),
  deviceFingerprint: z.record(z.any()).optional(),
  actionType: z.string().optional(),
  resourceType: z.string().optional(),
  resourceId: z.string().optional(),
  actionDetails: z.record(z.any()).optional(),
});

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
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: withSecurityHeaders() });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const body = await req.json();
    const parsed = SecurityRequestSchema.safeParse(body);
    if (!parsed.success) {
      return new Response(JSON.stringify({ error: 'invalid_request' }), {
        status: 400,
        headers: withSecurityHeaders({ 'Content-Type': 'application/json' })
      });
    }
    const { action, userId, incidentType, severity, incidentData, deviceFingerprint, actionType, resourceType, resourceId, actionDetails } = parsed.data;

    // Security monitoring action logged (details suppressed)

    // Get user info from JWT if not provided
    let currentUserId = userId;
    if (!currentUserId) {
      const authHeader = req.headers.get('Authorization');
      if (authHeader) {
        const jwt = authHeader.replace('Bearer ', '');
        const { data: { user } } = await supabase.auth.getUser(jwt);
        currentUserId = user?.id;
      }
    }

    // Get request metadata
    const ip = req.headers.get('x-forwarded-for') || '0.0.0.0';
    const userAgent = req.headers.get('user-agent') || '';

    // Rate limiting per action
    const rlScope = `security_monitoring:${action}`;
    const limits: Record<string, { limit: number; window: number }> = {
      check_user_risk: { limit: 10, window: 60 },
      record_incident: { limit: 10, window: 60 },
      analyze_device: { limit: 20, window: 60 },
      audit_action: { limit: 60, window: 60 },
    };
    const cfg = limits[action] ?? { limit: 30, window: 60 };
    const limited = await enforceRateLimit(supabase, currentUserId ?? '00000000-0000-0000-0000-000000000000', rlScope, cfg.limit, cfg.window);
    if (limited) {
      return new Response(JSON.stringify({ error: 'rate_limited' }), {
        status: 429,
        headers: withSecurityHeaders({ 'Content-Type': 'application/json' })
      });
    }

    switch (action) {
      case 'check_user_risk':
        if (!currentUserId) {
          return new Response(JSON.stringify({ error: 'User ID required' }), {
            status: 400,
            headers: withSecurityHeaders({ 'Content-Type': 'application/json' })
          });
        }

        // Calculate user risk score
        const { data: riskScore, error: riskError } = await supabase
          .rpc('calculate_user_risk_score', { target_user_id: currentUserId });

        if (riskError) throw riskError;

        // Get user security profile
        const { data: securityProfile } = await supabase
          .from('user_security_profiles')
          .select('*')
          .eq('user_id', currentUserId)
          .single();

        // Get recent incidents
        const { data: recentIncidents } = await supabase
          .from('security_incidents')
          .select('incident_type, severity, created_at')
          .eq('user_id', currentUserId)
          .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString())
          .order('created_at', { ascending: false })
          .limit(5);

        return new Response(JSON.stringify({
          success: true,
          data: {
            riskScore,
            securityProfile,
            recentIncidents,
            riskLevel: riskScore >= 70 ? 'high' : riskScore >= 40 ? 'medium' : 'low',
            recommendations: generateSecurityRecommendations(riskScore, securityProfile)
          }
        }), {
          headers: withSecurityHeaders({ 'Content-Type': 'application/json' })
        });

      case 'record_incident':
        if (!incidentType) {
          return new Response(JSON.stringify({ error: 'Incident type required' }), {
            status: 400,
            headers: withSecurityHeaders({ 'Content-Type': 'application/json' })
          });
        }

        // Record security incident
        const { data: incidentId, error: incidentError } = await supabase
          .rpc('record_security_event', {
            p_incident_type: incidentType,
            p_user_id: currentUserId,
            p_severity: severity || 'medium',
            p_incident_data: incidentData || {}
          });

        if (incidentError) throw incidentError;

        // Check if incident requires automated response
        const response = await handleAutomatedResponse(supabase, incidentType, currentUserId, severity);

        // Security incident recorded

        return new Response(JSON.stringify({
          success: true,
          incidentId,
          automatedResponse: response
        }), {
          headers: withSecurityHeaders({ 'Content-Type': 'application/json' })
        });

      case 'analyze_device':
        if (!deviceFingerprint || !currentUserId) {
          return new Response(JSON.stringify({ error: 'Device fingerprint and user ID required' }), {
            status: 400,
            headers: withSecurityHeaders({ 'Content-Type': 'application/json' })
          });
        }

        // Generate device fingerprint hash
        const fingerprintString = JSON.stringify(deviceFingerprint);
        const fingerprintHash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(fingerprintString));
        const hashHex = Array.from(new Uint8Array(fingerprintHash)).map(b => b.toString(16).padStart(2, '0')).join('');

        // Check if device is known
        const { data: existingDevice } = await supabase
          .from('device_fingerprints')
          .select('*')
          .eq('fingerprint_hash', hashHex)
          .single();

        if (existingDevice) {
          // Update last seen
          await supabase
            .from('device_fingerprints')
            .update({ last_seen: new Date().toISOString() })
            .eq('id', existingDevice.id);
        } else {
          // Create new device record
          const { error: deviceError } = await supabase
            .from('device_fingerprints')
            .insert({
              user_id: currentUserId,
              fingerprint_hash: hashHex,
              device_info: deviceFingerprint.device || {},
              browser_info: deviceFingerprint.browser || {},
              screen_resolution: deviceFingerprint.screen,
              timezone: deviceFingerprint.timezone,
              language: deviceFingerprint.language,
              ip_address: ip
            });

          if (deviceError) throw deviceError;

          // New device detected - record security event
          await supabase.rpc('record_security_event', {
            p_incident_type: 'new_device_detected',
            p_user_id: currentUserId,
            p_severity: 'low',
            p_incident_data: { deviceFingerprint: hashHex }
          });
        }

        return new Response(JSON.stringify({
          success: true,
          isNewDevice: !existingDevice,
          deviceHash: hashHex
        }), {
          headers: withSecurityHeaders({ 'Content-Type': 'application/json' })
        });

      case 'audit_action':
        if (!actionType || !currentUserId) {
          return new Response(JSON.stringify({ error: 'Action type and user ID required' }), {
            status: 400,
            headers: withSecurityHeaders({ 'Content-Type': 'application/json' })
          });
        }

        // Record security audit trail
        const { error: auditError } = await supabase
          .from('security_audit_trail')
          .insert({
            user_id: currentUserId,
            action_type: actionType,
            resource_type: resourceType,
            resource_id: resourceId,
            ip_address: ip,
            user_agent: userAgent,
            action_details: actionDetails || {}
          });

        if (auditError) throw auditError;

        return new Response(JSON.stringify({
          success: true,
          message: 'Action audited successfully'
        }), {
          headers: withSecurityHeaders({ 'Content-Type': 'application/json' })
        });

      default:
        return new Response(JSON.stringify({ error: 'Invalid action' }), {
          status: 400,
          headers: withSecurityHeaders({ 'Content-Type': 'application/json' })
        });
    }

  } catch (error) {
    // Security monitoring error (details suppressed)
    return new Response(JSON.stringify({ 
      error: 'Security monitoring failed',
      details: error.message 
    }), {
      status: 500,
      headers: withSecurityHeaders({ 'Content-Type': 'application/json' })
    });
  }
});

function generateSecurityRecommendations(riskScore: number, profile: any): string[] {
  const recommendations = [];

  if (riskScore >= 70) {
    recommendations.push('Immediate security review required');
    recommendations.push('Consider temporary account restrictions');
  }

  if (riskScore >= 40) {
    recommendations.push('Enable two-factor authentication');
    recommendations.push('Review recent account activity');
  }

  if (!profile?.verification_level || profile.verification_level === 'unverified') {
    recommendations.push('Complete account verification');
  }

  if (profile?.suspicious_activity_count > 3) {
    recommendations.push('Contact support for security consultation');
  }

  return recommendations;
}

async function handleAutomatedResponse(supabase: any, incidentType: string, userId: string | undefined, severity: string | undefined): Promise<string> {
  // Define automated responses based on incident type and severity
  if (severity === 'critical' || incidentType === 'account_takeover') {
    // Suspend account immediately
    if (userId) {
      await supabase
        .from('user_security_profiles')
        .update({ 
          account_flags: ['suspended'],
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId);
    }
    return 'account_suspended';
  }

  if (incidentType === 'multiple_failed_logins' && severity === 'high') {
    // Temporarily lock account
    if (userId) {
      await supabase
        .from('user_security_profiles')
        .update({ 
          account_flags: ['temp_locked'],
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId);
    }
    return 'account_locked_temporarily';
  }

  if (incidentType === 'suspicious_profile_content') {
    // Flag for manual review
    if (userId) {
      await supabase
        .from('user_security_profiles')
        .update({ 
          account_flags: ['needs_review'],
          updated_at: new Date().toISOString()
        })
        .eq('user_id', userId);
    }
    return 'flagged_for_review';
  }

  return 'no_action_required';
}