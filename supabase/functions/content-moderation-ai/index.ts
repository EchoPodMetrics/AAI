import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

interface ModerationRequest {
  content: string;
  content_type: 'text' | 'image' | 'profile';
  user_id: string;
  context?: any;
}

interface ModerationResult {
  risk_score: number;
  violations: string[];
  confidence: number;
  auto_action: 'allow' | 'flag' | 'block';
  reasoning: string;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const openaiKey = Deno.env.get("OPENAI_API_KEY")!;

    if (!openaiKey) {
      throw new Error("OpenAI API key not configured");
    }

    const supabase = createClient(supabaseUrl, supabaseKey);
    const { content, content_type, user_id, context }: ModerationRequest = await req.json();

    console.log(`Moderating ${content_type} content for user: ${user_id}`);

    // Use OpenAI for content moderation
    const moderationResponse = await fetch("https://api.openai.com/v1/moderations", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openaiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        input: content
      })
    });

    if (!moderationResponse.ok) {
      throw new Error(`OpenAI Moderation API error: ${moderationResponse.statusText}`);
    }

    const moderationData = await moderationResponse.json();
    const moderation = moderationData.results[0];

    // Advanced analysis using GPT for context-aware moderation
    const analysisResponse = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${openaiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: `You are an AI content moderator for a dating app. Analyze content for violations including harassment, inappropriate sexual content, hate speech, fake profiles, spam, and threats. Consider dating app context. Respond with ONLY a JSON object in this format: {"risk_score": 0-100, "violations": ["list"], "confidence": 0.0-1.0, "auto_action": "allow|flag|block", "reasoning": "brief explanation"}`
          },
          {
            role: "user",
            content: `Content Type: ${content_type}\nContent: "${content}"\nContext: ${JSON.stringify(context || {})}\n\nAnalyze this content for dating app safety violations.`
          }
        ],
        max_completion_tokens: 300
      })
    });

    if (!analysisResponse.ok) {
      throw new Error(`OpenAI Analysis API error: ${analysisResponse.statusText}`);
    }

    const analysisData = await analysisResponse.json();
    const analysisText = analysisData.choices[0]?.message?.content;

    let analysisResult: ModerationResult;
    try {
      analysisResult = JSON.parse(analysisText);
    } catch (parseError) {
      console.error("Failed to parse analysis result:", parseError);
      // Fallback based on OpenAI moderation
      analysisResult = {
        risk_score: moderation.flagged ? 80 : 20,
        violations: Object.keys(moderation.categories).filter(key => moderation.categories[key]),
        confidence: Math.max(...Object.values(moderation.category_scores)),
        auto_action: moderation.flagged ? 'flag' : 'allow',
        reasoning: "Fallback analysis due to parsing error"
      };
    }

    // Combine OpenAI moderation with our analysis
    const combinedViolations = [
      ...analysisResult.violations,
      ...Object.keys(moderation.categories).filter(key => moderation.categories[key])
    ];

    const finalResult: ModerationResult = {
      risk_score: Math.max(analysisResult.risk_score, moderation.flagged ? 75 : 0),
      violations: [...new Set(combinedViolations)], // Remove duplicates
      confidence: Math.max(analysisResult.confidence, Math.max(...Object.values(moderation.category_scores))),
      auto_action: moderation.flagged || analysisResult.risk_score > 70 ? 'flag' : 
                   analysisResult.risk_score > 90 ? 'block' : 'allow',
      reasoning: analysisResult.reasoning
    };

    console.log('Moderation result:', finalResult);

    // Store moderation result in queue if flagged
    if (finalResult.auto_action !== 'allow') {
      const { error: insertError } = await supabase
        .from('content_moderation_queue')
        .insert({
          user_id: user_id,
          content_type: content_type,
          content_text: content,
          moderation_status: finalResult.auto_action === 'block' ? 'blocked' : 'flagged',
          violation_types: finalResult.violations,
          metadata: {
            risk_score: finalResult.risk_score,
            confidence: finalResult.confidence,
            reasoning: finalResult.reasoning,
            openai_moderation: moderation,
            analyzed_at: new Date().toISOString()
          }
        });

      if (insertError) {
        console.error("Error storing moderation result:", insertError);
      }
    }

    return new Response(JSON.stringify({
      success: true,
      moderation: finalResult,
      openai_flagged: moderation.flagged,
      openai_categories: moderation.categories
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    console.error("Content moderation error:", error);
    return new Response(JSON.stringify({
      success: false,
      error: error.message,
      // Default to safe action on error
      moderation: {
        risk_score: 50,
        violations: ["analysis_error"],
        confidence: 0.5,
        auto_action: "flag",
        reasoning: "Error during analysis - flagged for manual review"
      }
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});