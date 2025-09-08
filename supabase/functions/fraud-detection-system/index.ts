import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";
import "https://deno.land/x/xhr@0.1.0/mod.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const openAIApiKey = Deno.env.get('OPENAI_API_KEY');

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    const { 
      user_id, 
      event_type, 
      event_data, 
      device_fingerprint,
      ip_address,
      user_agent,
      geolocation 
    } = await req.json();

    console.log(`Analyzing fraud risk for user ${user_id}, event: ${event_type}`);

    // 1. Device Fingerprinting Analysis
    const deviceRisk = await analyzeDeviceFingerprint(supabaseClient, user_id, device_fingerprint);
    
    // 2. Behavioral Analysis
    const behaviorRisk = await analyzeBehavioralPatterns(supabaseClient, user_id, event_type, event_data);
    
    // 3. IP and Geolocation Analysis
    const locationRisk = await analyzeLocationRisk(supabaseClient, user_id, ip_address, geolocation);
    
    // 4. AI-Powered Anomaly Detection
    const aiRisk = await analyzeWithAI(user_id, event_type, event_data, deviceRisk, behaviorRisk, locationRisk);
    
    // 5. Calculate Overall Risk Score
    const overallRisk = calculateOverallRisk(deviceRisk, behaviorRisk, locationRisk, aiRisk);
    
    // 6. Store Fraud Analysis
    await storeFraudAnalysis(supabaseClient, {
      user_id,
      event_type,
      device_risk: deviceRisk.score,
      behavior_risk: behaviorRisk.score,
      location_risk: locationRisk.score,
      ai_risk: aiRisk.score,
      overall_risk: overallRisk.score,
      risk_factors: overallRisk.factors,
      recommended_action: overallRisk.action,
      analysis_data: {
        device_fingerprint,
        ip_address,
        user_agent,
        geolocation,
        device_analysis: deviceRisk,
        behavior_analysis: behaviorRisk,
        location_analysis: locationRisk,
        ai_analysis: aiRisk
      }
    });

    console.log(`Fraud analysis complete. Risk score: ${overallRisk.score}, Action: ${overallRisk.action}`);

    return new Response(
      JSON.stringify({ 
        risk_score: overallRisk.score,
        risk_level: overallRisk.level,
        recommended_action: overallRisk.action,
        risk_factors: overallRisk.factors,
        requires_verification: overallRisk.score > 70,
        requires_biometric: overallRisk.score > 85
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error) {
    console.error("Error in fraud detection:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      { 
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" }
      }
    );
  }
});

async function analyzeDeviceFingerprint(supabase: any, userId: string, fingerprint: any) {
  let riskScore = 0;
  const riskFactors = [];

  try {
    // Check if this device has been seen before
    const { data: knownDevice } = await supabase
      .from('user_devices')
      .select('*')
      .eq('user_id', userId)
      .eq('device_fingerprint', JSON.stringify(fingerprint))
      .single();

    if (!knownDevice) {
      riskScore += 30; // New device adds risk
      riskFactors.push('new_device');
      
      // Store the new device
      await supabase
        .from('user_devices')
        .insert({
          user_id: userId,
          device_fingerprint: JSON.stringify(fingerprint),
          first_seen: new Date().toISOString(),
          last_seen: new Date().toISOString()
        });
    } else {
      // Update last seen
      await supabase
        .from('user_devices')
        .update({ last_seen: new Date().toISOString() })
        .eq('id', knownDevice.id);
    }

    // Analyze device characteristics for suspicious patterns
    if (fingerprint.screen_resolution && (fingerprint.screen_width < 800 || fingerprint.screen_height < 600)) {
      riskScore += 15;
      riskFactors.push('unusual_screen_resolution');
    }

    if (fingerprint.timezone_offset && Math.abs(fingerprint.timezone_offset) > 720) {
      riskScore += 10;
      riskFactors.push('unusual_timezone');
    }

    if (fingerprint.canvas_fingerprint && fingerprint.canvas_fingerprint.length < 10) {
      riskScore += 20;
      riskFactors.push('canvas_fingerprint_anomaly');
    }

  } catch (error) {
    console.error('Device fingerprint analysis error:', error);
    riskScore += 25;
    riskFactors.push('device_analysis_error');
  }

  return {
    score: Math.min(riskScore, 100),
    factors: riskFactors,
    is_known_device: !!knownDevice
  };
}

async function analyzeBehavioralPatterns(supabase: any, userId: string, eventType: string, eventData: any) {
  let riskScore = 0;
  const riskFactors = [];

  try {
    // Get recent user activity
    const { data: recentActivity } = await supabase
      .from('fraud_detection_logs')
      .select('*')
      .eq('user_id', userId)
      .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
      .order('created_at', { ascending: false })
      .limit(50);

    const activityCount = recentActivity?.length || 0;

    // Analyze activity frequency
    if (activityCount > 100) {
      riskScore += 40;
      riskFactors.push('excessive_activity');
    } else if (activityCount > 50) {
      riskScore += 20;
      riskFactors.push('high_activity');
    }

    // Analyze specific event patterns
    if (eventType === 'login') {
      const loginAttempts = recentActivity?.filter(a => a.event_type === 'login').length || 0;
      if (loginAttempts > 10) {
        riskScore += 50;
        riskFactors.push('multiple_login_attempts');
      }
    }

    if (eventType === 'message_send') {
      const messageCount = recentActivity?.filter(a => a.event_type === 'message_send').length || 0;
      if (messageCount > 30) {
        riskScore += 35;
        riskFactors.push('spam_messaging_pattern');
      }
    }

    if (eventType === 'profile_update') {
      const updateCount = recentActivity?.filter(a => a.event_type === 'profile_update').length || 0;
      if (updateCount > 5) {
        riskScore += 30;
        riskFactors.push('excessive_profile_updates');
      }
    }

    // Time-based analysis
    const now = new Date();
    const hour = now.getHours();
    
    // Activity at unusual hours (2-6 AM) increases risk slightly
    if (hour >= 2 && hour <= 6) {
      riskScore += 10;
      riskFactors.push('unusual_time_activity');
    }

  } catch (error) {
    console.error('Behavioral analysis error:', error);
    riskScore += 20;
    riskFactors.push('behavior_analysis_error');
  }

  return {
    score: Math.min(riskScore, 100),
    factors: riskFactors
  };
}

async function analyzeLocationRisk(supabase: any, userId: string, ipAddress: string, geolocation: any) {
  let riskScore = 0;
  const riskFactors = [];

  try {
    // Check if this IP has been seen before for this user
    const { data: knownLocation } = await supabase
      .from('user_locations')
      .select('*')
      .eq('user_id', userId)
      .eq('ip_address', ipAddress)
      .single();

    if (!knownLocation) {
      // New location - check distance from known locations
      const { data: userLocations } = await supabase
        .from('user_locations')
        .select('*')
        .eq('user_id', userId)
        .order('last_seen', { ascending: false })
        .limit(5);

      if (userLocations && userLocations.length > 0 && geolocation) {
        const distances = userLocations.map(loc => {
          if (loc.latitude && loc.longitude && geolocation.latitude && geolocation.longitude) {
            return calculateDistance(
              loc.latitude, loc.longitude,
              geolocation.latitude, geolocation.longitude
            );
          }
          return 0;
        });

        const minDistance = Math.min(...distances);
        
        // If user is more than 500km from any known location
        if (minDistance > 500) {
          riskScore += 40;
          riskFactors.push('distant_location');
        } else if (minDistance > 100) {
          riskScore += 20;
          riskFactors.push('new_location');
        }
      } else if (geolocation) {
        riskScore += 15;
        riskFactors.push('first_location_record');
      }

      // Store new location
      if (geolocation) {
        await supabase
          .from('user_locations')
          .insert({
            user_id: userId,
            ip_address: ipAddress,
            latitude: geolocation.latitude,
            longitude: geolocation.longitude,
            country: geolocation.country,
            city: geolocation.city,
            first_seen: new Date().toISOString(),
            last_seen: new Date().toISOString()
          });
      }
    } else {
      // Update last seen for known location
      await supabase
        .from('user_locations')
        .update({ last_seen: new Date().toISOString() })
        .eq('id', knownLocation.id);
    }

    // Check for VPN/Proxy indicators
    if (geolocation && geolocation.is_proxy) {
      riskScore += 30;
      riskFactors.push('proxy_detected');
    }

    if (geolocation && geolocation.is_tor) {
      riskScore += 50;
      riskFactors.push('tor_network_detected');
    }

  } catch (error) {
    console.error('Location analysis error:', error);
    riskScore += 15;
    riskFactors.push('location_analysis_error');
  }

  return {
    score: Math.min(riskScore, 100),
    factors: riskFactors
  };
}

async function analyzeWithAI(userId: string, eventType: string, eventData: any, deviceRisk: any, behaviorRisk: any, locationRisk: any) {
  if (!openAIApiKey) {
    return { score: 0, factors: ['ai_analysis_unavailable'], confidence: 0 };
  }

  try {
    const prompt = `
    Analyze this user activity for fraud risk:
    
    User ID: ${userId}
    Event Type: ${eventType}
    Event Data: ${JSON.stringify(eventData)}
    
    Risk Analysis:
    - Device Risk: ${deviceRisk.score}/100 (factors: ${deviceRisk.factors.join(', ')})
    - Behavior Risk: ${behaviorRisk.score}/100 (factors: ${behaviorRisk.factors.join(', ')})
    - Location Risk: ${locationRisk.score}/100 (factors: ${locationRisk.factors.join(', ')})
    
    Based on this data, provide a fraud risk assessment with:
    1. AI Risk Score (0-100)
    2. Key risk indicators
    3. Confidence level (0-100)
    4. Reasoning
    
    Respond in JSON format:
    {
      "risk_score": number,
      "risk_factors": [string],
      "confidence": number,
      "reasoning": "string"
    }
    `;

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openAIApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4.1-2025-04-14',
        messages: [
          { 
            role: 'system', 
            content: 'You are an AI fraud detection expert. Analyze user behavior patterns and provide accurate fraud risk assessments.' 
          },
          { role: 'user', content: prompt }
        ],
        max_tokens: 500,
        temperature: 0.1,
      }),
    });

    const data = await response.json();
    const aiAnalysis = JSON.parse(data.choices[0].message.content);

    return {
      score: aiAnalysis.risk_score || 0,
      factors: aiAnalysis.risk_factors || [],
      confidence: aiAnalysis.confidence || 0,
      reasoning: aiAnalysis.reasoning || 'No reasoning provided'
    };

  } catch (error) {
    console.error('AI analysis error:', error);
    return { 
      score: 0, 
      factors: ['ai_analysis_failed'], 
      confidence: 0,
      reasoning: 'AI analysis failed'
    };
  }
}

function calculateOverallRisk(deviceRisk: any, behaviorRisk: any, locationRisk: any, aiRisk: any) {
  // Weighted risk calculation
  const weights = {
    device: 0.2,
    behavior: 0.3,
    location: 0.25,
    ai: 0.25
  };

  const overallScore = Math.round(
    (deviceRisk.score * weights.device) +
    (behaviorRisk.score * weights.behavior) +
    (locationRisk.score * weights.location) +
    (aiRisk.score * weights.ai)
  );

  const allFactors = [
    ...deviceRisk.factors,
    ...behaviorRisk.factors,
    ...locationRisk.factors,
    ...aiRisk.factors
  ];

  let level = 'low';
  let action = 'allow';

  if (overallScore >= 85) {
    level = 'critical';
    action = 'require_biometric_verification';
  } else if (overallScore >= 70) {
    level = 'high';
    action = 'require_additional_verification';
  } else if (overallScore >= 40) {
    level = 'medium';
    action = 'monitor_closely';
  } else if (overallScore >= 20) {
    level = 'low';
    action = 'log_and_allow';
  }

  return {
    score: overallScore,
    level,
    action,
    factors: allFactors
  };
}

async function storeFraudAnalysis(supabase: any, analysis: any) {
  try {
    await supabase
      .from('fraud_detection_logs')
      .insert(analysis);
  } catch (error) {
    console.error('Error storing fraud analysis:', error);
  }
}

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // Radius of the Earth in kilometers
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}