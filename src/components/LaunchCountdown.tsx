import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Rocket, 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  Calendar,
  Target,
  Zap
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface LaunchMilestone {
  id: string;
  title: string;
  description: string;
  targetDate: Date;
  status: 'completed' | 'in_progress' | 'pending' | 'overdue';
  priority: 'critical' | 'high' | 'medium' | 'low';
  completionPercentage: number;
}

export const LaunchCountdown: React.FC = () => {
  const [targetLaunchDate, setTargetLaunchDate] = useState<Date>(
    new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) // 7 days from now
  );
  const [timeRemaining, setTimeRemaining] = useState<{
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
  }>({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  
  const [milestones] = useState<LaunchMilestone[]>([
    {
      id: '1',
      title: 'Final Security Audit',
      description: 'Complete security review and penetration testing',
      targetDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
      status: 'in_progress',
      priority: 'critical',
      completionPercentage: 75
    },
    {
      id: '2',
      title: 'Performance Optimization',
      description: 'Optimize database queries and implement caching',
      targetDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      status: 'pending',
      priority: 'high',
      completionPercentage: 45
    },
    {
      id: '3',
      title: 'User Acceptance Testing',
      description: 'Final round of user testing and feedback implementation',
      targetDate: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
      status: 'pending',
      priority: 'high',
      completionPercentage: 20
    },
    {
      id: '4',
      title: 'Content & Marketing Ready',
      description: 'Launch marketing materials and content finalized',
      targetDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
      status: 'pending',
      priority: 'medium',
      completionPercentage: 60
    }
  ]);

  const { toast } = useToast();

  useEffect(() => {
    const updateCountdown = () => {
      const now = new Date().getTime();
      const target = targetLaunchDate.getTime();
      const difference = target - now;

      if (difference > 0) {
        const days = Math.floor(difference / (1000 * 60 * 60 * 24));
        const hours = Math.floor((difference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const minutes = Math.floor((difference % (1000 * 60 * 60)) / (1000 * 60));
        const seconds = Math.floor((difference % (1000 * 60)) / 1000);

        setTimeRemaining({ days, hours, minutes, seconds });
      } else {
        setTimeRemaining({ days: 0, hours: 0, minutes: 0, seconds: 0 });
      }
    };

    updateCountdown();
    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [targetLaunchDate]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'in_progress': return <Clock className="h-4 w-4 text-blue-500" />;
      case 'overdue': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default: return <Target className="h-4 w-4 text-gray-500" />;
    }
  };

  const getPriorityVariant = (priority: string) => {
    switch (priority) {
      case 'critical': return 'destructive';
      case 'high': return 'secondary';
      case 'medium': return 'outline';
      default: return 'outline';
    }
  };

  const overallProgress = milestones.reduce((acc, milestone) => 
    acc + milestone.completionPercentage, 0) / milestones.length;

  const completedMilestones = milestones.filter(m => m.status === 'completed').length;
  const totalMilestones = milestones.length;

  const initiateLaunch = () => {
    toast({
      title: "🚀 Launch Sequence Initiated!",
      description: "Beginning final pre-launch procedures...",
    });
  };

  return (
    <div className="space-y-6">
      {/* Countdown Timer */}
      <Card className="border-2 border-primary bg-gradient-to-r from-primary/5 to-secondary/5">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2 text-2xl">
            <Rocket className="h-6 w-6 text-primary" />
            Launch Countdown
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-6">
          <div className="grid grid-cols-4 gap-4">
            <div className="bg-background/50 rounded-lg p-4">
              <div className="text-3xl font-bold text-primary">{timeRemaining.days}</div>
              <div className="text-sm text-muted-foreground">Days</div>
            </div>
            <div className="bg-background/50 rounded-lg p-4">
              <div className="text-3xl font-bold text-primary">{timeRemaining.hours}</div>
              <div className="text-sm text-muted-foreground">Hours</div>
            </div>
            <div className="bg-background/50 rounded-lg p-4">
              <div className="text-3xl font-bold text-primary">{timeRemaining.minutes}</div>
              <div className="text-sm text-muted-foreground">Minutes</div>
            </div>
            <div className="bg-background/50 rounded-lg p-4">
              <div className="text-3xl font-bold text-primary">{timeRemaining.seconds}</div>
              <div className="text-sm text-muted-foreground">Seconds</div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Launch Preparation Progress</span>
              <span>{Math.round(overallProgress)}%</span>
            </div>
            <Progress value={overallProgress} className="h-3" />
            <p className="text-xs text-muted-foreground">
              {completedMilestones}/{totalMilestones} milestones completed
            </p>
          </div>

          {overallProgress >= 90 ? (
            <Button onClick={initiateLaunch} size="lg" className="bg-green-600 hover:bg-green-700">
              <Zap className="h-4 w-4 mr-2" />
              Initiate Launch Sequence
            </Button>
          ) : (
            <Button variant="outline" disabled>
              Complete Milestones to Launch
            </Button>
          )}
        </CardContent>
      </Card>

      {/* Launch Milestones */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="h-5 w-5" />
            Launch Milestones
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {milestones.map((milestone) => (
            <div 
              key={milestone.id}
              className={`p-4 rounded-lg border-l-4 ${
                milestone.status === 'completed' ? 'border-l-green-500 bg-green-50 dark:bg-green-950' :
                milestone.status === 'in_progress' ? 'border-l-blue-500 bg-blue-50 dark:bg-blue-950' :
                milestone.status === 'overdue' ? 'border-l-red-500 bg-red-50 dark:bg-red-950' :
                'border-l-gray-300 bg-muted'
              }`}
            >
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-3">
                  {getStatusIcon(milestone.status)}
                  <div>
                    <h4 className="font-medium">{milestone.title}</h4>
                    <p className="text-sm text-muted-foreground">{milestone.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant={getPriorityVariant(milestone.priority)} className="text-xs">
                    {milestone.priority}
                  </Badge>
                </div>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span>Progress</span>
                  <span>{milestone.completionPercentage}%</span>
                </div>
                <Progress value={milestone.completionPercentage} className="h-2" />
                <div className="flex justify-between text-xs text-muted-foreground">
                  <span>Target: {milestone.targetDate.toLocaleDateString()}</span>
                  <span className={
                    milestone.targetDate < new Date() && milestone.status !== 'completed' 
                      ? 'text-red-500' : ''
                  }>
                    {milestone.targetDate < new Date() && milestone.status !== 'completed' 
                      ? 'Overdue' : 'On Track'}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
};