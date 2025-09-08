import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface SystemMetrics {
  cpuUsage: number;
  memoryUsage: number;
  diskUsage: number;
  networkIO: {
    bytesIn: number;
    bytesOut: number;
  };
  responseTime: number;
  errorRate: number;
  activeConnections: number;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      { auth: { persistSession: false } }
    );

    // Collect current system metrics
    const metrics = await collectSystemMetrics(supabase);
    
    // Get active scaling triggers
    const { data: triggers, error: triggersError } = await supabase
      .from("scaling_triggers")
      .select("*")
      .eq("is_active", true);

    if (triggersError) {
      throw triggersError;
    }

    // Check if any triggers should fire
    const alertsTriggered: any[] = [];
    const scalingActions: any[] = [];

    for (const trigger of triggers || []) {
      const shouldTrigger = evaluateTrigger(trigger, metrics);
      
      if (shouldTrigger) {
        // Check cooldown period
        const now = new Date();
        const lastTriggered = trigger.last_triggered_at ? new Date(trigger.last_triggered_at) : null;
        const cooldownExpired = !lastTriggered || 
          (now.getTime() - lastTriggered.getTime()) > (trigger.cooldown_minutes * 60 * 1000);

        if (cooldownExpired) {
          // Update last triggered time
          await supabase
            .from("scaling_triggers")
            .update({ last_triggered_at: now.toISOString() })
            .eq("id", trigger.id);

          if (trigger.action_type === 'alert') {
            alertsTriggered.push({
              triggerName: trigger.trigger_name,
              message: trigger.action_config.message,
              severity: trigger.action_config.severity,
              currentValue: getMetricValue(trigger.metric_type, metrics),
              threshold: trigger.threshold_value,
            });
          } else if (trigger.action_type === 'scale_up' || trigger.action_type === 'scale_down') {
            scalingActions.push({
              triggerName: trigger.trigger_name,
              action: trigger.action_type,
              config: trigger.action_config,
              currentValue: getMetricValue(trigger.metric_type, metrics),
              threshold: trigger.threshold_value,
            });
          }
        }
      }
    }

    // Record database performance metrics
    await supabase.rpc('record_db_performance');

    // Record scaling events if any
    if (scalingActions.length > 0) {
      console.log("🚀 Scaling actions triggered:", scalingActions);
      
      // In production, implement actual scaling logic here
      // e.g., scale Supabase instances, notify administrators
    }

    // Send alerts if any
    if (alertsTriggered.length > 0) {
      console.warn("🚨 Performance alerts triggered:", alertsTriggered);
      
      // In production, send to alerting system (email, Slack, etc.)
    }

    // Generate performance insights
    const insights = generatePerformanceInsights(metrics, triggers || []);

    // Check capacity planning
    const capacityStatus = await checkCapacityStatus(supabase, metrics);

    return new Response(JSON.stringify({
      timestamp: new Date().toISOString(),
      metrics,
      alerts: alertsTriggered,
      scalingActions,
      insights,
      capacityStatus,
      systemHealth: calculateSystemHealth(metrics),
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    console.error("Performance monitoring error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});

async function collectSystemMetrics(supabase: any): Promise<SystemMetrics> {
  // In production, these would be real system metrics
  // For demo, we'll simulate realistic metrics
  
  const baseLoad = Math.random() * 0.3 + 0.1; // 10-40% base load
  const spike = Math.random() > 0.9 ? Math.random() * 0.4 : 0; // Occasional spikes
  
  return {
    cpuUsage: Math.min(100, (baseLoad + spike) * 100),
    memoryUsage: Math.min(100, (baseLoad * 1.2 + spike) * 100),
    diskUsage: Math.random() * 20 + 30, // 30-50% disk usage
    networkIO: {
      bytesIn: Math.random() * 1000000 + 500000, // 0.5-1.5MB
      bytesOut: Math.random() * 800000 + 300000, // 0.3-1.1MB
    },
    responseTime: Math.random() * 500 + 200 + (spike * 1000), // 200-700ms, +spikes
    errorRate: Math.random() * 2 + (spike * 8), // 0-2%, +spikes
    activeConnections: Math.floor(Math.random() * 50 + 10), // 10-60 connections
  };
}

function evaluateTrigger(trigger: any, metrics: SystemMetrics): boolean {
  const currentValue = getMetricValue(trigger.metric_type, metrics);
  const threshold = trigger.threshold_value;
  const operator = trigger.comparison_operator;

  switch (operator) {
    case '>':
      return currentValue > threshold;
    case '<':
      return currentValue < threshold;
    case '>=':
      return currentValue >= threshold;
    case '<=':
      return currentValue <= threshold;
    case '=':
      return Math.abs(currentValue - threshold) < 0.01;
    default:
      return false;
  }
}

function getMetricValue(metricType: string, metrics: SystemMetrics): number {
  switch (metricType) {
    case 'cpu_usage':
      return metrics.cpuUsage;
    case 'memory_usage':
      return metrics.memoryUsage;
    case 'response_time':
      return metrics.responseTime;
    case 'error_rate':
      return metrics.errorRate;
    case 'connection_count':
      return metrics.activeConnections;
    default:
      return 0;
  }
}

function generatePerformanceInsights(metrics: SystemMetrics, triggers: any[]): string[] {
  const insights: string[] = [];

  if (metrics.cpuUsage > 70) {
    insights.push("High CPU usage detected. Consider optimizing algorithms or scaling horizontally.");
  }

  if (metrics.memoryUsage > 80) {
    insights.push("High memory usage. Check for memory leaks or consider increasing memory allocation.");
  }

  if (metrics.responseTime > 1000) {
    insights.push("Slow response times. Consider implementing caching or optimizing database queries.");
  }

  if (metrics.errorRate > 5) {
    insights.push("High error rate detected. Check error logs and implement circuit breakers.");
  }

  if (metrics.activeConnections > 80) {
    insights.push("High connection count. Consider implementing connection pooling.");
  }

  if (insights.length === 0) {
    insights.push("System performance is within normal parameters.");
  }

  return insights;
}

async function checkCapacityStatus(supabase: any, metrics: SystemMetrics) {
  const { data: latestPlan } = await supabase
    .from("capacity_planning")
    .select("*")
    .order("planning_date", { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!latestPlan) {
    return { status: "unknown", message: "No capacity planning data available" };
  }

  // Simple capacity check based on current metrics
  const utilizationScore = (
    metrics.cpuUsage + 
    metrics.memoryUsage + 
    metrics.diskUsage
  ) / 3;

  let status: string;
  let message: string;

  if (utilizationScore > 85) {
    status = "critical";
    message = "System approaching capacity limits. Immediate scaling required.";
  } else if (utilizationScore > 70) {
    status = "warning";
    message = "System under moderate load. Consider scaling soon.";
  } else if (utilizationScore > 50) {
    status = "good";
    message = "System performing well with healthy headroom.";
  } else {
    status = "excellent";
    message = "System has plenty of available capacity.";
  }

  return {
    status,
    message,
    utilizationScore: utilizationScore.toFixed(1),
    projectedUsers: latestPlan.projected_users_30d,
    estimatedCosts: latestPlan.estimated_costs,
  };
}

function calculateSystemHealth(metrics: SystemMetrics): { score: number; status: string } {
  // Calculate weighted health score
  const cpuScore = Math.max(0, 100 - metrics.cpuUsage);
  const memoryScore = Math.max(0, 100 - metrics.memoryUsage);
  const responseScore = Math.max(0, 100 - (metrics.responseTime / 20)); // 2000ms = 0 score
  const errorScore = Math.max(0, 100 - (metrics.errorRate * 10)); // 10% error = 0 score

  const overallScore = (cpuScore * 0.3 + memoryScore * 0.3 + responseScore * 0.2 + errorScore * 0.2);

  let status: string;
  if (overallScore >= 80) status = "excellent";
  else if (overallScore >= 60) status = "good";
  else if (overallScore >= 40) status = "fair";
  else if (overallScore >= 20) status = "poor";
  else status = "critical";

  return { score: Math.round(overallScore), status };
}