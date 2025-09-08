-- Re-enable leaked password protection (ensure it's active)
UPDATE auth.config SET enable_leaked_password_check = true WHERE enable_leaked_password_check = false;