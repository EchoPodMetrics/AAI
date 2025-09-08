import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface FraudCheckRequest {
  action: 'analyze_user' | 'check_profile' | 'validate_behavior' | 'scan_content';
  userId?: string;
  profileData?: Record<string, any>;
  behaviorData?: Record<string, any>;
  contentData?: Record<string, any>;
}

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { action, userId, profileData, behaviorData, contentData }: FraudCheckRequest = await req.json();

    console.log(`Fraud detection action: ${action}`);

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

    // Get fraud detection rules
    const { data: rules } = await supabase
      .from('fraud_detection_rules')
      .select('*')
      .eq('is_active', true);

    switch (action) {
      case 'analyze_user':
        if (!currentUserId) {
          return new Response(JSON.stringify({ error: 'User ID required' }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        }

        const analysis = await performUserAnalysis(supabase, currentUserId, rules);
        
        return new Response(JSON.stringify({
          success: true,
          analysis
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

      case 'check_profile':
        if (!profileData) {
          return new Response(JSON.stringify({ error: 'Profile data required' }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        }

        const profileCheck = await analyzeProfile(supabase, profileData, rules, currentUserId);
        
        return new Response(JSON.stringify({
          success: true,
          profileCheck
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

      case 'validate_behavior':
        if (!behaviorData || !currentUserId) {
          return new Response(JSON.stringify({ error: 'Behavior data and user ID required' }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        }

        const behaviorCheck = await analyzeBehavior(supabase, currentUserId, behaviorData, rules);
        
        return new Response(JSON.stringify({
          success: true,
          behaviorCheck
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

      case 'scan_content':
        if (!contentData) {
          return new Response(JSON.stringify({ error: 'Content data required' }), {
            status: 400,
            headers: { ...corsHeaders, 'Content-Type': 'application/json' }
          });
        }

        const contentCheck = await analyzeContent(contentData, rules);
        
        return new Response(JSON.stringify({
          success: true,
          contentCheck
        }), {
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });

      default:
        return new Response(JSON.stringify({ error: 'Invalid action' }), {
          status: 400,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' }
        });
    }

  } catch (error) {
    console.error('Fraud detection error:', error);
    return new Response(JSON.stringify({ 
      error: 'Fraud detection failed',
      details: error.message 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});

async function performUserAnalysis(supabase: any, userId: string, rules: any[]): Promise<any> {
  const analysis = {
    riskScore: 0,
    flags: [],
    violations: [],
    recommendations: []
  };

  // Get user profile and recent activity
  const { data: profile } = await supabase
    .from('profiles')
    .select('*')
    .eq('user_id', userId)
    .single();

  const { data: securityProfile } = await supabase
    .from('user_security_profiles')
    .select('*')
    .eq('user_id', userId)
    .single();

  const { data: recentActivity } = await supabase
    .from('security_audit_trail')
    .select('*')
    .eq('user_id', userId)
    .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
    .order('created_at', { ascending: false });

  // Check multiple account creation rule
  const multiAccountRule = rules.find(r => r.rule_name === 'Multiple Account Creation');
  if (multiAccountRule) {
    const { data: sameIPAccounts } = await supabase
      .from('security_audit_trail')
      .select('user_id')
      .eq('action_type', 'signup')
      .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString());

    if (sameIPAccounts && sameIPAccounts.length > 3) {
      analysis.riskScore += multiAccountRule.risk_weight;
      analysis.flags.push('multiple_accounts_same_ip');
      analysis.violations.push({
        rule: multiAccountRule.rule_name,
        severity: 'high',
        details: `${sameIPAccounts.length} accounts created from same IP`
      });
    }
  }

  // Check rapid profile changes
  const rapidChangesRule = rules.find(r => r.rule_name === 'Rapid Profile Changes');
  if (rapidChangesRule && recentActivity) {
    const profileUpdates = recentActivity.filter(a => a.action_type === 'profile_update');
    if (profileUpdates.length > 5) {
      analysis.riskScore += rapidChangesRule.risk_weight;
      analysis.flags.push('rapid_profile_changes');
      analysis.violations.push({
        rule: rapidChangesRule.rule_name,
        severity: 'medium',
        details: `${profileUpdates.length} profile updates in 24 hours`
      });
    }
  }

  // Check bot-like behavior
  const botRule = rules.find(r => r.rule_name === 'Bot-like Behavior');
  if (botRule && recentActivity) {
    const messagesSent = recentActivity.filter(a => a.action_type === 'message_sent');
    const timeSpan = recentActivity.length > 0 ? 
      (new Date(recentActivity[0].created_at).getTime() - new Date(recentActivity[recentActivity.length - 1].created_at).getTime()) / 60000 : 0;
    
    if (messagesSent.length > 0 && timeSpan > 0) {
      const messagesPerMinute = messagesSent.length / timeSpan;
      if (messagesPerMinute > 10) {
        analysis.riskScore += botRule.risk_weight;
        analysis.flags.push('bot_like_behavior');
        analysis.violations.push({
          rule: botRule.rule_name,
          severity: 'high',
          details: `${messagesPerMinute.toFixed(1)} messages per minute`
        });
      }
    }
  }

  // Generate recommendations
  if (analysis.riskScore > 50) {
    analysis.recommendations.push('Require additional verification');
    analysis.recommendations.push('Limit account activities temporarily');
  }

  if (analysis.flags.includes('multiple_accounts_same_ip')) {
    analysis.recommendations.push('Verify unique identity');
  }

  if (analysis.flags.includes('bot_like_behavior')) {
    analysis.recommendations.push('Implement CAPTCHA challenges');
  }

  return analysis;
}

async function analyzeProfile(supabase: any, profileData: any, rules: any[], userId?: string): Promise<any> {
  const analysis = {
    riskScore: 0,
    issues: [],
    suggestions: []
  };

  // Check content spam detection rule
  const spamRule = rules.find(r => r.rule_name === 'Content Spam Detection');
  if (spamRule) {
    const keywords = spamRule.detection_logic.keywords || [];
    const content = `${profileData.bio || ''} ${profileData.display_name || ''}`.toLowerCase();
    
    const foundKeywords = keywords.filter((keyword: string) => content.includes(keyword.toLowerCase()));
    if (foundKeywords.length > 0) {
      analysis.riskScore += spamRule.risk_weight;
      analysis.issues.push({
        type: 'spam_content',
        severity: 'high',
        details: `Spam keywords detected: ${foundKeywords.join(', ')}`
      });
    }
  }

  // Check for incomplete profiles (higher fraud risk)
  if (!profileData.bio || profileData.bio.length < 50) {
    analysis.riskScore += 10;
    analysis.issues.push({
      type: 'incomplete_profile',
      severity: 'low',
      details: 'Profile bio is too short or missing'
    });
  }

  if (!profileData.photos || profileData.photos.length === 0) {
    analysis.riskScore += 15;
    analysis.issues.push({
      type: 'no_photos',
      severity: 'medium',
      details: 'No profile photos uploaded'
    });
  }

  // Generate suggestions
  if (analysis.riskScore > 30) {
    analysis.suggestions.push('Complete profile verification');
    analysis.suggestions.push('Upload clear profile photos');
  }

  return analysis;
}

async function analyzeBehavior(supabase: any, userId: string, behaviorData: any, rules: any[]): Promise<any> {
  const analysis = {
    riskScore: 0,
    patterns: [],
    anomalies: []
  };

  // Get user's historical behavior
  const { data: historicalData } = await supabase
    .from('security_audit_trail')
    .select('*')
    .eq('user_id', userId)
    .gte('created_at', new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString());

  // Analyze login patterns
  if (behaviorData.loginLocation && historicalData) {
    const loginEvents = historicalData.filter(h => h.action_type === 'login');
    const locations = loginEvents.map(e => e.geolocation?.city).filter(Boolean);
    const uniqueLocations = [...new Set(locations)];
    
    if (uniqueLocations.length > 5) {
      analysis.riskScore += 15;
      analysis.anomalies.push({
        type: 'unusual_locations',
        severity: 'medium',
        details: `Logins from ${uniqueLocations.length} different locations`
      });
    }
  }

  // Analyze activity timing
  if (behaviorData.activityTime && historicalData) {
    const activityTimes = historicalData.map(h => new Date(h.created_at).getHours());
    const nightActivity = activityTimes.filter(hour => hour < 6 || hour > 22).length;
    const totalActivity = activityTimes.length;
    
    if (totalActivity > 0 && (nightActivity / totalActivity) > 0.7) {
      analysis.riskScore += 10;
      analysis.patterns.push({
        type: 'unusual_activity_hours',
        severity: 'low',
        details: 'Most activity occurs during unusual hours'
      });
    }
  }

  return analysis;
}

async function analyzeContent(contentData: any, rules: any[]): Promise<any> {
  const analysis = {
    riskScore: 0,
    violations: [],
    moderationRequired: false
  };

  const spamRule = rules.find(r => r.rule_name === 'Content Spam Detection');
  if (spamRule) {
    const keywords = spamRule.detection_logic.keywords || [];
    const content = (contentData.text || '').toLowerCase();
    
    // Check for spam keywords
    const foundKeywords = keywords.filter((keyword: string) => content.includes(keyword.toLowerCase()));
    if (foundKeywords.length > 0) {
      analysis.riskScore += spamRule.risk_weight;
      analysis.violations.push({
        type: 'spam_keywords',
        severity: 'high',
        keywords: foundKeywords
      });
      analysis.moderationRequired = true;
    }

    // Check for repeated phrases
    if (spamRule.detection_logic.repeated_phrases) {
      const words = content.split(' ');
      const phrases = [];
      for (let i = 0; i < words.length - 2; i++) {
        phrases.push(words.slice(i, i + 3).join(' '));
      }
      
      const phraseCounts = phrases.reduce((acc: any, phrase) => {
        acc[phrase] = (acc[phrase] || 0) + 1;
        return acc;
      }, {});
      
      const repeatedPhrases = Object.entries(phraseCounts).filter(([, count]) => (count as number) > 2);
      if (repeatedPhrases.length > 0) {
        analysis.riskScore += 10;
        analysis.violations.push({
          type: 'repeated_content',
          severity: 'medium',
          details: `${repeatedPhrases.length} phrases repeated multiple times`
        });
      }
    }
  }

  // Check for inappropriate content patterns
  const inappropriatePatterns = [
    /\b(contact|call|text)\s+me\s+at\b/i,
    /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/, // Phone numbers
    /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/, // Email addresses
    /\b(whatsapp|telegram|snapchat|instagram)\b/i
  ];

  for (const pattern of inappropriatePatterns) {
    if (pattern.test(contentData.text || '')) {
      analysis.riskScore += 20;
      analysis.violations.push({
        type: 'contact_sharing',
        severity: 'high',
        details: 'Content contains contact information or external platform references'
      });
      analysis.moderationRequired = true;
      break;
    }
  }

  return analysis;
}