import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[GET-CONVERSATIONS] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    logStep("Starting get conversations function");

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

    // Get conversations with participant info and last message
    const { data: conversations, error: conversationsError } = await supabase
      .from('conversations')
      .select(`
        id,
        participant_1_id,
        participant_2_id,
        last_message_at,
        is_blocked,
        blocked_by,
        participant_1:profiles!conversations_participant_1_id_fkey(
          id,
          display_name,
          avatar_url,
          cloaked_name
        ),
        participant_2:profiles!conversations_participant_2_id_fkey(
          id,
          display_name,
          avatar_url,
          cloaked_name
        ),
        messages!messages_conversation_id_fkey(
          id,
          content,
          message_type,
          created_at,
          sender_id,
          is_read
        )
      `)
      .or(`participant_1_id.eq.${user.id},participant_2_id.eq.${user.id}`)
      .order('last_message_at', { ascending: false });

    if (conversationsError) throw conversationsError;

    logStep("Conversations fetched", { count: conversations?.length || 0 });

    // Process conversations to get the right participant and last message
    const processedConversations = conversations?.map(conv => {
      const isParticipant1 = conv.participant_1_id === user.id;
      const otherParticipant = isParticipant1 ? conv.participant_2 : conv.participant_1;
      
      // Get the last message
      const lastMessage = conv.messages
        ?.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime())[0];
      
      // Count unread messages
      const unreadCount = conv.messages?.filter(msg => 
        msg.sender_id !== user.id && !msg.is_read
      ).length || 0;

      return {
        id: conv.id,
        other_participant: otherParticipant,
        last_message: lastMessage,
        last_message_at: conv.last_message_at,
        unread_count: unreadCount,
        is_blocked: conv.is_blocked,
        blocked_by_me: conv.blocked_by === user.id,
        blocked_by_them: conv.blocked_by && conv.blocked_by !== user.id
      };
    }) || [];

    logStep("Conversations processed", { processedCount: processedConversations.length });

    return new Response(JSON.stringify({ 
      success: true,
      conversations: processedConversations 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in get-conversations", { message: errorMessage });
    
    return new Response(JSON.stringify({ 
      error: errorMessage,
      success: false 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});