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

    const { profileData, analysisType } = await req.json();
    const openaiApiKey = Deno.env.get("OPENAI_API_KEY");
    if (!openaiApiKey) throw new Error("OpenAI API key not configured");

    let systemPrompt = "";
    let analysisPrompt = "";

    switch (analysisType) {
      case "comprehensive":
        systemPrompt = "You are an expert dating profile analyst and relationship coach. Analyze dating profiles comprehensively and provide actionable insights.";
        analysisPrompt = `Analyze this dating profile comprehensively:
Bio: ${profileData.bio || "No bio provided"}
Age: ${profileData.age || "Not specified"}
Interests: ${profileData.interests?.join(", ") || "None listed"}
Photos: ${profileData.photoCount || 0} photos uploaded

Provide detailed analysis including:
1. Profile completeness score (0-100)
2. Bio effectiveness and suggestions
3. Photo recommendations
4. Interest optimization
5. Overall attractiveness factors
6. Specific actionable improvements`;
        break;

      case "bio_optimization":
        systemPrompt = "You are a dating profile bio expert. Help users create compelling, authentic bios that attract meaningful connections.";
        analysisPrompt = `Analyze and improve this dating profile bio:
Current bio: "${profileData.bio || "No bio provided"}"
User age: ${profileData.age || "Not specified"}
User interests: ${profileData.interests?.join(", ") || "None specified"}

Provide:
1. Current bio score (0-100)
2. 3 specific improvement suggestions
3. 2-3 rewritten bio examples
4. Key elements missing
5. Tone and personality assessment`;
        break;

      case "photo_analysis":
        systemPrompt = "You are a dating profile photo consultant. Analyze photo strategies for dating success.";
        analysisPrompt = `Analyze the photo strategy for this profile:
Number of photos: ${profileData.photoCount || 0}
Photo descriptions: ${profileData.photoDescriptions?.join("; ") || "No descriptions provided"}
Profile type: ${profileData.profileType || "Standard"}

Provide:
1. Photo strategy score (0-100)
2. Missing photo types needed
3. Order optimization suggestions
4. Quality improvement tips
5. Specific photo ideas for this user`;
        break;

      case "attractiveness_score":
        systemPrompt = "You are a dating psychology expert. Assess profile attractiveness factors objectively.";
        analysisPrompt = `Rate the overall attractiveness of this dating profile:
Bio: ${profileData.bio || "No bio"}
Age: ${profileData.age || "Not specified"}
Interests: ${profileData.interests?.join(", ") || "None"}
Photos: ${profileData.photoCount || 0} photos
Verification status: ${profileData.verified ? "Verified" : "Not verified"}

Provide:
1. Overall attractiveness score (0-100)
2. Top 3 strengths
3. Top 3 areas for improvement
4. Personality appeal rating
5. First impression assessment
6. Match potential analysis`;
        break;

      default:
        throw new Error("Invalid analysis type");
    }

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openaiApiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: analysisPrompt }
        ],
        max_tokens: 1500,
        temperature: 0.7,
      }),
    });

    const aiResponse = await response.json();
    const analysis = aiResponse.choices[0].message.content;

    return new Response(JSON.stringify({ 
      success: true, 
      analysis,
      analysisType,
      timestamp: new Date().toISOString()
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    console.error("Profile analysis error:", error);
    return new Response(JSON.stringify({ 
      error: error.message,
      success: false 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});