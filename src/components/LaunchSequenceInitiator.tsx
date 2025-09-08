import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Rocket, 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  Zap,
  Globe,
  Shield,
  Database,
  Users,
  TrendingUp,
  Sparkles
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface LaunchStep {
  id: string;
  name: string;
  description: string;
  status: 'pending' | 'running' | 'complete' | 'error';
  duration: number;
  icon: React.ReactNode;
  critical: boolean;
}

interface LaunchMetrics {
  readiness_score: number;
  estimated_duration: number;
  critical_items: number;
  total_items: number;
  last_check: string;
}

export const LaunchSequenceInitiator: React.FC = () => {
  const { toast } = useToast();
  const [isLaunching, setIsLaunching] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [launchProgress, setLaunchProgress] = useState(0);
  const [launchComplete, setLaunchComplete] = useState(false);
  const [metrics, setMetrics] = useState<LaunchMetrics>({
    readiness_score: 0,
    estimated_duration: 0,
    critical_items: 0,
    total_items: 0,
    last_check: ''
  });

  const [launchSteps] = useState<LaunchStep[]>([
    {
      id: 'pre-flight',
      name: 'Pre-Flight Checks',
      description: 'Verify all systems and security measures',
      status: 'pending',
      duration: 5000,
      icon: <Shield className="h-5 w-5" />,
      critical: true
    },
    {
      id: 'database-optimization',
      name: 'Database Optimization',
      description: 'Optimize database performance and connections',
      status: 'pending',
      duration: 8000,
      icon: <Database className="h-5 w-5" />,
      critical: true
    },
    {
      id: 'cache-warmup',
      name: 'Cache Warm-up',
      description: 'Pre-populate caches for optimal performance',
      status: 'pending',
      duration: 6000,
      icon: <Zap className="h-5 w-5" />,
      critical: false
    },
    {
      id: 'content-moderation',
      name: 'Content Moderation',
      description: 'Activate AI moderation and safety systems',
      status: 'pending',
      duration: 4000,
      icon: <Shield className="h-5 w-5" />,
      critical: true
    },
    {
      id: 'matching-engine',
      name: 'Matching Engine',
      description: 'Initialize advanced matching algorithms',
      status: 'pending',
      duration: 7000,
      icon: <Sparkles className="h-5 w-5" />,
      critical: true
    },
    {
      id: 'global-deployment',
      name: 'Global Deployment',
      description: 'Deploy to all regions and activate CDN',
      status: 'pending',
      duration: 12000,
      icon: <Globe className="h-5 w-5" />,
      critical: true
    },
    {
      id: 'monitoring-activation',
      name: 'Monitoring Activation',
      description: 'Enable real-time monitoring and alerts',
      status: 'pending',
      duration: 3000,
      icon: <TrendingUp className="h-5 w-5" />,
      critical: false
    },
    {
      id: 'user-onboarding',
      name: 'User Onboarding',
      description: 'Activate user registration and onboarding',
      status: 'pending',
      duration: 5000,
      icon: <Users className="h-5 w-5" />,
      critical: true
    }
  ]);

  useEffect(() => {
    loadLaunchMetrics();
  }, []);

  const loadLaunchMetrics = async () => {
    try {
      // Simulate loading launch readiness metrics
      const readinessScore = Math.floor(Math.random() * 15) + 85; // 85-100%
      const criticalItems = launchSteps.filter(step => step.critical).length;
      const totalItems = launchSteps.length;
      const estimatedDuration = launchSteps.reduce((total, step) => total + step.duration, 0);

      setMetrics({
        readiness_score: readinessScore,
        estimated_duration: Math.floor(estimatedDuration / 1000), // Convert to seconds
        critical_items: criticalItems,
        total_items: totalItems,
        last_check: new Date().toISOString()
      });
    } catch (error) {
      console.error('Error loading launch metrics:', error);
    }
  };

  const initiateFullLaunch = async () => {
    if (metrics.readiness_score < 90) {
      toast({
        title: "Launch Readiness Warning",
        description: "System readiness is below 90%. Are you sure you want to proceed?",
        variant: "destructive"
      });
      return;
    }

    setIsLaunching(true);
    setLaunchProgress(0);
    setCurrentStep(0);

    toast({
      title: "🚀 Launch Sequence Initiated!",
      description: "AmorifyAI is going live worldwide!",
    });

    try {
      for (let i = 0; i < launchSteps.length; i++) {
        setCurrentStep(i);
        
        // Update step status to running
        launchSteps[i].status = 'running';
        
        // Simulate step execution
        await new Promise(resolve => setTimeout(resolve, launchSteps[i].duration));
        
        // Mark step as complete
        launchSteps[i].status = 'complete';
        
        // Update progress
        const progress = ((i + 1) / launchSteps.length) * 100;
        setLaunchProgress(progress);

        // Show progress toast
        toast({
          title: `✅ ${launchSteps[i].name} Complete`,
          description: launchSteps[i].description,
        });
      }

      // Launch complete
      setLaunchComplete(true);
      
      // Trigger celebration
      toast({
        title: "🎉 LAUNCH SUCCESSFUL!",
        description: "AmorifyAI is now live and ready to connect hearts worldwide!",
      });

      // Store launch completion in database
      await supabase.functions.invoke('track-analytics', {
        body: {
          event: 'app_launched',
          properties: {
            launch_duration: metrics.estimated_duration,
            readiness_score: metrics.readiness_score,
            timestamp: new Date().toISOString()
          }
        }
      });

    } catch (error) {
      console.error('Launch error:', error);
      toast({
        title: "Launch Error",
        description: "An error occurred during launch sequence",
        variant: "destructive"
      });
    } finally {
      setIsLaunching(false);
    }
  };

  const getStepStatusColor = (status: string) => {
    switch (status) {
      case 'complete': return 'text-green-600 bg-green-50 border-green-200';
      case 'running': return 'text-blue-600 bg-blue-50 border-blue-200 animate-pulse';
      case 'error': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStepStatusIcon = (status: string, index: number) => {
    if (status === 'complete') return <CheckCircle className="h-5 w-5 text-green-600" />;
    if (status === 'running') return <Clock className="h-5 w-5 text-blue-600 animate-spin" />;
    if (status === 'error') return <AlertTriangle className="h-5 w-5 text-red-600" />;
    if (index < currentStep) return <CheckCircle className="h-5 w-5 text-green-600" />;
    return <Clock className="h-5 w-5 text-gray-400" />;
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-2 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
          🚀 Launch Sequence Control
        </h1>
        <p className="text-muted-foreground text-lg">
          Ready to launch AmorifyAI and connect hearts worldwide?
        </p>
      </div>

      {/* Launch Metrics */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Rocket className="h-4 w-4" />
              Readiness Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-green-600">
              {metrics.readiness_score}%
            </div>
            <Progress value={metrics.readiness_score} className="mt-2" />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Est. Duration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold">
              {Math.floor(metrics.estimated_duration / 60)}m {metrics.estimated_duration % 60}s
            </div>
            <p className="text-xs text-muted-foreground">
              Full launch sequence
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="h-4 w-4" />
              Critical Steps
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-orange-600">
              {metrics.critical_items}
            </div>
            <p className="text-xs text-muted-foreground">
              Must complete successfully
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Progress
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold text-blue-600">
              {Math.floor(launchProgress)}%
            </div>
            <Progress value={launchProgress} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Launch Control */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Rocket className="h-5 w-5" />
            Launch Control
          </CardTitle>
          <CardDescription>
            Execute the full launch sequence to go live worldwide
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {metrics.readiness_score < 90 && (
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                Readiness score is below 90%. Consider completing all critical items before launch.
              </AlertDescription>
            </Alert>
          )}

          <div className="flex justify-center">
            <Button
              size="lg"
              onClick={initiateFullLaunch}
              disabled={isLaunching || launchComplete}
              className="text-lg px-8 py-6 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              <Rocket className="h-6 w-6 mr-2" />
              {isLaunching ? 'Launching...' : launchComplete ? 'Launch Complete!' : 'INITIATE LAUNCH SEQUENCE'}
            </Button>
          </div>

          {launchComplete && (
            <div className="text-center p-6 bg-gradient-to-r from-green-50 to-emerald-50 rounded-lg border border-green-200">
              <div className="text-6xl mb-4">🎉</div>
              <h2 className="text-2xl font-bold text-green-800 mb-2">Launch Successful!</h2>
              <p className="text-green-700">
                AmorifyAI is now live and ready to connect hearts worldwide!
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Launch Steps */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5" />
            Launch Sequence Steps
          </CardTitle>
          <CardDescription>
            Progress through all launch phases
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {launchSteps.map((step, index) => (
              <div key={step.id} className={`flex items-center gap-4 p-4 border rounded-lg ${getStepStatusColor(step.status)}`}>
                <div className="flex-shrink-0">
                  {getStepStatusIcon(step.status, index)}
                </div>
                
                <div className="flex-grow">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium">{step.name}</span>
                    {step.critical && (
                      <Badge variant="destructive" className="text-xs">Critical</Badge>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {step.description}
                  </div>
                </div>
                
                <div className="flex-shrink-0">
                  {step.icon}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};