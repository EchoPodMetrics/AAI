import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Get error aggregations from last 24 hours
    const { data: errorLogs, error } = await supabase
      .from('error_logs')
      .select('*')
      .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Aggregate similar errors
    const errorMap = new Map();
    
    errorLogs?.forEach(log => {
      const key = `${log.error_type}-${log.error_message}-${log.component_name}`;
      if (errorMap.has(key)) {
        const existing = errorMap.get(key);
        existing.count++;
        existing.last_seen = log.created_at;
      } else {
        errorMap.set(key, {
          id: log.id,
          error_type: log.error_type,
          error_message: log.error_message,
          severity: log.severity,
          component_name: log.component_name,
          page_path: log.page_path,
          count: 1,
          first_seen: log.created_at,
          last_seen: log.created_at
        });
      }
    });

    const errors = Array.from(errorMap.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 20); // Top 20 most frequent errors

    // Get system health metrics
    const totalErrors = errors.reduce((sum, e) => sum + e.count, 0);
    const criticalErrors = errors.filter(e => e.severity === 'critical').length;
    const errorRate = totalErrors / 24; // errors per hour

    return new Response(JSON.stringify({
      errors,
      metrics: {
        total_errors_24h: totalErrors,
        critical_errors: criticalErrors,
        error_rate_per_hour: Math.round(errorRate * 100) / 100,
        unique_error_types: errors.length
      }
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    console.error("Error analytics failed:", error);
    return new Response(JSON.stringify({ 
      error: error.message,
      errors: [],
      metrics: {
        total_errors_24h: 0,
        critical_errors: 0,
        error_rate_per_hour: 0,
        unique_error_types: 0
      }
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});