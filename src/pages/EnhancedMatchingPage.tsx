import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Brain, 
  Target, 
  Users, 
  TrendingUp,
  Settings,
  Zap,
  Heart,
  MessageCircle,
  RefreshCw
} from 'lucide-react';
import NavigationHeader from '@/components/NavigationHeader';
import EnhancedMatchingSystem from '@/components/EnhancedMatchingSystem';
import AdvancedMatchingEngine from '@/components/AdvancedMatchingEngine';
import SmartCompatibilityMatrix from '@/components/SmartCompatibilityMatrix';
import { useConciergePersonality } from '@/hooks/useConciergePersonality';
import { useNavigate } from 'react-router-dom';

const EnhancedMatchingHub = () => {
  const { hasSelectedPersonality } = useConciergePersonality();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('smart-matching');

  const features = [
    {
      id: 'smart-matching',
      title: 'Smart Matching',
      description: 'AI-powered match discovery with quality scoring',
      icon: Heart,
      available: true,
      premium: false
    },
    {
      id: 'algorithm-tuning',
      title: 'Algorithm Tuning',
      description: 'Customize matching preferences and weights',
      icon: Settings,
      available: true,
      premium: true
    },
    {
      id: 'compatibility-matrix',
      title: 'Compatibility Analysis',
      description: 'Deep relationship compatibility insights',
      icon: Brain,
      available: true,
      premium: true
    },
    {
      id: 'match-insights',
      title: 'Match Insights',
      description: 'Performance analytics and optimization',
      icon: TrendingUp,
      available: true,
      premium: true
    }
  ];

  const MatchInsightsComponent = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5" />
          Match Performance Insights
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-primary">87%</div>
            <div className="text-sm text-muted-foreground">Algorithm Accuracy</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">23%</div>
            <div className="text-sm text-muted-foreground">Match Success Rate</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">156</div>
            <div className="text-sm text-muted-foreground">Profiles Analyzed</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">92%</div>
            <div className="text-sm text-muted-foreground">User Satisfaction</div>
          </div>
        </div>

        <div className="space-y-3">
          <h4 className="font-medium">Recent Improvements</h4>
          <div className="space-y-2">
            {[
              'Personality weight optimization increased match quality by 15%',
              'Location preferences expanded to improve match volume',
              'Communication style matching enhanced by 12%'
            ].map((improvement, index) => (
              <div key={index} className="flex items-start gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                <span className="text-sm text-muted-foreground">{improvement}</span>
              </div>
            ))}
          </div>
        </div>

        <Button className="w-full" variant="outline">
          <RefreshCw className="h-4 w-4 mr-2" />
          Update Analytics
        </Button>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
      <NavigationHeader title="Enhanced Matching" />
      
      <main className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <Card className="mb-6 bg-gradient-to-r from-blue-500/10 to-purple-500/10">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-3 text-2xl">
              <Brain className="h-6 w-6 text-blue-600" />
              Enhanced Matching System
            </CardTitle>
            <p className="text-muted-foreground">
              AI-powered matching with deep compatibility analysis and personalized insights
            </p>
          </CardHeader>
        </Card>

        {/* Features Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {features.map((feature) => {
            const IconComponent = feature.icon;
            return (
              <Card 
                key={feature.id}
                className={`cursor-pointer transition-all hover:shadow-md ${
                  activeTab === feature.id ? 'ring-2 ring-primary' : ''
                } ${!feature.available ? 'opacity-60' : ''}`}
                onClick={() => feature.available && setActiveTab(feature.id)}
              >
                <CardContent className="p-4 text-center">
                  <div className="flex justify-center mb-2">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      feature.available ? 'bg-primary/10' : 'bg-muted'
                    }`}>
                      <IconComponent className={`h-6 w-6 ${
                        feature.available ? 'text-primary' : 'text-muted-foreground'
                      }`} />
                    </div>
                  </div>
                  <h3 className="font-medium text-sm mb-1">{feature.title}</h3>
                  <p className="text-xs text-muted-foreground mb-2">{feature.description}</p>
                  <div className="flex justify-center gap-1">
                    {feature.premium && (
                      <Badge variant="secondary" className="text-xs">
                        <Zap className="h-2 w-2 mr-1" />
                        Premium
                      </Badge>
                    )}
                    {!feature.available && (
                      <Badge variant="outline" className="text-xs">
                        Soon
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="smart-matching" disabled={!features[0].available}>
              <Heart className="h-4 w-4" />
            </TabsTrigger>
            <TabsTrigger value="algorithm-tuning" disabled={!features[1].available}>
              <Settings className="h-4 w-4" />
            </TabsTrigger>
            <TabsTrigger value="compatibility-matrix" disabled={!features[2].available}>
              <Brain className="h-4 w-4" />
            </TabsTrigger>
            <TabsTrigger value="match-insights" disabled={!features[3].available}>
              <TrendingUp className="h-4 w-4" />
            </TabsTrigger>
          </TabsList>

          <TabsContent value="smart-matching" className="mt-6">
            <EnhancedMatchingSystem />
          </TabsContent>

          <TabsContent value="algorithm-tuning" className="mt-6">
            <AdvancedMatchingEngine />
          </TabsContent>

          <TabsContent value="compatibility-matrix" className="mt-6">
            <SmartCompatibilityMatrix />
          </TabsContent>

          <TabsContent value="match-insights" className="mt-6">
            <MatchInsightsComponent />
          </TabsContent>
        </Tabs>

        {/* Prerequisites Message */}
        {!hasSelectedPersonality() && (
          <Card className="mt-6 bg-yellow-50">
            <CardContent className="pt-4">
              <div className="flex items-start gap-3">
                <Zap className="h-5 w-5 text-yellow-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-yellow-900">Enhanced Features Available</h4>
                  <p className="text-sm text-yellow-700 mt-1">
                    Select a concierge personality to unlock advanced matching features like 
                    compatibility analysis, algorithm tuning, and personalized insights.
                  </p>
                  <Button 
                    variant="outline" 
                    className="mt-3"
                    onClick={() => navigate('/personality-selector')}
                  >
                    Select Personality
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Features Overview */}
        <Card className="mt-6 bg-blue-50/50">
          <CardContent className="pt-4">
            <div className="flex items-start gap-3">
              <Users className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-blue-900">Enhanced Matching Features</h4>
                <ul className="text-sm text-blue-700 space-y-1 mt-1">
                  <li>• AI-powered compatibility scoring and analysis</li>
                  <li>• Personalized algorithm tuning based on your preferences</li>
                  <li>• Deep relationship compatibility matrix</li>
                  <li>• Smart match insights and performance analytics</li>
                  <li>• Machine learning from your interaction patterns</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default EnhancedMatchingHub;