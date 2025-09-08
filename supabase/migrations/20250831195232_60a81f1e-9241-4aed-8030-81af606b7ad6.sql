-- Enable realtime for notifications table
ALTER TABLE public.notifications REPLICA IDENTITY FULL;

-- Add notifications table to realtime publication if not already added
-- This allows real-time updates for the notifications table
DO $$
BEGIN
  -- Check if the table is already in the publication
  IF NOT EXISTS (
    SELECT 1 FROM pg_publication_tables 
    WHERE pubname = 'supabase_realtime' 
    AND tablename = 'notifications'
  ) THEN
    ALTER PUBLICATION supabase_realtime ADD TABLE public.notifications;
  END IF;
END $$;

-- Create function to automatically trigger notifications for user interactions
CREATE OR REPLACE FUNCTION public.handle_user_interaction_notification()
RETURNS TRIGGER AS $$
BEGIN
  -- Only create notifications for likes and views, not for the person doing the action
  IF NEW.interaction_type IN ('like', 'view') AND NEW.user_id != NEW.target_user_id THEN
    
    -- Trigger notification for the target user
    PERFORM public.supabase.functions.invoke(
      'notification-triggers',
      '{"userId": "' || NEW.target_user_id || '", "triggerType": "' || 
      CASE 
        WHEN NEW.interaction_type = 'like' THEN 'like_received'
        WHEN NEW.interaction_type = 'view' THEN 'profile_view'
        ELSE 'activity_update'
      END || '", "context": {"fromUserId": "' || NEW.user_id || '"}}'
    );
    
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for user interactions
DROP TRIGGER IF EXISTS trigger_user_interaction_notification ON public.user_interactions;
CREATE TRIGGER trigger_user_interaction_notification
  AFTER INSERT ON public.user_interactions
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_user_interaction_notification();

-- Create function to handle new message notifications
CREATE OR REPLACE FUNCTION public.handle_new_message_notification()
RETURNS TRIGGER AS $$
DECLARE
  conversation RECORD;
  other_user_id UUID;
BEGIN
  -- Only trigger for non-system messages
  IF NOT NEW.is_system_message THEN
    
    -- Get conversation details
    SELECT * INTO conversation
    FROM public.conversations
    WHERE id = NEW.conversation_id;
    
    -- Determine the recipient
    IF conversation.participant_1 = NEW.sender_id THEN
      other_user_id := conversation.participant_2;
    ELSE
      other_user_id := conversation.participant_1;
    END IF;
    
    -- Trigger notification for the recipient
    PERFORM public.supabase.functions.invoke(
      'notification-triggers',
      '{"userId": "' || other_user_id || '", "triggerType": "new_message", "context": {"fromUserId": "' || NEW.sender_id || '", "conversationId": "' || NEW.conversation_id || '", "messagePreview": "' || LEFT(NEW.content, 100) || '"}}'
    );
    
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new messages
DROP TRIGGER IF EXISTS trigger_new_message_notification ON public.messages;
CREATE TRIGGER trigger_new_message_notification
  AFTER INSERT ON public.messages
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_message_notification();

-- Create function to handle new match notifications
CREATE OR REPLACE FUNCTION public.handle_new_match_notification()
RETURNS TRIGGER AS $$
BEGIN
  -- Trigger notifications for both users in the match
  PERFORM public.supabase.functions.invoke(
    'notification-triggers',
    '{"userId": "' || NEW.user1_id || '", "triggerType": "new_match", "context": {"fromUserId": "' || NEW.user2_id || '", "matchId": "' || NEW.id || '"}}'
  );
  
  PERFORM public.supabase.functions.invoke(
    'notification-triggers',
    '{"userId": "' || NEW.user2_id || '", "triggerType": "new_match", "context": {"fromUserId": "' || NEW.user1_id || '", "matchId": "' || NEW.id || '"}}'
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create trigger for new matches
DROP TRIGGER IF EXISTS trigger_new_match_notification ON public.matches;
CREATE TRIGGER trigger_new_match_notification
  AFTER INSERT ON public.matches
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_match_notification();

-- Create a function to send daily summary notifications (to be called by cron)
CREATE OR REPLACE FUNCTION public.send_daily_summary_notifications()
RETURNS void AS $$
DECLARE
  user_record RECORD;
BEGIN
  -- Send daily summaries to active users
  FOR user_record IN 
    SELECT user_id 
    FROM public.profiles 
    WHERE last_active > (now() - interval '7 days')
    AND is_verified = true
  LOOP
    -- Trigger daily summary notification
    PERFORM public.supabase.functions.invoke(
      'notification-triggers',
      '{"userId": "' || user_record.user_id || '", "triggerType": "daily_summary", "context": {}}'
    );
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Create a function to send re-engagement notifications
CREATE OR REPLACE FUNCTION public.send_reengagement_notifications()
RETURNS void AS $$
DECLARE
  user_record RECORD;
BEGIN
  -- Send re-engagement notifications to users inactive for 3+ days
  FOR user_record IN 
    SELECT user_id 
    FROM public.profiles 
    WHERE last_active < (now() - interval '3 days')
    AND last_active > (now() - interval '14 days') -- Don't spam users who've been gone too long
    AND is_verified = true
  LOOP
    -- Check if we haven't sent a re-engagement notification in the last 7 days
    IF NOT EXISTS (
      SELECT 1 FROM public.notifications
      WHERE user_id = user_record.user_id
      AND type = 're_engagement'
      AND created_at > (now() - interval '7 days')
    ) THEN
      -- Trigger re-engagement notification
      PERFORM public.supabase.functions.invoke(
        'notification-triggers',
        '{"userId": "' || user_record.user_id || '", "triggerType": "re_engagement", "context": {}}'
      );
    END IF;
  END LOOP;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;