-- Insert sample subscription plans
INSERT INTO public.subscription_plans (name, description, total_monthly_price, features, is_active) VALUES
('Free', 'Perfect for exploring AmorifyAI', 0, '["Basic profile creation", "Limited daily matches (5)", "Basic messaging", "Standard support"]', true),
('Pay-As-You-Go', 'Flexible AI assistance when you need it', 0, '["$1 per AI request", "All AI personalities", "Unlimited profile assistance", "Premium support"]', true),
('Essential Concierge', 'Your personal dating companion', 1500, '["20 daily AI requests", "Dating concierge access", "Profile optimization", "Match analysis", "Communication coaching"]', true),
('Premium Concierge', 'Enhanced relationship intelligence', 3500, '["100 daily AI requests", "Advanced matching algorithms", "Personality analysis", "Date planning assistance", "24/7 concierge support", "Visual preference analysis"]', true),
('Elite Concierge', 'Premium dating experience', 7500, '["300 daily AI requests", "Elite matchmaking", "Personal relationship coach", "Advanced compatibility analysis", "Priority support", "Custom personality training"]', true),
('Platinum Concierge', 'Ultimate relationship mastery', 15000, '["1000 daily AI requests", "Personal relationship strategist", "Unlimited everything", "White-glove service", "Custom AI development", "Executive support"]', true)
ON CONFLICT (name) DO NOTHING;

-- Insert sample concierge personalities
INSERT INTO public.concierge_personalities (name, description, personality_type, communication_style, traits, avatar_emoji, price, is_active, service_type) VALUES
('The Wingman', 'Your confident dating coach who knows how to get results', 'Dating Coach', 'Direct and encouraging', '["confident", "strategic", "results-oriented", "supportive"]', '😎', 199, true, 'dating_coach'),
('The Romantic', 'A hopeless romantic who believes in fairy tale love', 'Dating Coach', 'Warm and dreamy', '["romantic", "empathetic", "optimistic", "creative"]', '💕', 199, true, 'dating_coach'),
('The Strategist', 'Analytical and data-driven approach to relationships', 'Dating Coach', 'Logical and systematic', '["analytical", "organized", "methodical", "insightful"]', '🧠', 199, true, 'dating_coach'),
('The Bestie', 'Your supportive friend who always has your back', 'Life Coach', 'Friendly and supportive', '["supportive", "loyal", "understanding", "encouraging"]', '👭', 199, true, 'personal_assistant'),
('The Guru', 'Wise mentor with deep life experience', 'Life Coach', 'Wise and philosophical', '["wise", "patient", "insightful", "calm"]', '🧘', 199, true, 'personal_assistant'),
('The Motivator', 'High-energy coach who pushes you to excel', 'Life Coach', 'Energetic and motivating', '["energetic", "motivating", "ambitious", "inspiring"]', '🚀', 199, true, 'personal_assistant')
ON CONFLICT (name) DO NOTHING;