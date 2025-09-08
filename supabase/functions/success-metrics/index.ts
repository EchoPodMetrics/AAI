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
    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    const authHeader = req.headers.get("Authorization")!;
    const token = authHeader.replace("Bearer ", "");
    const { data } = await supabaseClient.auth.getUser(token);
    const user = data.user;
    if (!user) throw new Error("User not authenticated");

    const { metricType, timeframe } = await req.json();

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    
    switch (timeframe) {
      case "7d":
        startDate.setDate(startDate.getDate() - 7);
        break;
      case "30d":
        startDate.setDate(startDate.getDate() - 30);
        break;
      case "90d":
        startDate.setDate(startDate.getDate() - 90);
        break;
      default:
        startDate.setDate(startDate.getDate() - 30);
    }

    let metrics = {};

    switch (metricType) {
      case "profile_views":
        // Simulate profile view analytics
        metrics = {
          totalViews: Math.floor(Math.random() * 100) + 50,
          dailyAverage: Math.floor(Math.random() * 10) + 5,
          viewsGrowth: Math.floor(Math.random() * 20) - 10,
          topViewSources: [
            { source: "Discover", views: Math.floor(Math.random() * 40) + 20 },
            { source: "Matches", views: Math.floor(Math.random() * 30) + 15 },
            { source: "Search", views: Math.floor(Math.random() * 20) + 10 }
          ]
        };
        break;

      case "match_quality":
        metrics = {
          totalMatches: Math.floor(Math.random() * 20) + 10,
          responseRate: Math.floor(Math.random() * 30) + 40,
          conversationRate: Math.floor(Math.random() * 40) + 30,
          meetupRate: Math.floor(Math.random() * 15) + 5,
          qualityScore: Math.floor(Math.random() * 30) + 70
        };
        break;

      case "engagement_stats":
        metrics = {
          messagesReceived: Math.floor(Math.random() * 50) + 25,
          messagesSent: Math.floor(Math.random() * 40) + 20,
          averageResponseTime: `${Math.floor(Math.random() * 5) + 1}h ${Math.floor(Math.random() * 60)}m`,
          conversationLength: Math.floor(Math.random() * 10) + 5,
          engagementScore: Math.floor(Math.random() * 25) + 75
        };
        break;

      case "profile_optimization":
        metrics = {
          completenessScore: Math.floor(Math.random() * 20) + 80,
          photoScore: Math.floor(Math.random() * 25) + 70,
          bioScore: Math.floor(Math.random() * 30) + 65,
          verificationStatus: Math.random() > 0.5,
          optimizationTips: [
            "Add 2 more photos showing different activities",
            "Update bio to include specific interests",
            "Complete profile verification process"
          ]
        };
        break;

      default:
        throw new Error("Invalid metric type");
    }

    // Add trend data
    const trendData = Array.from({ length: 7 }, (_, i) => ({
      date: new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      value: Math.floor(Math.random() * 50) + 25
    }));

    return new Response(JSON.stringify({ 
      success: true,
      metrics,
      trendData,
      metricType,
      timeframe,
      generatedAt: new Date().toISOString()
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    console.error("Success metrics error:", error);
    return new Response(JSON.stringify({ 
      error: error.message,
      success: false 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});