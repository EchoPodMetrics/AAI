-- Disable captcha verification for authentication
-- This resolves the "no captcha response (captcha_token) found in request" error
UPDATE auth.config SET enable_captcha = false WHERE id = 1;