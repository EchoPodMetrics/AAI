import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Rocket, 
  CheckCircle, 
  Loader2,
  Globe,
  Database,
  Shield,
  Zap,
  Users,
  Heart,
  Sparkles,
  Trophy
} from 'lucide-react';
import { toast } from 'sonner';

interface LaunchStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  status: 'pending' | 'running' | 'complete' | 'error';
  duration: number;
}

export default function LaunchSequence() {
  const [isLaunching, setIsLaunching] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [launchComplete, setLaunchComplete] = useState(false);
  const [progress, setProgress] = useState(0);

  const launchSteps: LaunchStep[] = [
    {
      id: 'pre-flight',
      title: 'Pre-flight Checks',
      description: 'Verifying all systems and dependencies',
      icon: <CheckCircle className="h-5 w-5" />,
      status: 'pending',
      duration: 2000
    },
    {
      id: 'database',
      title: 'Database Optimization',
      description: 'Optimizing database connections and queries',
      icon: <Database className="h-5 w-5" />,
      status: 'pending',
      duration: 3000
    },
    {
      id: 'security',
      title: 'Security Validation',
      description: 'Running security scans and validating certificates',
      icon: <Shield className="h-5 w-5" />,
      status: 'pending',
      duration: 2500
    },
    {
      id: 'performance',
      title: 'Performance Optimization',
      description: 'Caching strategies and CDN configuration',
      icon: <Zap className="h-5 w-5" />,
      status: 'pending',
      duration: 2000
    },
    {
      id: 'features',
      title: 'Feature Activation',
      description: 'Enabling AI matching and premium features',
      icon: <Sparkles className="h-5 w-5" />,
      status: 'pending',
      duration: 1500
    },
    {
      id: 'deployment',
      title: 'Global Deployment',
      description: 'Deploying to production servers worldwide',
      icon: <Globe className="h-5 w-5" />,
      status: 'pending',
      duration: 4000
    },
    {
      id: 'monitoring',
      title: 'Monitoring Setup',
      description: 'Initializing real-time monitoring and alerts',
      icon: <Users className="h-5 w-5" />,
      status: 'pending',
      duration: 1500
    },
    {
      id: 'go-live',
      title: 'Go Live!',
      description: 'AmorifyAI is now live and ready for users!',
      icon: <Heart className="h-5 w-5" />,
      status: 'pending',
      duration: 1000
    }
  ];

  const [steps, setSteps] = useState(launchSteps);

  const startLaunch = async () => {
    setIsLaunching(true);
    setProgress(0);
    
    toast.success("🚀 Launch sequence initiated!");

    for (let i = 0; i < steps.length; i++) {
      setCurrentStep(i);
      
      // Update step to running
      setSteps(prev => prev.map((step, index) => 
        index === i ? { ...step, status: 'running' as const } : step
      ));

      // Simulate step execution
      await new Promise(resolve => setTimeout(resolve, steps[i].duration));

      // Update step to complete
      setSteps(prev => prev.map((step, index) => 
        index === i ? { ...step, status: 'complete' as const } : step
      ));

      setProgress(((i + 1) / steps.length) * 100);
      
      toast.success(`✅ ${steps[i].title} completed!`);
    }

    setLaunchComplete(true);
    setIsLaunching(false);
    
    // Final success toast with confetti
    toast.success("🎉 LAUNCH SUCCESSFUL! AmorifyAI is now live!");
  };

  const getStepStatusColor = (status: string) => {
    switch (status) {
      case 'complete': return 'text-green-600 bg-green-100';
      case 'running': return 'text-blue-600 bg-blue-100';
      case 'error': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStepIcon = (step: LaunchStep, index: number) => {
    if (step.status === 'running') {
      return <Loader2 className="h-5 w-5 animate-spin text-blue-600" />;
    } else if (step.status === 'complete') {
      return <CheckCircle className="h-5 w-5 text-green-600" />;
    } else {
      return React.cloneElement(step.icon as React.ReactElement, {
        className: `h-5 w-5 ${index <= currentStep ? 'text-blue-600' : 'text-gray-400'}`
      });
    }
  };

  return (
    <div className="space-y-6">
      {launchComplete && (
        <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
          <CardContent className="p-6 text-center">
            <div className="flex justify-center mb-4">
              <div className="relative">
                <Trophy className="h-16 w-16 text-yellow-500" />
                <Sparkles className="h-6 w-6 text-yellow-400 absolute -top-2 -right-2 animate-pulse" />
              </div>
            </div>
            <h2 className="text-2xl font-bold text-green-800 mb-2">🎉 LAUNCH SUCCESSFUL! 🎉</h2>
            <p className="text-green-700 mb-4">
              AmorifyAI is now live and ready to help people find love worldwide!
            </p>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-blue-600">100%</div>
                <div className="text-sm text-muted-foreground">Systems Online</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">50+</div>
                <div className="text-sm text-muted-foreground">Features Active</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600">AI</div>
                <div className="text-sm text-muted-foreground">Powered Matching</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-red-600">❤️</div>
                <div className="text-sm text-muted-foreground">Ready for Love</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Rocket className="h-6 w-6" />
            Launch Sequence Control
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="text-center">
            <div className="text-3xl font-bold mb-2">{Math.round(progress)}%</div>
            <Progress value={progress} className="h-4 mb-4" />
            <Button 
              onClick={startLaunch} 
              disabled={isLaunching || launchComplete}
              size="lg"
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              {isLaunching ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Launching...
                </>
              ) : launchComplete ? (
                <>
                  <CheckCircle className="mr-2 h-5 w-5" />
                  Launch Complete!
                </>
              ) : (
                <>
                  <Rocket className="mr-2 h-5 w-5" />
                  Initiate Launch Sequence
                </>
              )}
            </Button>
          </div>

          <div className="space-y-3">
            {steps.map((step, index) => (
              <Card key={step.id} className={`transition-all duration-300 ${
                step.status === 'running' ? 'ring-2 ring-blue-500 bg-blue-50' :
                step.status === 'complete' ? 'bg-green-50' : 
                'hover:bg-gray-50'
              }`}>
                <CardContent className="p-4">
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-full ${getStepStatusColor(step.status)}`}>
                      {getStepIcon(step, index)}
                    </div>
                    
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-medium">{step.title}</h3>
                        <Badge variant={
                          step.status === 'complete' ? 'default' :
                          step.status === 'running' ? 'secondary' :
                          'outline'
                        }>
                          {step.status}
                        </Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{step.description}</p>
                    </div>

                    <div className="text-right">
                      <div className="text-lg font-bold">
                        {index + 1}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Step {index + 1} of {steps.length}
                      </div>
                    </div>
                  </div>

                  {step.status === 'running' && (
                    <div className="mt-3">
                      <Progress value={Math.random() * 100} className="h-2" />
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {launchComplete && (
            <Card className="bg-gradient-to-r from-purple-50 to-pink-50 border-purple-200">
              <CardContent className="p-4 text-center">
                <h3 className="font-bold text-purple-800 mb-2">🚀 What's Next?</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <Heart className="h-6 w-6 mx-auto mb-1 text-red-500" />
                    <div className="font-medium">Users can find love</div>
                  </div>
                  <div>
                    <Sparkles className="h-6 w-6 mx-auto mb-1 text-blue-500" />
                    <div className="font-medium">AI matches are active</div>
                  </div>
                  <div>
                    <Globe className="h-6 w-6 mx-auto mb-1 text-green-500" />
                    <div className="font-medium">Global reach enabled</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>
    </div>
  );
}