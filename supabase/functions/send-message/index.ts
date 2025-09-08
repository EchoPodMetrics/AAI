import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[SEND-MESSAGE] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Starting send message function");

    const supabase = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? ""
    );

    // Authenticate user
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError) throw userError;
    if (!userData.user) throw new Error("User not authenticated");

    const user = userData.user;
    logStep("User authenticated", { userId: user.id });

    const { recipient_id, content, message_type = 'text', metadata = {} } = await req.json();
    
    if (!recipient_id || !content) {
      throw new Error("recipient_id and content are required");
    }

    logStep("Creating or finding conversation", { userId: user.id, recipientId: recipient_id });

    // Get or create conversation using the database function
    const { data: conversationResult, error: convError } = await supabase
      .rpc('get_or_create_conversation', {
        user1_id: user.id,
        user2_id: recipient_id
      });

    if (convError) throw convError;
    const conversationId = conversationResult;
    
    logStep("Conversation found/created", { conversationId });

    // Insert the message
    const { data: message, error: messageError } = await supabase
      .from('messages')
      .insert({
        conversation_id: conversationId,
        sender_id: user.id,
        content,
        message_type,
        metadata
      })
      .select(`
        id,
        content,
        message_type,
        metadata,
        created_at,
        sender:profiles!sender_id(
          id,
          display_name,
          avatar_url
        )
      `)
      .single();

    if (messageError) throw messageError;

    logStep("Message created", { messageId: message.id });

    // Send real-time notification to conversation channel
    const channelName = `conversation:${conversationId}`;
    logStep("Broadcasting to channel", { channelName });

    await supabase
      .channel(channelName)
      .send({
        type: 'broadcast',
        event: 'new_message',
        payload: message
      });

    return new Response(JSON.stringify({ 
      success: true, 
      message,
      conversation_id: conversationId 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in send-message", { message: errorMessage });
    
    return new Response(JSON.stringify({ 
      error: errorMessage,
      success: false 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});