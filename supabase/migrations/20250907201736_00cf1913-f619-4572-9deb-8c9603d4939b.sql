-- Enable leaked password protection for enhanced security
UPDATE auth.config SET enable_leaked_password_check = true;