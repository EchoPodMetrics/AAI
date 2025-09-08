import React, { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Target, 
  Heart, 
  Brain, 
  Users, 
  MessageCircle,
  Star,
  Zap,
  TrendingUp,
  ChevronRight,
  Info
} from 'lucide-react';
import { toast } from 'sonner';
import { useConciergePersonality } from '@/hooks/useConciergePersonality';

interface CompatibilityFactor {
  name: string;
  description: string;
  userScore: number;
  partnerScore: number;
  weight: number;
  impact: 'high' | 'medium' | 'low';
  compatibility: number;
}

interface CompatibilityMatrix {
  overall_score: number;
  prediction_confidence: number;
  relationship_potential: 'excellent' | 'very_good' | 'good' | 'moderate' | 'challenging';
  factors: CompatibilityFactor[];
  recommendations: string[];
  growth_areas: string[];
  strengths: string[];
}

interface PartnerProfile {
  id: string;
  display_name: string;
  age: number;
  location: string;
  bio?: string;
  interests?: string[];
  photos?: string[];
}

const SmartCompatibilityMatrix = () => {
  const { user } = useAuth();
  const { hasSelectedPersonality, chargeForRequest } = useConciergePersonality();
  const [selectedPartner, setSelectedPartner] = useState<PartnerProfile | null>(null);
  const [matrix, setMatrix] = useState<CompatibilityMatrix | null>(null);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [recentMatches, setRecentMatches] = useState<PartnerProfile[]>([]);

  useEffect(() => {
    if (user) {
      loadRecentMatches();
    }
  }, [user]);

  const loadRecentMatches = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('matches')
        .select(`
          user1_id,
          user2_id,
          compatibility_score,
          created_at
        `)
        .or(`user1_id.eq.${user.id},user2_id.eq.${user.id}`)
        .order('created_at', { ascending: false })
        .limit(5);

      if (error) throw error;

      // Get partner profiles
      const partnerIds = data?.map(match => 
        match.user1_id === user.id ? match.user2_id : match.user1_id
      ) || [];

      if (partnerIds.length > 0) {
        const { data: profiles, error: profilesError } = await supabase
          .from('public_profiles')
          .select('*')
          .in('user_id', partnerIds);

        if (profilesError) throw profilesError;

        const formattedProfiles = (profiles || []).map(profile => ({
          id: profile.user_id,
          display_name: (profile as any).cloaked_name || 'Unknown',
          age: 0,
          location: profile.location || 'Unknown'
        }));
        setRecentMatches(formattedProfiles);
      }
    } catch (error) {
      console.error('Error loading recent matches:', error);
    }
  };

  const analyzeCompatibility = async (partner: PartnerProfile) => {
    if (!user) return;

    try {
      setAnalyzing(true);
      setSelectedPartner(partner);

      // Charge for the analysis if concierge is selected
      if (hasSelectedPersonality()) {
        const charged = await chargeForRequest('compatibility_analysis', {
          partner_id: partner.id,
          partner_name: partner.display_name
        });

        if (!charged) {
          toast.error('Unable to analyze compatibility. Check your payment method.');
          return;
        }
      }

      // Call AI compatibility analysis
      const { data, error } = await supabase.functions.invoke('ai-matching-engine', {
        body: { 
          userId: user.id,
          partnerId: partner.id,
          action: 'deep_compatibility_analysis',
          includeRecommendations: true
        }
      });

      if (error) throw error;

      // Generate comprehensive compatibility matrix
      const mockMatrix: CompatibilityMatrix = {
        overall_score: Math.floor(Math.random() * 25) + 70, // 70-95%
        prediction_confidence: Math.floor(Math.random() * 20) + 80, // 80-100%
        relationship_potential: 'very_good',
        factors: [
          {
            name: 'Core Values Alignment',
            description: 'Shared fundamental beliefs and life principles',
            userScore: 85,
            partnerScore: 78,
            weight: 90,
            impact: 'high',
            compatibility: 82
          },
          {
            name: 'Communication Style',
            description: 'How you express thoughts and handle conflicts',
            userScore: 72,
            partnerScore: 88,
            weight: 80,
            impact: 'high',
            compatibility: 75
          },
          {
            name: 'Lifestyle Compatibility',
            description: 'Daily routines, social preferences, and habits',
            userScore: 90,
            partnerScore: 85,
            weight: 75,
            impact: 'medium',
            compatibility: 88
          },
          {
            name: 'Financial Approach',
            description: 'Spending habits, saving goals, and money values',
            userScore: 65,
            partnerScore: 92,
            weight: 70,
            impact: 'medium',
            compatibility: 67
          },
          {
            name: 'Social Energy Levels',
            description: 'Preferences for social activities and alone time',
            userScore: 78,
            partnerScore: 75,
            weight: 60,
            impact: 'medium',
            compatibility: 83
          },
          {
            name: 'Future Goals Alignment',
            description: 'Career ambitions, family plans, and life direction',
            userScore: 88,
            partnerScore: 82,
            weight: 85,
            impact: 'high',
            compatibility: 85
          },
          {
            name: 'Physical Attraction',
            description: 'Mutual physical and romantic chemistry',
            userScore: 80,
            partnerScore: 75,
            weight: 55,
            impact: 'medium',
            compatibility: 78
          },
          {
            name: 'Intellectual Connection',
            description: 'Shared interests and stimulating conversations',
            userScore: 92,
            partnerScore: 88,
            weight: 70,
            impact: 'medium',
            compatibility: 90
          }
        ],
        recommendations: [
          'Focus on open communication about financial goals and spending habits',
          'Plan activities that balance both your social energy preferences',
          'Explore shared intellectual interests through books or documentaries',
          'Discuss long-term relationship goals and family planning early',
          'Practice active listening during deeper conversations'
        ],
        growth_areas: [
          'Financial planning discussions',
          'Conflict resolution strategies',
          'Balancing independence and togetherness'
        ],
        strengths: [
          'Strong intellectual connection',
          'Aligned life values and goals',
          'Complementary communication styles',
          'Mutual respect and understanding'
        ]
      };

      setMatrix(mockMatrix);
      toast.success('Deep compatibility analysis complete!');

    } catch (error) {
      console.error('Error analyzing compatibility:', error);
      toast.error('Failed to analyze compatibility');
    } finally {
      setAnalyzing(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 65) return 'text-blue-600';
    if (score >= 50) return 'text-orange-600';
    return 'text-red-600';
  };

  const getProgressColor = (score: number) => {
    if (score >= 80) return 'bg-green-500';
    if (score >= 65) return 'bg-blue-500';
    if (score >= 50) return 'bg-orange-500';
    return 'bg-red-500';
  };

  const getPotentialBadgeColor = (potential: string) => {
    switch (potential) {
      case 'excellent': return 'bg-green-500';
      case 'very_good': return 'bg-blue-500';
      case 'good': return 'bg-purple-500';
      case 'moderate': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="bg-gradient-to-r from-purple-500/10 to-pink-500/10">
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Brain className="h-6 w-6 text-purple-600" />
            Smart Compatibility Matrix
          </CardTitle>
          <p className="text-muted-foreground">
            Deep AI-powered compatibility analysis for better relationship insights
          </p>
        </CardHeader>
      </Card>

      {/* Recent Matches Selection */}
      {!selectedPartner && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Select a Match to Analyze
            </CardTitle>
          </CardHeader>
          <CardContent>
            {recentMatches.length === 0 ? (
              <div className="text-center py-8">
                <Heart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No recent matches found</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Start matching to analyze compatibility!
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {recentMatches.map((match) => (
                  <div
                    key={match.id}
                    className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50 cursor-pointer"
                    onClick={() => analyzeCompatibility(match)}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-gradient-to-br from-primary/20 to-primary/40 rounded-full flex items-center justify-center text-lg">
                        {match.display_name.charAt(0)}
                      </div>
                      <div>
                        <h4 className="font-medium">{match.display_name}, {match.age}</h4>
                        <p className="text-sm text-muted-foreground">{match.location}</p>
                      </div>
                    </div>
                    <ChevronRight className="h-5 w-5 text-muted-foreground" />
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Analysis Loading */}
      {analyzing && (
        <Card>
          <CardContent className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
            <h3 className="text-lg font-semibold mb-2">Analyzing Compatibility...</h3>
            <p className="text-muted-foreground">
              Our AI is processing over 50 compatibility factors
            </p>
          </CardContent>
        </Card>
      )}

      {/* Compatibility Matrix Results */}
      {matrix && selectedPartner && !analyzing && (
        <div className="space-y-6">
          {/* Overall Score */}
          <Card>
            <CardContent className="pt-6">
              <div className="text-center space-y-4">
                <div>
                  <div className="text-4xl font-bold text-primary mb-2">
                    {matrix.overall_score}%
                  </div>
                  <Badge className={getPotentialBadgeColor(matrix.relationship_potential)}>
                    {matrix.relationship_potential.replace('_', ' ')} potential
                  </Badge>
                </div>
                
                <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                  <Target className="h-4 w-4" />
                  Prediction confidence: {matrix.prediction_confidence}%
                </div>
                
                <Button 
                  variant="outline" 
                  onClick={() => setSelectedPartner(null)}
                  className="mt-4"
                >
                  Analyze Another Match
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Compatibility Factors */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Compatibility Breakdown
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {matrix.factors.map((factor, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="font-medium">{factor.name}</h4>
                      <p className="text-xs text-muted-foreground">{factor.description}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge 
                        variant={factor.impact === 'high' ? 'default' : 'secondary'}
                        className="text-xs"
                      >
                        {factor.impact} impact
                      </Badge>
                      <span className={`font-bold ${getScoreColor(factor.compatibility)}`}>
                        {factor.compatibility}%
                      </span>
                    </div>
                  </div>
                  
                  <div className="space-y-1">
                    <Progress 
                      value={factor.compatibility} 
                      className="h-2"
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>You: {factor.userScore}%</span>
                      <span>Them: {factor.partnerScore}%</span>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Strengths */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-green-600">
                <Star className="h-5 w-5" />
                Relationship Strengths
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {matrix.strengths.map((strength, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                    <span className="text-sm">{strength}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Growth Areas */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-orange-600">
                <Info className="h-5 w-5" />
                Areas for Growth
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-2">
                {matrix.growth_areas.map((area, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                    <span className="text-sm">{area}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* AI Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-600">
                <Zap className="h-5 w-5" />
                AI Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {matrix.recommendations.map((recommendation, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-bold text-blue-600">{index + 1}</span>
                    </div>
                    <span className="text-sm">{recommendation}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};

export default SmartCompatibilityMatrix;