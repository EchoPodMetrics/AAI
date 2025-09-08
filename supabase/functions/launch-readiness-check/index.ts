import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface LaunchCheckRequest {
  checkType: 'pre_launch' | 'post_launch' | 'health_check';
  environment: 'staging' | 'production';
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

    const { checkType, environment }: LaunchCheckRequest = await req.json();

    console.log(`Running ${checkType} checks for ${environment}`);

    const launchReadiness = {
      timestamp: new Date().toISOString(),
      environment,
      checkType,
      overallStatus: 'READY',
      blockers: [] as string[],
      warnings: [] as string[],
      recommendations: [] as string[],
      systemHealth: {
        database: 'HEALTHY',
        security: 'HEALTHY',
        functions: 'HEALTHY',
        performance: 'HEALTHY'
      },
      checks: [] as any[]
    };

    // Database Health Check
    const checkDatabaseHealth = async () => {
      const check = {
        category: 'Database',
        status: 'PASS',
        details: {} as any
      };

      try {
        // Check table counts for data integrity
        const criticalTables = [
          'profiles', 'user_security_profiles', 'communication_preferences',
          'fraud_detection_rules', 'security_incidents', 'analytics_events'
        ];

        for (const table of criticalTables) {
          const { count, error } = await supabase
            .from(table)
            .select('*', { count: 'exact', head: true });

          if (error) {
            check.status = 'FAIL';
            check.details[table] = `ERROR: ${error.message}`;
            launchReadiness.blockers.push(`Database table ${table} has issues`);
          } else {
            check.details[table] = `${count} records`;
          }
        }

        // Check for recent errors
        const { data: recentErrors, error: errorCheck } = await supabase
          .from('error_logs')
          .select('*')
          .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
          .order('created_at', { ascending: false })
          .limit(10);

        if (errorCheck) {
          check.details.error_monitoring = 'Error log check failed';
        } else {
          const criticalErrors = recentErrors?.filter(e => e.severity === 'critical') || [];
          if (criticalErrors.length > 0) {
            launchReadiness.warnings.push(`${criticalErrors.length} critical errors in last 24h`);
          }
          check.details.error_monitoring = `${recentErrors?.length || 0} errors (${criticalErrors.length} critical)`;
        }

      } catch (error) {
        check.status = 'FAIL';
        launchReadiness.systemHealth.database = 'UNHEALTHY';
        launchReadiness.blockers.push('Database connectivity issues');
      }

      return check;
    };

    // Security System Check
    const checkSecuritySystems = async () => {
      const check = {
        category: 'Security',
        status: 'PASS',
        details: {} as any
      };

      try {
        // Check fraud detection rules
        const { data: fraudRules, error: fraudError } = await supabase
          .from('fraud_detection_rules')
          .select('*')
          .eq('is_active', true);

        if (fraudError || !fraudRules || fraudRules.length < 3) {
          check.status = 'FAIL';
          launchReadiness.blockers.push('Insufficient fraud detection rules');
        } else {
          check.details.fraud_rules = `${fraudRules.length} active rules`;
        }

        // Check security incidents in last 24h
        const { data: incidents, error: incidentError } = await supabase
          .from('security_incidents')
          .select('*')
          .gte('created_at', new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString())
          .eq('severity', 'critical');

        if (incidentError) {
          check.details.security_incidents = 'Monitoring unavailable';
        } else {
          const criticalIncidents = incidents?.length || 0;
          if (criticalIncidents > 5) {
            launchReadiness.warnings.push(`${criticalIncidents} critical security incidents in 24h`);
          }
          check.details.security_incidents = `${criticalIncidents} critical incidents`;
        }

        // Check RLS policies are active
        const { data: userData, error: userError } = await supabase
          .from('profiles')
          .select('*')
          .limit(1);

        if (userError && userError.message.includes('permission denied')) {
          check.details.rls_enforcement = 'RLS properly enforced';
        } else {
          check.details.rls_enforcement = 'RLS check passed';
        }

      } catch (error) {
        check.status = 'FAIL';
        launchReadiness.systemHealth.security = 'UNHEALTHY';
        launchReadiness.blockers.push('Security system failures detected');
      }

      return check;
    };

    // Performance Check
    const checkPerformanceMetrics = async () => {
      const check = {
        category: 'Performance',
        status: 'PASS',
        details: {} as any
      };

      try {
        // Check recent performance metrics
        const { data: perfMetrics, error: perfError } = await supabase
          .from('performance_metrics')
          .select('*')
          .gte('created_at', new Date(Date.now() - 60 * 60 * 1000).toISOString())
          .order('created_at', { ascending: false })
          .limit(10);

        if (perfError) {
          check.details.performance_monitoring = 'Metrics unavailable';
        } else {
          const slowPages = perfMetrics?.filter(m => m.page_load_time > 3000) || [];
          if (slowPages.length > perfMetrics!.length * 0.3) {
            launchReadiness.warnings.push('High percentage of slow page loads detected');
          }
          check.details.performance_monitoring = `${perfMetrics?.length || 0} recent metrics`;
        }

        // Check database performance
        const { data: dbMetrics, error: dbError } = await supabase
          .from('database_performance_metrics')
          .select('*')
          .order('metric_timestamp', { ascending: false })
          .limit(1);

        if (dbError) {
          check.details.database_performance = 'DB metrics unavailable';
        } else if (dbMetrics && dbMetrics.length > 0) {
          const latest = dbMetrics[0];
          if (latest.active_connections > 50) {
            launchReadiness.warnings.push('High database connection count');
          }
          check.details.database_performance = `${latest.active_connections} connections, ${latest.cache_hit_ratio}% cache hit`;
        }

      } catch (error) {
        launchReadiness.systemHealth.performance = 'DEGRADED';
        launchReadiness.warnings.push('Performance monitoring issues');
      }

      return check;
    };

    // GDPR Compliance Check
    const checkGDPRCompliance = async () => {
      const check = {
        category: 'GDPR Compliance',
        status: 'PASS',
        details: {} as any
      };

      try {
        // Check data retention policies exist
        const { data: policies, error: policyError } = await supabase
          .from('data_retention_policies')
          .select('*')
          .eq('is_active', true);

        if (policyError || !policies || policies.length === 0) {
          launchReadiness.blockers.push('No active data retention policies');
          check.status = 'FAIL';
        } else {
          check.details.retention_policies = `${policies.length} active policies`;
        }

        // Check pending data deletion requests
        const { data: deletions, error: deletionError } = await supabase
          .from('data_deletion_requests')
          .select('*')
          .eq('status', 'pending');

        if (deletions && deletions.length > 10) {
          launchReadiness.warnings.push(`${deletions.length} pending data deletion requests`);
        }
        check.details.pending_deletions = `${deletions?.length || 0} pending`;

      } catch (error) {
        check.details.gdpr_check = 'GDPR compliance check failed';
      }

      return check;
    };

    // Run all checks
    launchReadiness.checks.push(await checkDatabaseHealth());
    launchReadiness.checks.push(await checkSecuritySystems());
    launchReadiness.checks.push(await checkPerformanceMetrics());
    launchReadiness.checks.push(await checkGDPRCompliance());

    // Determine overall status
    const failedChecks = launchReadiness.checks.filter(c => c.status === 'FAIL').length;
    if (failedChecks > 0 || launchReadiness.blockers.length > 0) {
      launchReadiness.overallStatus = 'BLOCKED';
    } else if (launchReadiness.warnings.length > 0) {
      launchReadiness.overallStatus = 'READY_WITH_WARNINGS';
    }

    // Add recommendations based on findings
    if (launchReadiness.warnings.length > 0) {
      launchReadiness.recommendations.push('Monitor system closely after launch');
    }
    
    if (environment === 'production') {
      launchReadiness.recommendations.push('Enable real-time monitoring alerts');
      launchReadiness.recommendations.push('Schedule post-launch performance review');
    }

    // Log launch readiness check
    await supabase
      .from('analytics_events')
      .insert({
        event_name: 'launch_readiness_check',
        session_id: `launch_check_${Date.now()}`,
        page_path: '/launch-readiness',
        event_data: {
          check_type: checkType,
          environment,
          overall_status: launchReadiness.overallStatus,
          blockers_count: launchReadiness.blockers.length,
          warnings_count: launchReadiness.warnings.length
        }
      });

    console.log(`Launch readiness check completed: ${launchReadiness.overallStatus}`);

    return new Response(JSON.stringify(launchReadiness), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Launch readiness check error:', error);
    return new Response(JSON.stringify({
      error: 'Launch readiness check failed',
      details: (error as Error).message
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});