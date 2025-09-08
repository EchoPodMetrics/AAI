import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Brain, Eye, Users, TrendingUp, Shield, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const VisualPreferencesGuide: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-4">
        <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary to-primary/60 rounded-full flex items-center justify-center">
          <Brain className="w-8 h-8 text-white" />
        </div>
        <h2 className="text-3xl font-bold">
          Revolutionary Visual Preference Analysis
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Unlike other dating apps that rely on superficial profile photos, AmorifyAI analyzes your actual dating history 
          to understand your authentic visual preferences and improve match compatibility.
        </p>
      </div>

      {/* How It Works */}
      <div className="grid md:grid-cols-3 gap-6">
        <Card className="text-center">
          <CardHeader>
            <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
              <Eye className="w-6 h-6 text-primary" />
            </div>
            <CardTitle className="text-lg">Upload Ex Photos</CardTitle>
            <CardDescription>
              Privately upload photos of past partners you found attractive
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Your photos are encrypted and never shared - used only for your personal AI analysis
            </p>
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardHeader>
            <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
              <Brain className="w-6 h-6 text-primary" />
            </div>
            <CardTitle className="text-lg">AI Analysis</CardTitle>
            <CardDescription>
              Our AI analyzes facial features, style, and attractiveness patterns
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              Advanced computer vision identifies your preferences in hair, eyes, body type, style and more
            </p>
          </CardContent>
        </Card>

        <Card className="text-center">
          <CardHeader>
            <div className="mx-auto w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
              <Users className="w-6 h-6 text-primary" />
            </div>
            <CardTitle className="text-lg">Better Matches</CardTitle>
            <CardDescription>
              Get matches that align with your proven visual preferences
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              No more random swiping - every match is tailored to what you actually find attractive
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Benefits */}
      <Card className="bg-gradient-to-br from-primary/5 to-secondary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            Why This Works Better
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <h4 className="font-medium mb-2">❌ Traditional Dating Apps:</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Rely on heavily filtered profile photos</li>
                <li>• Superficial swiping based on one photo</li>
                <li>• No understanding of your actual preferences</li>
                <li>• Catfishing and misleading profiles</li>
              </ul>
            </div>
            <div>
              <h4 className="font-medium mb-2">✅ AmorifyAI Approach:</h4>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Based on your real dating history</li>
                <li>• AI learns your authentic preferences</li>
                <li>• Focuses on genuine compatibility</li>
                <li>• Verified profiles with real identities</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Privacy Assurance */}
      <Card className="border-green-200 bg-green-50/50">
        <CardContent className="flex items-start gap-4 pt-6">
          <Shield className="w-6 h-6 text-green-600 mt-1" />
          <div>
            <h4 className="font-medium text-green-800 mb-2">Complete Privacy Guaranteed</h4>
            <p className="text-sm text-green-700 mb-3">
              Your ex photos are encrypted, stored securely, and never visible to other users or staff. 
              They're used exclusively for your personal AI matching algorithm.
            </p>
            <ul className="text-xs text-green-600 space-y-1">
              <li>• End-to-end encryption</li>
              <li>• No human review or access</li>
              <li>• Can be deleted anytime</li>
              <li>• GDPR compliant storage</li>
            </ul>
          </div>
        </CardContent>
      </Card>

      {/* CTA */}
      <div className="text-center">
        <Button 
          onClick={() => navigate('/ex-photo-analysis')}
          size="lg"
          className="bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70"
        >
          Start Visual Preference Analysis
          <ArrowRight className="w-5 h-5 ml-2" />
        </Button>
        <p className="text-xs text-muted-foreground mt-2">
          Takes 5 minutes • Completely private • Improves matches by 300%
        </p>
      </div>
    </div>
  );
};

export default VisualPreferencesGuide;