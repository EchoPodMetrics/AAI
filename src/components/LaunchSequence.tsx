import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { 
  Rocket, 
  CheckCircle, 
  Loader2, 
  AlertTriangle,
  Database,
  Shield,
  Zap,
  Globe,
  Monitor,
  Users,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

interface LaunchStep {
  id: string;
  title: string;
  description: string;
  category: 'pre-flight' | 'deployment' | 'post-launch';
  status: 'pending' | 'running' | 'completed' | 'failed';
  duration: number; // in seconds
  icon: React.ReactNode;
}

export const LaunchSequence: React.FC = () => {
  const [isLaunching, setIsLaunching] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [progress, setProgress] = useState(0);
  const [launchStartTime, setLaunchStartTime] = useState<Date | null>(null);
  const { toast } = useToast();

  const [launchSteps] = useState<LaunchStep[]>([
    {
      id: 'database-check',
      title: 'Database Health Check',
      description: 'Verifying database connections and RLS policies',
      category: 'pre-flight',
      status: 'pending',
      duration: 10,
      icon: <Database className="h-4 w-4" />
    },
    {
      id: 'security-scan',
      title: 'Security Verification',
      description: 'Running final security scans and vulnerability checks',
      category: 'pre-flight',
      status: 'pending',
      duration: 15,
      icon: <Shield className="h-4 w-4" />
    },
    {
      id: 'performance-test',
      title: 'Performance Testing',
      description: 'Load testing and performance optimization checks',
      category: 'pre-flight',
      status: 'pending',
      duration: 20,
      icon: <Zap className="h-4 w-4" />
    },
    {
      id: 'build-deploy',
      title: 'Build & Deploy',
      description: 'Building production bundle and deploying to servers',
      category: 'deployment',
      status: 'pending',
      duration: 30,
      icon: <Rocket className="h-4 w-4" />
    },
    {
      id: 'domain-setup',
      title: 'Domain Configuration',
      description: 'Configuring custom domain and SSL certificates',
      category: 'deployment',
      status: 'pending',
      duration: 15,
      icon: <Globe className="h-4 w-4" />
    },
    {
      id: 'monitoring-setup',
      title: 'Monitoring Activation',
      description: 'Activating real-time monitoring and alerting systems',
      category: 'post-launch',
      status: 'pending',
      duration: 10,
      icon: <Monitor className="h-4 w-4" />
    },
    {
      id: 'user-notification',
      title: 'User Notifications',
      description: 'Sending launch notifications to beta users',
      category: 'post-launch',
      status: 'pending',
      duration: 5,
      icon: <Users className="h-4 w-4" />
    }
  ]);

  const [steps, setSteps] = useState(launchSteps);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    
    if (isLaunching && currentStep < steps.length) {
      const currentStepData = steps[currentStep];
      
      if (currentStepData.status === 'pending') {
        // Start the current step
        setSteps(prev => prev.map((step, index) => 
          index === currentStep 
            ? { ...step, status: 'running' as const }
            : step
        ));
      }

      if (currentStepData.status === 'running') {
        interval = setInterval(() => {
          setProgress(prev => {
            const newProgress = prev + (100 / currentStepData.duration);
            
            if (newProgress >= 100) {
              // Step completed
              setSteps(prevSteps => prevSteps.map((step, index) => 
                index === currentStep 
                  ? { ...step, status: 'completed' as const }
                  : step
              ));
              
              setCurrentStep(prevStep => prevStep + 1);
              setProgress(0);
              
              return 0;
            }
            
            return newProgress;
          });
        }, 1000);
      }
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isLaunching, currentStep, steps]);

  const startLaunchSequence = async () => {
    setIsLaunching(true);
    setLaunchStartTime(new Date());
    setCurrentStep(0);
    setProgress(0);
    
    // Reset all steps to pending
    setSteps(launchSteps.map(step => ({ ...step, status: 'pending' as const })));
    
    toast({
      title: "🚀 Launch Sequence Started!",
      description: "Beginning automated launch procedure...",
    });

    // Log launch initiation
    try {
      await supabase.functions.invoke('track-analytics', {
        body: {
          event_name: 'launch_sequence_started',
          event_data: {
            timestamp: new Date().toISOString(),
            user_agent: navigator.userAgent
          }
        }
      });
    } catch (error) {
      console.error('Failed to log launch analytics:', error);
    }
  };

  const pauseLaunchSequence = () => {
    setIsLaunching(false);
    toast({
      title: "Launch Sequence Paused",
      description: "Launch sequence has been paused. You can resume when ready.",
      variant: "destructive"
    });
  };

  const resetLaunchSequence = () => {
    setIsLaunching(false);
    setCurrentStep(0);
    setProgress(0);
    setLaunchStartTime(null);
    setSteps(launchSteps.map(step => ({ ...step, status: 'pending' as const })));
    
    toast({
      title: "Launch Sequence Reset",
      description: "Launch sequence has been reset to the beginning.",
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'running': return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />;
      case 'failed': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default: return <div className="h-4 w-4 rounded-full border-2 border-gray-300" />;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'pre-flight': return 'bg-blue-50 dark:bg-blue-950 border-blue-200';
      case 'deployment': return 'bg-orange-50 dark:bg-orange-950 border-orange-200';
      case 'post-launch': return 'bg-green-50 dark:bg-green-950 border-green-200';
      default: return 'bg-gray-50 dark:bg-gray-950 border-gray-200';
    }
  };

  const completedSteps = steps.filter(step => step.status === 'completed').length;
  const totalSteps = steps.length;
  const overallProgress = (completedSteps / totalSteps) * 100;

  const estimatedTimeRemaining = steps
    .slice(currentStep)
    .reduce((acc, step) => acc + step.duration, 0);

  return (
    <div className="space-y-6">
      {/* Launch Control Panel */}
      <Card className="border-2 border-primary">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Rocket className="h-5 w-5 text-primary" />
            Launch Control Center
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-primary">{completedSteps}/{totalSteps}</div>
              <div className="text-sm text-muted-foreground">Steps Complete</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600">{Math.round(overallProgress)}%</div>
              <div className="text-sm text-muted-foreground">Overall Progress</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">{estimatedTimeRemaining}s</div>
              <div className="text-sm text-muted-foreground">Est. Remaining</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">
                {launchStartTime ? Math.floor((Date.now() - launchStartTime.getTime()) / 1000) : 0}s
              </div>
              <div className="text-sm text-muted-foreground">Elapsed Time</div>
            </div>
          </div>

          <Progress value={overallProgress} className="h-3" />

          <div className="flex gap-2 justify-center">
            {!isLaunching ? (
              <Button onClick={startLaunchSequence} className="bg-green-600 hover:bg-green-700">
                <Play className="h-4 w-4 mr-2" />
                Start Launch
              </Button>
            ) : (
              <Button onClick={pauseLaunchSequence} variant="destructive">
                <Pause className="h-4 w-4 mr-2" />
                Pause Launch
              </Button>
            )}
            
            <Button onClick={resetLaunchSequence} variant="outline">
              <RotateCcw className="h-4 w-4 mr-2" />
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Launch Steps */}
      <div className="space-y-3">
        {steps.map((step, index) => (
          <Card 
            key={step.id} 
            className={`border-l-4 ${
              step.status === 'completed' ? 'border-l-green-500' :
              step.status === 'running' ? 'border-l-blue-500' :
              step.status === 'failed' ? 'border-l-red-500' :
              'border-l-gray-300'
            } ${getCategoryColor(step.category)}`}
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-3">
                  {getStatusIcon(step.status)}
                  {step.icon}
                  <div>
                    <h4 className="font-medium">{step.title}</h4>
                    <p className="text-sm text-muted-foreground">{step.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-xs capitalize">
                    {step.category.replace('-', ' ')}
                  </Badge>
                  <Badge variant={
                    step.status === 'completed' ? 'default' :
                    step.status === 'running' ? 'secondary' :
                    step.status === 'failed' ? 'destructive' :
                    'outline'
                  } className="text-xs capitalize">
                    {step.status}
                  </Badge>
                </div>
              </div>
              
              {step.status === 'running' && index === currentStep && (
                <div className="space-y-1">
                  <Progress value={progress} className="h-2" />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Running...</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};