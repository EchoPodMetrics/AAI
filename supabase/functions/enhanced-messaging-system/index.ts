import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const log = (step: string, details?: any) => console.log(`[enhanced-messaging] ${step}`, details || "");

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("Missing Authorization header");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError) throw new Error(userError.message);
    
    const user = userData.user;
    if (!user) throw new Error("User not authenticated");

    const { action, conversation_id, recipient_id, message_content, message_type = "text" } = await req.json();
    log("Processing action", { action, user_id: user.id });

    switch (action) {
      case "send_message": {
        // Get or create conversation
        const { data: conversationData, error: convError } = await supabase.rpc(
          'get_or_create_conversation', 
          { user1_id: user.id, user2_id: recipient_id }
        );
        
        if (convError) throw convError;
        const finalConversationId = conversation_id || conversationData;

        // Send message with AI enhancement
        const { data: messageData, error: msgError } = await supabase
          .from('messages')
          .insert({
            conversation_id: finalConversationId,
            sender_id: user.id,
            content: message_content,
            message_type,
            is_read: false
          })
          .select()
          .single();

        if (msgError) throw msgError;

        // Update conversation timestamp
        await supabase
          .from('conversations')
          .update({ 
            last_message_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          })
          .eq('id', finalConversationId);

        log("Message sent successfully", { message_id: messageData.id });
        return new Response(JSON.stringify({ 
          success: true, 
          message: messageData,
          conversation_id: finalConversationId
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "get_conversations": {
        const { data: conversations, error: convError } = await supabase
          .from('conversations')
          .select(`
            id,
            participant_1_id,
            participant_2_id,
            last_message_at,
            created_at,
            messages!inner(
              id,
              content,
              sender_id,
              created_at,
              is_read,
              message_type
            )
          `)
          .or(`participant_1_id.eq.${user.id},participant_2_id.eq.${user.id}`)
          .order('last_message_at', { ascending: false });

        if (convError) throw convError;

        log("Retrieved conversations", { count: conversations?.length || 0 });
        return new Response(JSON.stringify({ conversations }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "get_messages": {
        if (!conversation_id) throw new Error("Conversation ID required");

        // Verify user is participant
        const { data: conversation, error: convError } = await supabase
          .from('conversations')
          .select('participant_1_id, participant_2_id')
          .eq('id', conversation_id)
          .single();

        if (convError || !conversation) throw new Error("Conversation not found");
        
        const isParticipant = conversation.participant_1_id === user.id || 
                             conversation.participant_2_id === user.id;
        if (!isParticipant) throw new Error("Not authorized to view this conversation");

        // Get messages
        const { data: messages, error: msgError } = await supabase
          .from('messages')
          .select('*')
          .eq('conversation_id', conversation_id)
          .order('created_at', { ascending: true });

        if (msgError) throw msgError;

        // Mark messages as read
        await supabase
          .from('messages')
          .update({ is_read: true })
          .eq('conversation_id', conversation_id)
          .neq('sender_id', user.id);

        log("Retrieved messages", { count: messages?.length || 0 });
        return new Response(JSON.stringify({ messages }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      case "mark_as_read": {
        if (!conversation_id) throw new Error("Conversation ID required");

        await supabase
          .from('messages')
          .update({ is_read: true })
          .eq('conversation_id', conversation_id)
          .neq('sender_id', user.id);

        log("Marked messages as read", { conversation_id });
        return new Response(JSON.stringify({ success: true }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      default:
        throw new Error(`Unknown action: ${action}`);
    }

  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    log("Error", message);
    return new Response(JSON.stringify({ error: message }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});