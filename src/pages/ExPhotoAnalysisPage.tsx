import React from 'react';
import { ArrowLeft, Brain, TrendingUp, Users, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { useNavigate } from 'react-router-dom';
import NavigationHeader from '@/components/NavigationHeader';
import ExPhotoUpload from '@/components/ExPhotoUpload';
import { useExPhotoAnalysis } from '@/hooks/useExPhotoAnalysis';

const ExPhotoAnalysisPage: React.FC = () => {
  const navigate = useNavigate();
  const { 
    exPhotos, 
    visualPreferences, 
    loading, 
    getAnalysisInsights 
  } = useExPhotoAnalysis();

  const insights = getAnalysisInsights();

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-background to-muted/50">
        <NavigationHeader />
        <div className="container mx-auto px-4 py-8">
          <div className="flex justify-center items-center min-h-[400px]">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/50">
      <NavigationHeader />
      
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={() => navigate(-1)}
            className="flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </Button>
          <div>
            <h1 className="text-3xl font-bold">
              Visual Preference Analysis
            </h1>
            <p className="text-muted-foreground">
              Help our AI understand your visual preferences through your dating history
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Upload Area */}
          <div className="lg:col-span-2">
            <ExPhotoUpload />
          </div>

          {/* Sidebar - Insights */}
          <div className="space-y-6">
            {/* Analysis Progress */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Brain className="w-5 h-5 text-primary" />
                  Analysis Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {insights ? (
                  <>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Photos Analyzed</span>
                        <span>{insights.analyzedPhotos}/{insights.totalPhotos}</span>
                      </div>
                      <Progress 
                        value={insights.totalPhotos > 0 ? (insights.analyzedPhotos / insights.totalPhotos) * 100 : 0} 
                        className="h-2"
                      />
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Analysis Confidence</span>
                        <span>{Math.round(insights.averageConfidence * 100)}%</span>
                      </div>
                      <Progress 
                        value={insights.averageConfidence * 100} 
                        className="h-2"
                      />
                    </div>

                    <div className="pt-4 space-y-2">
                      <div className={`flex items-center gap-2 text-sm ${
                        insights.readyForMatching ? 'text-green-600' : 'text-yellow-600'
                      }`}>
                        <div className={`w-2 h-2 rounded-full ${
                          insights.readyForMatching ? 'bg-green-500' : 'bg-yellow-500'
                        }`} />
                        {insights.readyForMatching 
                          ? 'Ready for enhanced matching' 
                          : 'Upload more photos for better results'
                        }
                      </div>
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Upload your first ex photo to begin analysis
                  </p>
                )}
              </CardContent>
            </Card>

            {/* Benefits */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  How This Helps
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex items-start gap-3">
                  <Users className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">Better Matches</p>
                    <p className="text-xs text-muted-foreground">
                      AI learns your visual preferences for more compatible matches
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Eye className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">Authentic Attraction</p>
                    <p className="text-xs text-muted-foreground">
                      Based on real dating history, not curated photos
                    </p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <Brain className="w-5 h-5 text-primary mt-0.5" />
                  <div>
                    <p className="font-medium text-sm">Smart Analysis</p>
                    <p className="text-xs text-muted-foreground">
                      Understands patterns in facial features, style & type
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Privacy Assurance */}
            <Card className="border-green-200 bg-green-50/50">
              <CardContent className="pt-6">
                <div className="flex items-start gap-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2" />
                  <div>
                    <p className="font-medium text-sm text-green-800">100% Private</p>
                    <p className="text-xs text-green-700">
                      Photos encrypted, never shared, used only for your personal matching algorithm
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Action Buttons */}
            {insights?.readyForMatching && (
              <Card>
                <CardContent className="pt-6">
                  <Button 
                    onClick={() => navigate('/matches')}
                    className="w-full"
                  >
                    View Enhanced Matches
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExPhotoAnalysisPage;