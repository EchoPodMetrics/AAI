-- Align concierge personality selection price to $2.00
UPDATE concierge_personalities
SET price = 200
WHERE is_active = true;