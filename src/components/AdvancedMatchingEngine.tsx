import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Brain, 
  Target, 
  TrendingUp, 
  Users, 
  Zap,
  Settings,
  RefreshCw,
  Heart,
  Star,
  ChevronRight
} from 'lucide-react';
import { toast } from 'sonner';

interface MatchingPreferences {
  personality_weights: {
    openness: number;
    conscientiousness: number;
    extraversion: number;
    agreeableness: number;
    neuroticism: number;
  };
  lifestyle_priorities: {
    career_ambition: number;
    family_orientation: number;
    adventure_seeking: number;
    stability_preference: number;
  };
  compatibility_factors: {
    value_alignment: number;
    communication_style: number;
    lifestyle_compatibility: number;
    physical_attraction: number;
    shared_interests: number;
  };
}

interface MatchingInsights {
  total_analyzed: number;
  compatibility_distribution: {
    high: number;
    good: number;
    potential: number;
    low: number;
  };
  algorithm_performance: {
    accuracy_score: number;
    user_satisfaction: number;
    match_success_rate: number;
  };
  personalization_level: number;
}

const AdvancedMatchingEngine = () => {
  const { user } = useAuth();
  const [preferences, setPreferences] = useState<MatchingPreferences | null>(null);
  const [insights, setInsights] = useState<MatchingInsights | null>(null);
  const [loading, setLoading] = useState(true);
  const [isOptimizing, setIsOptimizing] = useState(false);

  useEffect(() => {
    if (user) {
      loadMatchingData();
    }
  }, [user]);

  const loadMatchingData = async () => {
    if (!user) return;

    try {
      setLoading(true);
      
      // Load user's matching preferences
      const { data: userPrefs, error: prefsError } = await supabase
        .from('user_matching_preferences')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (prefsError && prefsError.code !== 'PGRST116') {
        throw prefsError;
      }

      // Generate default preferences if none exist
      const defaultPrefs: MatchingPreferences = {
        personality_weights: {
          openness: 70,
          conscientiousness: 75,
          extraversion: 60,
          agreeableness: 80,
          neuroticism: 40
        },
        lifestyle_priorities: {
          career_ambition: 65,
          family_orientation: 70,
          adventure_seeking: 55,
          stability_preference: 75
        },
        compatibility_factors: {
          value_alignment: 85,
          communication_style: 70,
          lifestyle_compatibility: 75,
          physical_attraction: 60,
          shared_interests: 65
        }
      };

      setPreferences(userPrefs?.personality_compatibility_weights ? 
        (userPrefs.personality_compatibility_weights as unknown as MatchingPreferences) : 
        defaultPrefs);

      // Generate matching insights
      await generateMatchingInsights();

    } catch (error) {
      console.error('Error loading matching data:', error);
      toast.error('Failed to load matching preferences');
    } finally {
      setLoading(false);
    }
  };

  const generateMatchingInsights = async () => {
    try {
      // Call AI matching engine for insights
      const { data, error } = await supabase.functions.invoke('ai-matching-engine', {
        body: { 
          userId: user?.id,
          action: 'analyze_performance',
          includePredictions: true
        }
      });

      if (error) throw error;

      const mockInsights: MatchingInsights = {
        total_analyzed: data?.totalAnalyzed || 247,
        compatibility_distribution: {
          high: data?.distribution?.high || 18,
          good: data?.distribution?.good || 45,
          potential: data?.distribution?.potential || 32,
          low: data?.distribution?.low || 5
        },
        algorithm_performance: {
          accuracy_score: data?.performance?.accuracy || 87,
          user_satisfaction: data?.performance?.satisfaction || 92,
          match_success_rate: data?.performance?.successRate || 23
        },
        personalization_level: data?.personalization || 78
      };

      setInsights(mockInsights);
    } catch (error) {
      console.error('Error generating insights:', error);
    }
  };

  const optimizeAlgorithm = async () => {
    if (!user) return;

    try {
      setIsOptimizing(true);
      
      // Call algorithm optimization function
      const { data, error } = await supabase.functions.invoke('ai-matching-engine', {
        body: { 
          userId: user.id,
          action: 'optimize_algorithm',
          currentPreferences: preferences
        }
      });

      if (error) throw error;

      toast.success('Algorithm optimized! Your matches will improve over the next 24 hours.');
      await generateMatchingInsights();
      
    } catch (error) {
      console.error('Error optimizing algorithm:', error);
      toast.error('Failed to optimize algorithm');
    } finally {
      setIsOptimizing(false);
    }
  };

  const updatePreferenceWeight = (category: keyof MatchingPreferences, key: string, value: number) => {
    if (!preferences) return;
    
    setPreferences(prev => ({
      ...prev!,
      [category]: {
        ...prev![category],
        [key]: value
      }
    }));
  };

  const savePreferences = async () => {
    if (!user || !preferences) return;

    try {
      const { error } = await supabase
        .from('user_matching_preferences')
        .upsert({
          user_id: user.id,
          personality_compatibility_weights: preferences as any,
          updated_at: new Date().toISOString()
        });

      if (error) throw error;

      toast.success('Matching preferences saved successfully!');
      await generateMatchingInsights();
    } catch (error) {
      console.error('Error saving preferences:', error);
      toast.error('Failed to save preferences');
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse space-y-4">
          {[...Array(3)].map((_, i) => (
            <Card key={i}>
              <CardContent className="h-32 bg-muted/50" />
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-primary/5 to-primary/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Brain className="h-6 w-6 text-primary" />
            Advanced Matching Engine
          </CardTitle>
          <p className="text-muted-foreground">
            Fine-tune your compatibility algorithm for better matches
          </p>
        </CardHeader>
      </Card>

      {/* Performance Insights */}
      {insights && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Algorithm Performance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">{insights.total_analyzed}</div>
                <div className="text-sm text-muted-foreground">Profiles Analyzed</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{insights.algorithm_performance.accuracy_score}%</div>
                <div className="text-sm text-muted-foreground">Accuracy Score</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{insights.algorithm_performance.user_satisfaction}%</div>
                <div className="text-sm text-muted-foreground">User Satisfaction</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">{insights.algorithm_performance.match_success_rate}%</div>
                <div className="text-sm text-muted-foreground">Match Success Rate</div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Personalization Level</span>
                <span className="text-sm font-bold">{insights.personalization_level}%</span>
              </div>
              <Progress value={insights.personalization_level} className="h-2" />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-4">
              <div className="text-center p-2 bg-green-50 rounded-lg">
                <div className="font-semibold text-green-700">{insights.compatibility_distribution.high}</div>
                <div className="text-xs text-green-600">High Match</div>
              </div>
              <div className="text-center p-2 bg-blue-50 rounded-lg">
                <div className="font-semibold text-blue-700">{insights.compatibility_distribution.good}</div>
                <div className="text-xs text-blue-600">Good Match</div>
              </div>
              <div className="text-center p-2 bg-orange-50 rounded-lg">
                <div className="font-semibold text-orange-700">{insights.compatibility_distribution.potential}</div>
                <div className="text-xs text-orange-600">Potential</div>
              </div>
              <div className="text-center p-2 bg-gray-50 rounded-lg">
                <div className="font-semibold text-gray-700">{insights.compatibility_distribution.low}</div>
                <div className="text-xs text-gray-600">Low Match</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Personality Weights */}
      {preferences && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Personality Compatibility Weights
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Adjust how important each personality trait is in your matches
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(preferences.personality_weights).map(([trait, weight]) => (
              <div key={trait} className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium capitalize">
                    {trait.replace('_', ' ')}
                  </label>
                  <span className="text-sm font-bold">{weight}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={weight}
                  onChange={(e) => updatePreferenceWeight('personality_weights', trait, parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Lifestyle Priorities */}
      {preferences && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5" />
              Lifestyle Priorities
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Define what matters most in your ideal partner's lifestyle
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(preferences.lifestyle_priorities).map(([priority, weight]) => (
              <div key={priority} className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium capitalize">
                    {priority.replace('_', ' ')}
                  </label>
                  <span className="text-sm font-bold">{weight}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={weight}
                  onChange={(e) => updatePreferenceWeight('lifestyle_priorities', priority, parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Compatibility Factors */}
      {preferences && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="h-5 w-5" />
              Compatibility Factors
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              Weight the importance of different compatibility aspects
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            {Object.entries(preferences.compatibility_factors).map(([factor, weight]) => (
              <div key={factor} className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium capitalize">
                    {factor.replace('_', ' ')}
                  </label>
                  <span className="text-sm font-bold">{weight}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={weight}
                  onChange={(e) => updatePreferenceWeight('compatibility_factors', factor, parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                />
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex gap-4">
        <Button onClick={savePreferences} className="flex-1">
          <Settings className="h-4 w-4 mr-2" />
          Save Preferences
        </Button>
        <Button 
          variant="outline" 
          onClick={optimizeAlgorithm}
          disabled={isOptimizing}
          className="flex-1"
        >
          {isOptimizing ? (
            <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
          ) : (
            <Zap className="h-4 w-4 mr-2" />
          )}
          {isOptimizing ? 'Optimizing...' : 'AI Optimize'}
        </Button>
      </div>

      {/* Tips */}
      <Card className="bg-blue-50/50">
        <CardContent className="pt-4">
          <div className="flex items-start gap-3">
            <Star className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-900">Pro Tips</h4>
              <ul className="text-sm text-blue-700 space-y-1 mt-1">
                <li>• Higher weights mean those factors are more important in matching</li>
                <li>• AI optimization learns from your swipe patterns and feedback</li>
                <li>• Changes take effect within 24 hours for new matches</li>
                <li>• Regular optimization improves match quality over time</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default AdvancedMatchingEngine;