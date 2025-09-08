-- Update all personality prices to full dollar amounts
UPDATE concierge_personalities 
SET price = CASE 
  WHEN price < 2.00 THEN 2.00
  WHEN price >= 2.00 AND price < 3.00 THEN 3.00
  WHEN price >= 3.00 AND price < 4.00 THEN 4.00
  WHEN price >= 4.00 THEN 5.00
  ELSE 2.00
END
WHERE is_active = true;