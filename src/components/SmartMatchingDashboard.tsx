import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Heart, 
  X, 
  Star, 
  Brain, 
  Users,
  Target,
  Lightbulb,
  Settings,
  TrendingUp,
  MessageCircle
} from 'lucide-react';
import { useSmartMatching } from '@/hooks/useSmartMatching';
import { useAuth } from '@/hooks/useAuth';

const compatibilityColors = {
  95: 'text-green-600 bg-green-50 border-green-200',
  90: 'text-green-500 bg-green-50 border-green-200', 
  85: 'text-blue-500 bg-blue-50 border-blue-200',
  80: 'text-yellow-600 bg-yellow-50 border-yellow-200',
  70: 'text-orange-500 bg-orange-50 border-orange-200',
  default: 'text-gray-500 bg-gray-50 border-gray-200'
};

export default function SmartMatchingDashboard() {
  const {
    matches,
    loading,
    findMatches,
    analyzeCompatibility,
    analysis,
    recordInteraction,
    updateMatchPreferences
  } = useSmartMatching();
  
  const { user } = useAuth();

  const [selectedMatch, setSelectedMatch] = useState<string | null>(null);
  const [preferences, setPreferences] = useState({
    personality_importance: 50,
    interests_importance: 50,
    lifestyle_importance: 50,
    physical_importance: 50
  });

  useEffect(() => {
    if (user) {
      findMatches('advanced');
    }
  }, [user]);

  const handleMatchSelect = async (matchId: string) => {
    setSelectedMatch(matchId);
    await analyzeCompatibility(matchId);
  };

  const getCompatibilityColor = (score: number) => {
    if (score >= 95) return compatibilityColors[95];
    if (score >= 90) return compatibilityColors[90];
    if (score >= 85) return compatibilityColors[85];
    if (score >= 80) return compatibilityColors[80];
    if (score >= 70) return compatibilityColors[70];
    return compatibilityColors.default;
  };

  const renderMatchCard = (match: any) => (
    <Card 
      key={match.profile?.id || 'unknown'}
      className={`cursor-pointer transition-all hover:shadow-lg ${
        selectedMatch === match.profile?.id ? 'ring-2 ring-primary' : ''
      }`}
      onClick={() => handleMatchSelect(match.profile?.id || 'unknown')}
    >
      <CardContent className="p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/60 rounded-full flex items-center justify-center text-white font-bold">
              {(match.profile?.display_name || 'M').slice(0, 2).toUpperCase()}
            </div>
            <div>
              <h3 className="font-semibold">{match.profile?.display_name || 'Mystery Match'}</h3>
              <p className="text-sm text-muted-foreground">
                AI Generated Match
              </p>
            </div>
          </div>
          <Badge className={`${getCompatibilityColor(match.compatibility_score)} border`}>
            {match.compatibility_score}% Match
          </Badge>
        </div>

        <div className="space-y-2">
          {match.factors && match.factors.length > 0 && (
            <div className="text-sm">
              <span className="font-medium">Key Factors: </span>
              <span className="text-muted-foreground">
                {match.factors.slice(0, 3).join(', ')}
              </span>
            </div>
          )}
          
          <div className="flex gap-2">
            <Button 
              size="sm" 
              onClick={(e) => {
                e.stopPropagation();
                recordInteraction(match.profile?.id || 'unknown', 'like');
              }}
              className="bg-green-500 hover:bg-green-600"
            >
              <Heart className="w-4 h-4 mr-1" />
              Like
            </Button>
            <Button 
              size="sm" 
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                recordInteraction(match.profile?.id || 'unknown', 'pass');
              }}
            >
              <X className="w-4 h-4 mr-1" />
              Pass
            </Button>
            <Button 
              size="sm" 
              variant="outline"
              onClick={(e) => {
                e.stopPropagation();
                // Open conversation
              }}
            >
              <MessageCircle className="w-4 h-4 mr-1" />
              Chat
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Smart Matching</h1>
          <p className="text-muted-foreground">AI-powered compatibility analysis</p>
        </div>
        <Button onClick={() => findMatches('advanced')} disabled={loading}>
          <Brain className="w-4 h-4 mr-2" />
          Find Smart Matches
        </Button>
      </div>

      <Tabs defaultValue="matches" className="space-y-4">
        <TabsList>
          <TabsTrigger value="matches">My Matches</TabsTrigger>
          <TabsTrigger value="daily">Daily Picks</TabsTrigger>
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
          <TabsTrigger value="insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="matches" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {matches.map(renderMatchCard)}
          </div>

          {analysis && selectedMatch && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5" />
                  Compatibility Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold text-primary mb-2">
                      {analysis.compatibility_score}%
                    </div>
                    <p className="text-muted-foreground">Compatibility Score</p>
                  </div>
                  <Separator />
                  <div>
                    <h4 className="font-semibold mb-2">Analysis</h4>
                    <p className="text-sm text-muted-foreground">{analysis.analysis}</p>
                  </div>
                  {analysis.recommendations && analysis.recommendations.length > 0 && (
                    <div>
                      <h4 className="font-semibold mb-2">Recommendations</h4>
                      <ul className="space-y-1">
                        {analysis.recommendations.map((rec, index) => (
                          <li key={index} className="text-sm text-muted-foreground flex items-start gap-2">
                            <span className="text-primary mt-0.5">•</span>
                            {rec}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="daily" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="w-5 h-5" />
                Today's Top Picks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Button onClick={() => findMatches('daily', {}, 5)}>
                  <Star className="w-4 h-4 mr-2" />
                  Get Daily Matches
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="preferences" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Matching Preferences
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {preferences && (
                <>
                  <div>
                    <h3 className="font-semibold mb-4">Importance Weights</h3>
                    <div className="space-y-4">
                      <div>
                        <label className="text-sm font-medium">Personality Compatibility</label>
                        <Slider
                          value={[preferences.personality_importance]}
                          onValueChange={([value]) => {
                            setPreferences(prev => ({ ...prev, personality_importance: value }));
                            updateMatchPreferences({ personality_importance: value });
                          }}
                          max={100}
                          step={1}
                          className="mt-2"
                        />
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium">Shared Interests</label>
                        <Slider
                          value={[preferences.interests_importance]}
                          onValueChange={([value]) => {
                            setPreferences(prev => ({ ...prev, interests_importance: value }));
                            updateMatchPreferences({ interests_importance: value });
                          }}
                          max={100}
                          step={1}
                          className="mt-2"
                        />
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium">Lifestyle Compatibility</label>
                        <Slider
                          value={[preferences.lifestyle_importance]}
                          onValueChange={([value]) => {
                            setPreferences(prev => ({ ...prev, lifestyle_importance: value }));
                            updateMatchPreferences({ lifestyle_importance: value });
                          }}
                          max={100}
                          step={1}
                          className="mt-2"
                        />
                      </div>
                      
                      <div>
                        <label className="text-sm font-medium">Physical Attraction</label>
                        <Slider
                          value={[preferences.physical_importance]}
                          onValueChange={([value]) => {
                            setPreferences(prev => ({ ...prev, physical_importance: value }));
                            updateMatchPreferences({ physical_importance: value });
                          }}
                          max={100}
                          step={1}
                          className="mt-2"
                        />
                      </div>
                    </div>
                  </div>
                </>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insights" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5" />
                  Matching Trends
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Average Compatibility</span>
                    <span className="font-semibold">
                      {matches.length > 0 
                        ? Math.round(matches.reduce((acc, m) => acc + m.compatibility_score, 0) / matches.length)
                        : 0}%
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Matches</span>
                    <span className="font-semibold">{matches.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>High Compatibility (90+%)</span>
                    <span className="font-semibold">
                      {matches.filter(m => m.compatibility_score >= 90).length}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5" />
                  AI Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8 text-muted-foreground">
                  <Lightbulb className="w-12 h-12 mx-auto mb-4 opacity-50" />
                  <p>Select a match to view AI-powered insights and compatibility analysis</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}