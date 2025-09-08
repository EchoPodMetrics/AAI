import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BarChart3, TrendingUp, Users, Eye, MessageCircle, Heart } from "lucide-react";
import { useProfileAnalytics } from "@/hooks/useProfileAnalytics";

export default function ProfileAnalysisDashboard() {
  const [activeAnalysis, setActiveAnalysis] = useState<string>("comprehensive");
  const { loading, analysis, metrics, analyzeProfile, getSuccessMetrics } = useProfileAnalytics();

  const sampleProfile = {
    bio: "Adventure seeker who loves hiking, cooking, and good conversations. Looking for someone genuine to explore life with.",
    age: 28,
    interests: ["Hiking", "Cooking", "Travel", "Photography", "Yoga"],
    photoCount: 4,
    photoDescriptions: ["Hiking photo", "Cooking in kitchen", "Travel selfie", "Group photo"],
    verified: true,
    profileType: "Premium"
  };

  const handleAnalyze = async (type: string) => {
    setActiveAnalysis(type);
    await analyzeProfile(sampleProfile, type);
  };

  const handleGetMetrics = async (type: string) => {
    await getSuccessMetrics(type, "30d");
  };

  const analysisTypes = [
    { id: "comprehensive", label: "Full Analysis", icon: BarChart3 },
    { id: "bio_optimization", label: "Bio Optimization", icon: MessageCircle },
    { id: "photo_analysis", label: "Photo Strategy", icon: Eye },
    { id: "attractiveness_score", label: "Attractiveness Score", icon: Heart }
  ];

  const metricTypes = [
    { id: "profile_views", label: "Profile Views", icon: Eye },
    { id: "match_quality", label: "Match Quality", icon: Heart },
    { id: "engagement_stats", label: "Engagement", icon: MessageCircle },
    { id: "profile_optimization", label: "Optimization", icon: TrendingUp }
  ];

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-4">
          Profile Analytics
          <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"> Dashboard</span>
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Get AI-powered insights to optimize your dating profile and track your success metrics.
        </p>
      </div>

      <Tabs defaultValue="analysis" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="analysis">AI Profile Analysis</TabsTrigger>
          <TabsTrigger value="metrics">Success Metrics</TabsTrigger>
        </TabsList>

        <TabsContent value="analysis" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Choose Analysis Type</CardTitle>
              <CardDescription>
                Select the type of analysis you want to perform on your profile
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                {analysisTypes.map((type) => {
                  const Icon = type.icon;
                  return (
                    <Button
                      key={type.id}
                      variant={activeAnalysis === type.id ? "default" : "outline"}
                      onClick={() => handleAnalyze(type.id)}
                      disabled={loading}
                      className="h-auto p-4 flex flex-col items-center gap-2"
                    >
                      <Icon className="h-5 w-5" />
                      <span className="text-sm font-medium">{type.label}</span>
                    </Button>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {analysis && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Analysis Results
                  <Badge variant="secondary">{analysis.analysisType}</Badge>
                </CardTitle>
                <CardDescription>
                  Generated on {new Date(analysis.timestamp).toLocaleString()}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none">
                  <pre className="whitespace-pre-wrap text-sm bg-muted p-4 rounded-lg">
                    {analysis.analysis}
                  </pre>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="metrics" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {metricTypes.map((type) => {
              const Icon = type.icon;
              return (
                <Card key={type.id} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardHeader className="pb-3">
                    <CardTitle className="flex items-center justify-between text-base">
                      {type.label}
                      <Icon className="h-4 w-4 text-primary" />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button 
                      onClick={() => handleGetMetrics(type.id)}
                      disabled={loading}
                      variant="outline"
                      size="sm"
                      className="w-full"
                    >
                      View Metrics
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {metrics && (
            <div className="grid gap-6 md:grid-cols-2">
              <Card>
                <CardHeader>
                  <CardTitle>Current Metrics</CardTitle>
                  <CardDescription>
                    {metrics.metricType} for the last {metrics.timeframe}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Object.entries(metrics.metrics).map(([key, value]) => {
                      if (Array.isArray(value)) return null;
                      
                      const isScore = key.toLowerCase().includes('score') || key.toLowerCase().includes('rate');
                      const numericValue = typeof value === 'number' ? value : parseInt(value?.toString() || '0');
                      
                      return (
                        <div key={key} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                            <span className="font-medium">
                              {isScore && typeof value === 'number' ? `${value}%` : value?.toString()}
                            </span>
                          </div>
                          {isScore && (
                            <Progress value={numericValue} className="h-2" />
                          )}
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Trend Analysis</CardTitle>
                  <CardDescription>
                    Performance over the last week
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {metrics.trendData.map((point, index) => (
                      <div key={index} className="flex justify-between items-center">
                        <span className="text-sm text-muted-foreground">
                          {new Date(point.date).toLocaleDateString()}
                        </span>
                        <div className="flex items-center gap-2">
                          <div className="w-20 bg-muted rounded-full h-2">
                            <div 
                              className="bg-primary h-2 rounded-full" 
                              style={{ width: `${Math.min(point.value, 100)}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium w-8">{point.value}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}