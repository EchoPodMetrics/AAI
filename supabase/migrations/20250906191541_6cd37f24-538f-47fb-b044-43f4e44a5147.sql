-- Enable leaked password protection for better security
UPDATE auth.config SET enable_leaked_password_check = true;