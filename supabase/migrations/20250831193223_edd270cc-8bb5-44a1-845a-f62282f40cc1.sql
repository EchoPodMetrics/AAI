-- Set up cron job for enhanced daily match generation
SELECT cron.schedule(
  'enhanced-daily-matches-generation',
  '0 8 * * *', -- Every day at 8 AM
  $$
  SELECT net.http_post(
    url := 'https://nqadaptftvvociylxznw.supabase.co/functions/v1/enhanced-daily-match-generator',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im5xYWRhcHRmdHZ2b2NpeWx4em53Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTY0OTE3NjIsImV4cCI6MjA3MjA2Nzc2Mn0.UEokJvwFj2X-RK93TkTQwFNYfbuVYJn999zA0VXNHG0"}'::jsonb,
    body := '{"automated": true}'::jsonb
  );
  $$
);