import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.56.1";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const supabaseUrl = Deno.env.get('SUPABASE_URL') ?? '';
const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
const openaiApiKey = Deno.env.get('OPENAI_API_KEY') ?? '';

const supabase = createClient(supabaseUrl, supabaseServiceRoleKey, { auth: { persistSession: false } });

interface ModerationRequest {
  contentType: 'profile' | 'message' | 'photo';
  contentId: string;
  userId: string;
  contentText?: string;
  contentUrl?: string;
}

const moderateWithAI = async (content: string): Promise<{ flagged: boolean; confidence: number; violations: string[] }> => {
  try {
    const response = await fetch('https://api.openai.com/v1/moderations', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        input: content,
        model: 'text-moderation-latest'
      }),
    });

    const data = await response.json();
    const result = data.results[0];
    
    const violations: string[] = [];
    if (result.categories.harassment) violations.push('harassment');
    if (result.categories.hate) violations.push('hate');
    if (result.categories.sexual) violations.push('sexual');
    if (result.categories.violence) violations.push('violence');
    if (result.categories['self-harm']) violations.push('self-harm');
    
    return {
      flagged: result.flagged,
      confidence: Math.max(...Object.values(result.category_scores)),
      violations
    };
  } catch (error) {
    console.error('AI moderation error:', error);
    return { flagged: false, confidence: 0, violations: [] };
  }
};

const handler = async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { contentType, contentId, userId, contentText, contentUrl }: ModerationRequest = await req.json();

    console.log(`Moderating ${contentType} content for user ${userId}`);

    // Check if content already in moderation queue
    const { data: existing } = await supabase
      .from('content_moderation_queue')
      .select('id')
      .eq('content_id', contentId)
      .eq('content_type', contentType)
      .maybeSingle();

    if (existing) {
      return new Response(JSON.stringify({ 
        success: true, 
        message: 'Content already in moderation queue',
        queueId: existing.id 
      }), {
        headers: { "Content-Type": "application/json", ...corsHeaders },
      });
    }

    let aiResult = { flagged: false, confidence: 0, violations: [] as string[] };

    // Run AI moderation on text content
    if (contentText && contentText.trim()) {
      aiResult = await moderateWithAI(contentText);
    }

    // Determine initial status
    let status = 'approved';
    if (aiResult.flagged || aiResult.confidence > 0.7) {
      status = 'flagged';
    } else if (aiResult.confidence > 0.3) {
      status = 'review_needed';
    }

    // Insert into moderation queue
    const { data: queueItem, error } = await supabase
      .from('content_moderation_queue')
      .insert({
        content_type: contentType,
        content_id: contentId,
        user_id: userId,
        content_text: contentText,
        content_url: contentUrl,
        moderation_status: status,
        ai_confidence_score: aiResult.confidence,
        violation_types: aiResult.violations,
      })
      .select('id')
      .single();

    if (error) {
      throw new Error(`Database error: ${error.message}`);
    }

    // Auto-action for high-confidence violations
    if (status === 'flagged' && aiResult.confidence > 0.9) {
      await supabase
        .from('content_moderation_queue')
        .update({
          action_taken: 'auto_hidden',
          reviewed_at: new Date().toISOString(),
        })
        .eq('id', queueItem.id);

      console.log(`Auto-hidden high-confidence violation: ${contentId}`);
    }

    return new Response(JSON.stringify({
      success: true,
      queueId: queueItem.id,
      status,
      aiConfidence: aiResult.confidence,
      violations: aiResult.violations,
      message: status === 'approved' ? 'Content approved' : 
               status === 'flagged' ? 'Content flagged for review' : 
               'Content needs human review'
    }), {
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });

  } catch (error: any) {
    console.error("Content moderation error:", error);
    return new Response(JSON.stringify({ 
      success: false, 
      error: error.message 
    }), {
      status: 500,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  }
};

serve(handler);