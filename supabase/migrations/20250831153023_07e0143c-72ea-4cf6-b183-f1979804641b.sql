-- Update personality names to be more generic and inclusive
UPDATE concierge_personalities 
SET name = 'The Wing Person'
WHERE name = 'The Wingman';

UPDATE concierge_personalities 
SET description = 'Direct, supportive with encouraging energy - your dating wing person who has your back'
WHERE name = 'The Wing Person';

-- Update other personalities to be more descriptive of their visual themes
UPDATE concierge_personalities 
SET description = 'Academic approach with thick-rimmed glasses, knows all the research, attachment styles expert, very analytical'
WHERE name = 'The Psychology PhD';

UPDATE concierge_personalities 
SET description = 'No-nonsense approach with hard hat precision, strategic dating campaigns, "failure is not an option" energy'
WHERE name = 'The Brutally Honest';

UPDATE concierge_personalities 
SET description = 'Dark aesthetic with dramatic black makeup, deep emotions, Edgar Allan Poe meets modern romance'
WHERE name = 'The Gothic Romantic';