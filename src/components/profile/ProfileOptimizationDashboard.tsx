import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useProfileOptimization, type ProfileAnalysis } from "@/hooks/useProfileOptimization";
import { 
  Target, 
  TrendingUp, 
  Camera, 
  FileText, 
  Heart,
  CheckCircle,
  AlertCircle,
  Lightbulb,
  Zap,
  Users,
  Eye
} from "lucide-react";

export default function ProfileOptimizationDashboard() {
  const [activeTab, setActiveTab] = useState("analysis");
  
  const { 
    loading, 
    analysis, 
    analytics, 
    tips,
    analyzeProfile, 
    getProfileAnalytics, 
    getOptimizationTips,
    getOptimizationScore,
    getScoreColor,
    getScoreLabel,
    getPriorityImprovements,
    getMatchBoostPotential
  } = useProfileOptimization();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await Promise.all([
      analyzeProfile(),
      getProfileAnalytics(),
      getOptimizationTips()
    ]);
  };

  const ScoreCard = ({ 
    title, 
    score, 
    maxScore, 
    icon: Icon, 
    description 
  }: { 
    title: string; 
    score: number; 
    maxScore: number; 
    icon: any; 
    description: string;
  }) => (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <Icon className="h-8 w-8 text-primary" />
            <div>
              <h3 className="font-semibold">{title}</h3>
              <p className="text-sm text-muted-foreground">{description}</p>
            </div>
          </div>
          <div className="text-right">
            <div className={`text-2xl font-bold ${getScoreColor(score)}`}>
              {score}%
            </div>
            <div className="text-xs text-muted-foreground">
              {getScoreLabel(score)}
            </div>
          </div>
        </div>
        <Progress value={score} className="h-2" />
      </CardContent>
    </Card>
  );

  const ImprovementCard = ({ 
    improvement, 
    priority 
  }: { 
    improvement: string; 
    priority: 'high' | 'medium' | 'low';
  }) => {
    const priorityColors = {
      high: 'border-red-200 bg-red-50 dark:bg-red-950',
      medium: 'border-yellow-200 bg-yellow-50 dark:bg-yellow-950',
      low: 'border-blue-200 bg-blue-50 dark:bg-blue-950'
    };
    
    const priorityIcons = {
      high: AlertCircle,
      medium: Target,
      low: Lightbulb
    };
    
    const Icon = priorityIcons[priority];
    
    return (
      <div className={`p-4 border rounded-lg ${priorityColors[priority]}`}>
        <div className="flex items-start space-x-3">
          <Icon className="h-5 w-5 mt-0.5" />
          <div className="flex-1">
            <p className="text-sm font-medium">{improvement}</p>
            <Badge variant="outline" className="mt-2 capitalize">
              {priority} Priority
            </Badge>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold">Profile Optimization</h1>
          <p className="text-muted-foreground">
            Improve your profile to get more matches and better connections
          </p>
        </div>
        
        <Button 
          onClick={() => analyzeProfile()}
          disabled={loading}
          className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
        >
          <Zap className="w-4 h-4 mr-2" />
          Analyze Profile
        </Button>
      </div>

      {/* Score Overview */}
      {analysis && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <ScoreCard
            title="Profile Completeness"
            score={analysis.completion_score}
            maxScore={100}
            icon={CheckCircle}
            description="How complete your profile is"
          />
          <ScoreCard
            title="Profile Strength"
            score={analysis.strength_score}
            maxScore={100}
            icon={Target}
            description="Quality of your profile content"
          />
          <ScoreCard
            title="Overall Score"
            score={analysis.overall_score}
            maxScore={100}
            icon={TrendingUp}
            description="Combined optimization score"
          />
        </div>
      )}

      {/* Match Boost Potential */}
      {analysis && getMatchBoostPotential(analysis) > 0 && (
        <Card className="border-green-200 bg-green-50 dark:bg-green-950">
          <CardContent className="p-6">
            <div className="flex items-center space-x-4">
              <div className="p-3 bg-green-100 dark:bg-green-900 rounded-full">
                <Heart className="h-6 w-6 text-green-600" />
              </div>
              <div>
                <h3 className="font-semibold text-green-900 dark:text-green-100">
                  Potential Match Boost
                </h3>
                <p className="text-green-800 dark:text-green-200">
                  Optimizing your profile could increase matches by up to{" "}
                  <span className="font-bold">{getMatchBoostPotential(analysis)}%</span>
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="analysis">Analysis</TabsTrigger>
          <TabsTrigger value="improvements">Improvements</TabsTrigger>
          <TabsTrigger value="tips">Tips</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="analysis" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Strengths */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <CheckCircle className="w-5 h-5 mr-2 text-green-500" />
                  Profile Strengths
                </CardTitle>
              </CardHeader>
              <CardContent>
                {analysis?.strengths && analysis.strengths.length > 0 ? (
                  <div className="space-y-3">
                    {analysis.strengths.map((strength, index) => (
                      <div key={index} className="flex items-center space-x-3">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        <span className="text-sm">{strength}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">Analyzing your profile strengths...</p>
                )}
              </CardContent>
            </Card>

            {/* AI Insights */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Lightbulb className="w-5 h-5 mr-2 text-yellow-500" />
                  AI Personality Assessment
                </CardTitle>
              </CardHeader>
              <CardContent>
                {analysis?.ai_insights?.personality_assessment ? (
                  <p className="text-sm leading-relaxed">
                    {analysis.ai_insights.personality_assessment}
                  </p>
                ) : (
                  <p className="text-muted-foreground">
                    Complete your profile analysis to get AI insights
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="improvements" className="mt-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Priority Improvements</h3>
              <Badge variant="secondary">
                {analysis?.improvements?.length || 0} suggestions
              </Badge>
            </div>
            
            {analysis?.improvements && analysis.improvements.length > 0 ? (
              <div className="space-y-4">
                {getPriorityImprovements(analysis).map((improvement, index) => (
                  <ImprovementCard 
                    key={index}
                    improvement={improvement} 
                    priority="high"
                  />
                ))}
                
                {analysis.improvements
                  .filter(imp => !getPriorityImprovements(analysis).includes(imp))
                  .map((improvement, index) => (
                    <ImprovementCard 
                      key={`other-${index}`}
                      improvement={improvement} 
                      priority="medium"
                    />
                  ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <CheckCircle className="w-16 h-16 mx-auto text-green-500 mb-4" />
                <h3 className="text-lg font-semibold mb-2">Profile Looks Great!</h3>
                <p className="text-muted-foreground">
                  No major improvements needed. Your profile is well optimized.
                </p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="tips" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Photo Tips */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Camera className="w-5 h-5 mr-2" />
                  Photo Tips
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {tips?.photo_tips?.map((tip, index) => (
                    <div key={index} className="flex items-start space-x-2">
                      <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2" />
                      <p className="text-sm">{tip}</p>
                    </div>
                  )) || <p className="text-muted-foreground">Loading tips...</p>}
                </div>
              </CardContent>
            </Card>

            {/* Bio Tips */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="w-5 h-5 mr-2" />
                  Bio Tips
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {tips?.bio_tips?.map((tip, index) => (
                    <div key={index} className="flex items-start space-x-2">
                      <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2" />
                      <p className="text-sm">{tip}</p>
                    </div>
                  )) || <p className="text-muted-foreground">Loading tips...</p>}
                </div>
              </CardContent>
            </Card>

            {/* Matching Tips */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Heart className="w-5 h-5 mr-2" />
                  Matching Tips
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {tips?.matching_tips?.map((tip, index) => (
                    <div key={index} className="flex items-start space-x-2">
                      <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2" />
                      <p className="text-sm">{tip}</p>
                    </div>
                  )) || <p className="text-muted-foreground">Loading tips...</p>}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Profile Views */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Eye className="w-5 h-5 mr-2" />
                  Profile Views (30 days)
                </CardTitle>
              </CardHeader>
              <CardContent>
                {analytics ? (
                  <div className="space-y-4">
                    <div className="text-3xl font-bold">
                      {analytics.profile_views.total}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {analytics.profile_views.daily_average} per day average
                    </div>
                    <div className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${
                        analytics.profile_views.trend === 'increasing' ? 'bg-green-500' :
                        analytics.profile_views.trend === 'decreasing' ? 'bg-red-500' :
                        'bg-gray-500'
                      }`} />
                      <span className="text-sm capitalize">
                        {analytics.profile_views.trend} trend
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground">Loading analytics...</p>
                )}
              </CardContent>
            </Card>

            {/* Match Performance */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Match Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                {analytics ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-2xl font-bold">
                          {analytics.match_performance.total_matches}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Total Matches
                        </div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-green-600">
                          {analytics.match_performance.success_rate}%
                        </div>
                        <div className="text-xs text-muted-foreground">
                          Success Rate
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Likes Given</span>
                        <span>{analytics.match_performance.likes_given}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Matches Received</span>
                        <span>{analytics.match_performance.matches_received}</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-muted-foreground">Loading performance data...</p>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}