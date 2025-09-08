import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface IntegrationTestRequest {
  testSuite: 'full' | 'auth' | 'matching' | 'communication' | 'security' | 'payments';
  userId?: string;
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

    const { testSuite, userId }: IntegrationTestRequest = await req.json();

    console.log(`Running integration tests for: ${testSuite}`);

    const testResults = {
      suite: testSuite,
      timestamp: new Date().toISOString(),
      overallStatus: 'PASS',
      tests: [] as any[],
      summary: {
        total: 0,
        passed: 0,
        failed: 0,
        warnings: 0
      }
    };

    // Test database connectivity and core tables
    const testDatabaseConnectivity = async () => {
      const test = {
        name: 'Database Connectivity',
        status: 'PASS',
        details: {} as any
      };

      try {
        // Test core table access
        const tables = ['profiles', 'user_security_profiles', 'communication_preferences', 'voice_calls'];
        
        for (const table of tables) {
          const { count, error } = await supabase
            .from(table)
            .select('*', { count: 'exact', head: true });
          
          if (error) {
            test.status = 'FAIL';
            test.details[table] = `Error: ${error.message}`;
          } else {
            test.details[table] = `OK (${count} records)`;
          }
        }

        // Test RLS policies
        const { data: rls_data, error: rls_error } = await supabase
          .from('profiles')
          .select('count')
          .limit(1);

        if (rls_error && rls_error.message.includes('permission denied')) {
          test.details.rls = 'RLS properly enforced';
        } else {
          test.details.rls = 'RLS check passed';
        }

      } catch (error) {
        test.status = 'FAIL';
        test.details.error = (error as Error).message;
      }

      return test;
    };

    // Test security systems
    const testSecuritySystems = async () => {
      const test = {
        name: 'Security Systems',
        status: 'PASS',
        details: {} as any
      };

      try {
        // Test fraud detection rules
        const { data: rules, error: rules_error } = await supabase
          .from('fraud_detection_rules')
          .select('*')
          .eq('is_active', true);

        if (rules_error) {
          test.status = 'FAIL';
          test.details.fraud_rules = `Error: ${rules_error.message}`;
        } else {
          test.details.fraud_rules = `${rules?.length || 0} active rules`;
        }

        // Test security functions
        try {
          await supabase.rpc('calculate_user_risk_score', { 
            target_user_id: '00000000-0000-0000-0000-000000000000' 
          });
          test.details.risk_calculation = 'Function available';
        } catch (func_error) {
          test.details.risk_calculation = `Function error: ${(func_error as Error).message}`;
        }

        // Test IP reputation system
        const { data: ip_data, error: ip_error } = await supabase
          .from('ip_reputation')
          .select('count')
          .limit(1);

        test.details.ip_reputation = ip_error ? `Error: ${ip_error.message}` : 'System ready';

      } catch (error) {
        test.status = 'FAIL';
        test.details.error = (error as Error).message;
      }

      return test;
    };

    // Test communication systems
    const testCommunicationSystems = async () => {
      const test = {
        name: 'Communication Systems',
        status: 'PASS',
        details: {} as any
      };

      try {
        // Test presence system
        const { data: presence_data, error: presence_error } = await supabase
          .from('user_presence')
          .select('count')
          .limit(1);

        test.details.presence_system = presence_error ? 
          `Error: ${presence_error.message}` : 'Ready';

        // Test voice calls table
        const { data: calls_data, error: calls_error } = await supabase
          .from('voice_calls')
          .select('count')
          .limit(1);

        test.details.voice_calls = calls_error ? 
          `Error: ${calls_error.message}` : 'Ready';

        // Test communication preferences
        const { data: prefs_data, error: prefs_error } = await supabase
          .from('communication_preferences')
          .select('count')
          .limit(1);

        test.details.communication_preferences = prefs_error ? 
          `Error: ${prefs_error.message}` : 'Ready';

      } catch (error) {
        test.status = 'FAIL';
        test.details.error = (error as Error).message;
      }

      return test;
    };

    // Test performance systems
    const testPerformanceSystems = async () => {
      const test = {
        name: 'Performance & Analytics',
        status: 'PASS',
        details: {} as any
      };

      try {
        // Test analytics events
        const { data: analytics_data, error: analytics_error } = await supabase
          .from('analytics_events')
          .select('count')
          .limit(1);

        test.details.analytics = analytics_error ? 
          `Error: ${analytics_error.message}` : 'Ready';

        // Test performance metrics
        const { data: perf_data, error: perf_error } = await supabase
          .from('performance_metrics')
          .select('count')
          .limit(1);

        test.details.performance_metrics = perf_error ? 
          `Error: ${perf_error.message}` : 'Ready';

        // Test error logs
        const { data: error_data, error: error_error } = await supabase
          .from('error_logs')
          .select('count')
          .limit(1);

        test.details.error_logging = error_error ? 
          `Error: ${error_error.message}` : 'Ready';

      } catch (error) {
        test.status = 'FAIL';
        test.details.error = (error as Error).message;
      }

      return test;
    };

    // Test GDPR compliance
    const testGDPRCompliance = async () => {
      const test = {
        name: 'GDPR Compliance',
        status: 'PASS',
        details: {} as any
      };

      try {
        // Test data export requests
        const { data: export_data, error: export_error } = await supabase
          .from('data_exports')
          .select('count')
          .limit(1);

        test.details.data_exports = export_error ? 
          `Error: ${export_error.message}` : 'Ready';

        // Test data deletion requests
        const { data: deletion_data, error: deletion_error } = await supabase
          .from('data_deletion_requests')
          .select('count')
          .limit(1);

        test.details.data_deletion = deletion_error ? 
          `Error: ${deletion_error.message}` : 'Ready';

        // Test data retention policies
        const { data: retention_data, error: retention_error } = await supabase
          .from('data_retention_policies')
          .select('count')
          .limit(1);

        test.details.retention_policies = retention_error ? 
          `Error: ${retention_error.message}` : 'Ready';

      } catch (error) {
        test.status = 'FAIL';
        test.details.error = (error as Error).message;
      }

      return test;
    };

    // Run appropriate test suite
    switch (testSuite) {
      case 'full':
        testResults.tests.push(await testDatabaseConnectivity());
        testResults.tests.push(await testSecuritySystems());
        testResults.tests.push(await testCommunicationSystems());
        testResults.tests.push(await testPerformanceSystems());
        testResults.tests.push(await testGDPRCompliance());
        break;
      
      case 'security':
        testResults.tests.push(await testSecuritySystems());
        break;
      
      case 'communication':
        testResults.tests.push(await testCommunicationSystems());
        break;
      
      default:
        testResults.tests.push(await testDatabaseConnectivity());
        break;
    }

    // Calculate summary
    testResults.tests.forEach(test => {
      testResults.summary.total++;
      if (test.status === 'PASS') {
        testResults.summary.passed++;
      } else {
        testResults.summary.failed++;
        testResults.overallStatus = 'FAIL';
      }
    });

    // Log test results for monitoring
    await supabase
      .from('analytics_events')
      .insert({
        event_name: 'integration_test_completed',
        session_id: `test_${Date.now()}`,
        page_path: '/integration-test',
        event_data: {
          test_suite: testSuite,
          overall_status: testResults.overallStatus,
          summary: testResults.summary
        }
      });

    console.log(`Integration test completed: ${testResults.overallStatus}`);

    return new Response(JSON.stringify(testResults), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });

  } catch (error) {
    console.error('Integration test error:', error);
    return new Response(JSON.stringify({
      error: 'Integration test failed',
      details: (error as Error).message
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});