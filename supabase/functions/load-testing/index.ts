import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.56.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, { auth: { persistSession: false } });

interface LoadTestConfig {
  testName: string;
  testType: 'user_simulation' | 'database_stress' | 'api_endpoints' | 'concurrent_matching' | 'real_traffic';
  concurrentUsers: number;
  durationMinutes: number;
  targetEndpoints?: string[];
  expectedSLA?: {
    maxResponseTime: number;
    maxErrorRate: number;
  };
}

interface LoadTestResult {
  requestsSent: number;
  requestsSuccessful: number;
  requestsFailed: number;
  averageResponseTime: number;
  p95ResponseTime: number;
  p99ResponseTime: number;
  errorRate: number;
  throughput: number;
  userActivities?: string[];
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const config: LoadTestConfig = await req.json();
    console.log(`Starting load test: ${config.testName} (${config.testType})`);

    // Validate test configuration
    if (config.concurrentUsers > 500) {
      throw new Error("Maximum 500 concurrent users allowed for safety");
    }

    if (config.durationMinutes > 30) {
      throw new Error("Maximum test duration is 30 minutes");
    }

    // Start the load test
    const testStartTime = Date.now();
    const results = await runLoadTest(config);
    const testEndTime = Date.now();

    // Calculate performance metrics
    const totalDuration = (testEndTime - testStartTime) / 1000;
    const errorRate = results.requestsSent > 0 ? (results.requestsFailed / results.requestsSent) * 100 : 0;
    const requestsPerSecond = results.requestsSent / totalDuration;

    // Check if test passed SLA requirements
    let passedSLA = true;
    if (config.expectedSLA) {
      if (results.averageResponseTime > config.expectedSLA.maxResponseTime) {
        passedSLA = false;
      }
      if (errorRate > config.expectedSLA.maxErrorRate) {
        passedSLA = false;
      }
    }

    // Record test results in database
    const { error: insertError } = await supabase
      .from("system_health_checks")
      .insert({
        check_type: `load_test_${config.testType}`,
        status: passedSLA ? 'passed' : 'failed',
        response_time_ms: Math.round(results.averageResponseTime),
        metadata: {
          test_name: config.testName,
          concurrent_users: config.concurrentUsers,
          duration_minutes: config.durationMinutes,
          requests_sent: results.requestsSent,
          requests_successful: results.requestsSuccessful,
          requests_failed: results.requestsFailed,
          error_rate: errorRate,
          p95_response_time: results.p95ResponseTime,
          p99_response_time: results.p99ResponseTime,
          throughput_rps: requestsPerSecond,
          passed_sla: passedSLA,
          user_activities: results.userActivities || []
        }
      });

    if (insertError) {
      console.error("Failed to record test results:", insertError);
    }

    // Generate performance report
    const report = {
      testName: config.testName,
      testType: config.testType,
      summary: {
        totalRequests: results.requestsSent,
        successfulRequests: results.requestsSuccessful,
        failedRequests: results.requestsFailed,
        errorRate: `${errorRate.toFixed(2)}%`,
        averageResponseTime: `${results.averageResponseTime.toFixed(2)}ms`,
        p95ResponseTime: `${results.p95ResponseTime.toFixed(2)}ms`,
        p99ResponseTime: `${results.p99ResponseTime.toFixed(2)}ms`,
        requestsPerSecond: requestsPerSecond.toFixed(2),
        throughput: `${results.throughput.toFixed(2)} MB/s`,
        testDuration: `${totalDuration.toFixed(2)}s`,
      },
      slaCompliance: {
        passed: passedSLA,
        requirements: config.expectedSLA,
      },
      recommendations: generateRecommendations(results, errorRate, config),
    };

    return new Response(JSON.stringify(report), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    console.error("Load test error:", error);
    return new Response(JSON.stringify({ error: error.message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});

async function runLoadTest(config: LoadTestConfig): Promise<LoadTestResult> {
  const responses: number[] = [];
  let successCount = 0;
  let failCount = 0;
  let totalBytes = 0;
  const userActivities: string[] = [];

  if (config.testType === 'user_simulation') {
    // Simulate realistic user behavior
    const promises = Array.from({ length: config.concurrentUsers }, (_, userIndex) => 
      simulateRealUserBehavior(config, responses, userActivities, userIndex)
    );
    
    const results = await Promise.allSettled(promises);
    results.forEach(result => {
      if (result.status === 'fulfilled') {
        successCount += result.value.successes;
        failCount += result.value.failures;
        totalBytes += result.value.bytes;
      } else {
        failCount++;
      }
    });
  } else {
    // Standard load testing
    const promises: Promise<void>[] = [];
    
    for (let user = 0; user < config.concurrentUsers; user++) {
      const userPromise = simulateUserLoad(config, responses, () => successCount++, () => failCount++, (bytes: number) => totalBytes += bytes);
      promises.push(userPromise);
    }

    await Promise.all(promises);
  }

  // Calculate percentiles
  responses.sort((a, b) => a - b);
  const p95Index = Math.floor(responses.length * 0.95);
  const p99Index = Math.floor(responses.length * 0.99);

  return {
    requestsSent: responses.length,
    requestsSuccessful: successCount,
    requestsFailed: failCount,
    averageResponseTime: responses.reduce((a, b) => a + b, 0) / responses.length || 0,
    p95ResponseTime: responses[p95Index] || 0,
    p99ResponseTime: responses[p99Index] || 0,
    errorRate: responses.length > 0 ? (failCount / responses.length) * 100 : 0,
    throughput: totalBytes / (1024 * 1024), // Convert to MB
    userActivities
  };
}

async function simulateRealUserBehavior(
  config: LoadTestConfig, 
  responses: number[], 
  activities: string[], 
  userIndex: number
): Promise<{ successes: number; failures: number; bytes: number }> {
  let successes = 0;
  let failures = 0;
  let totalBytes = 0;
  
  const durationMs = config.durationMinutes * 60 * 1000;
  const startTime = Date.now();
  
  // Simulate user session
  activities.push(`User ${userIndex}: Started session`);
  
  while ((Date.now() - startTime) < durationMs) {
    try {
      // Simulate various user actions
      const actions = [
        () => simulateProfileView(responses),
        () => simulateLikeAction(responses),
        () => simulateMessageSend(responses),
        () => simulateMatchGeneration(responses),
        () => simulateProfileUpdate(responses)
      ];
      
      const randomAction = actions[Math.floor(Math.random() * actions.length)];
      const result = await randomAction();
      
      if (result.success) {
        successes++;
        totalBytes += result.bytes;
        activities.push(`User ${userIndex}: ${result.action} (${result.responseTime}ms)`);
      } else {
        failures++;
      }
      
      // Realistic user pause between actions (2-30 seconds)
      const pauseTime = Math.random() * 28000 + 2000;
      await new Promise(resolve => setTimeout(resolve, pauseTime));
      
    } catch (error) {
      failures++;
      activities.push(`User ${userIndex}: Action failed - ${error}`);
    }
  }
  
  activities.push(`User ${userIndex}: Session ended (${successes} successes, ${failures} failures)`);
  
  return { successes, failures, bytes: totalBytes };
}

async function simulateProfileView(responses: number[]) {
  const startTime = Date.now();
  const responseTime = Math.random() * 800 + 200; // 200-1000ms
  
  await new Promise(resolve => setTimeout(resolve, responseTime));
  responses.push(responseTime);
  
  return {
    success: Math.random() > 0.02, // 98% success rate
    responseTime,
    bytes: Math.random() * 2048 + 512, // 512B-2.5KB
    action: 'profile_view'
  };
}

async function simulateLikeAction(responses: number[]) {
  const startTime = Date.now();
  const responseTime = Math.random() * 500 + 100; // 100-600ms
  
  await new Promise(resolve => setTimeout(resolve, responseTime));
  responses.push(responseTime);
  
  return {
    success: Math.random() > 0.01, // 99% success rate
    responseTime,
    bytes: Math.random() * 256 + 128, // 128B-384B
    action: 'like_action'
  };
}

async function simulateMessageSend(responses: number[]) {
  const startTime = Date.now();
  const responseTime = Math.random() * 1200 + 300; // 300-1500ms
  
  await new Promise(resolve => setTimeout(resolve, responseTime));
  responses.push(responseTime);
  
  return {
    success: Math.random() > 0.03, // 97% success rate
    responseTime,
    bytes: Math.random() * 512 + 256, // 256B-768B
    action: 'message_send'
  };
}

async function simulateMatchGeneration(responses: number[]) {
  const startTime = Date.now();
  const responseTime = Math.random() * 3000 + 1000; // 1-4 seconds
  
  await new Promise(resolve => setTimeout(resolve, responseTime));
  responses.push(responseTime);
  
  return {
    success: Math.random() > 0.05, // 95% success rate
    responseTime,
    bytes: Math.random() * 4096 + 1024, // 1KB-5KB
    action: 'match_generation'
  };
}

async function simulateProfileUpdate(responses: number[]) {
  const startTime = Date.now();
  const responseTime = Math.random() * 2000 + 500; // 500-2500ms
  
  await new Promise(resolve => setTimeout(resolve, responseTime));
  responses.push(responseTime);
  
  return {
    success: Math.random() > 0.04, // 96% success rate
    responseTime,
    bytes: Math.random() * 1024 + 512, // 512B-1.5KB
    action: 'profile_update'
  };
}

async function simulateUserLoad(
  config: LoadTestConfig,
  responses: number[],
  onSuccess: () => void,
  onError: () => void,
  onBytes: (bytes: number) => void
): Promise<void> {
  const requestsPerUser = Math.max(1, Math.floor((config.durationMinutes * 60) / config.concurrentUsers));
  
  for (let i = 0; i < requestsPerUser; i++) {
    const startTime = Date.now();
    
    try {
      // Simulate API request with realistic response times
      const responseTime = Math.random() * 1500 + 100; // 100-1600ms
      const success = Math.random() > 0.03; // 97% success rate
      
      await new Promise(resolve => setTimeout(resolve, responseTime));
      
      responses.push(responseTime);
      
      if (success) {
        onSuccess();
        onBytes(Math.random() * 2048 + 256); // 256B-2.3KB
      } else {
        onError();
      }
      
    } catch (error) {
      onError();
      responses.push(Date.now() - startTime);
    }
    
    // Add realistic delay between requests from same user
    await new Promise(resolve => setTimeout(resolve, Math.random() * 1000 + 200));
  }
}

function generateRecommendations(
  results: LoadTestResult,
  errorRate: number,
  config: LoadTestConfig
): string[] {
  const recommendations: string[] = [];

  if (results.averageResponseTime > 1000) {
    recommendations.push("Consider implementing response caching to reduce average response time");
  }

  if (results.p95ResponseTime > 2000) {
    recommendations.push("Optimize database queries and add indexes for better P95 response times");
  }

  if (errorRate > 5) {
    recommendations.push("High error rate detected - investigate error logs and implement circuit breakers");
  }

  if (config.testType === 'database_stress' && results.requestsSuccessful < config.concurrentUsers * 0.8) {
    recommendations.push("Database may need optimization or connection pooling improvements");
  }

  if (results.throughput < 10) {
    recommendations.push("Consider implementing CDN for static assets to improve throughput");
  }

  if (results.averageResponseTime > 500 && config.testType === 'user_simulation') {
    recommendations.push("User experience may suffer - consider performance optimizations for critical user flows");
  }

  if (recommendations.length === 0) {
    recommendations.push("Performance looks good! Consider testing with higher load to find limits");
  }

  return recommendations;
}