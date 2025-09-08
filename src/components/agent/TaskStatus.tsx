import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import { 
  CheckCircle, 
  Clock, 
  AlertCircle, 
  Loader2, 
  ChevronDown, 
  ChevronRight,
  Bot,
  Heart,
  MessageCircle
} from 'lucide-react';
import { useAgentTasks } from '@/hooks/useAgentTasks';

interface TaskStatusProps {
  taskId?: string;
}

export const TaskStatus = ({ taskId }: TaskStatusProps) => {
  const { tasks, activeTask, taskSteps, taskMatches, selectTask } = useAgentTasks();
  const [expandedSteps, setExpandedSteps] = useState<string[]>([]);

  const currentTask = taskId ? tasks.find(t => t.id === taskId) : activeTask;

  useEffect(() => {
    if (taskId && tasks.length > 0) {
      const task = tasks.find(t => t.id === taskId);
      if (task && task !== activeTask) {
        selectTask(task);
      }
    }
  }, [taskId, tasks, activeTask, selectTask]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'queued':
        return <Clock className="w-4 h-4 text-orange-500" />;
      case 'running':
        return <Loader2 className="w-4 h-4 text-blue-500 animate-spin" />;
      case 'succeeded':
        return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, any> = {
      'queued': 'secondary',
      'running': 'default',
      'succeeded': 'success',
      'failed': 'destructive'
    };
    return (
      <Badge variant={variants[status] || 'secondary'}>
        {status}
      </Badge>
    );
  };

  const calculateProgress = () => {
    if (!taskSteps.length) return 0;
    const completedSteps = taskSteps.filter(step => step.status === 'succeeded').length;
    return (completedSteps / taskSteps.length) * 100;
  };

  const toggleStepExpansion = (stepId: string) => {
    setExpandedSteps(prev => 
      prev.includes(stepId) 
        ? prev.filter(id => id !== stepId)
        : [...prev, stepId]
    );
  };

  if (!currentTask) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="w-5 h-5" />
            Recent Tasks
          </CardTitle>
        </CardHeader>
        <CardContent>
          {tasks.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">
              No tasks yet. Create your first AI agent command above!
            </p>
          ) : (
            <div className="space-y-3">
              {tasks.slice(0, 5).map((task) => (
                <div
                  key={task.id}
                  className="flex items-center justify-between p-3 border rounded-lg cursor-pointer hover:bg-accent"
                  onClick={() => selectTask(task)}
                >
                  <div className="flex items-center gap-3">
                    {getStatusIcon(task.status)}
                    <div>
                      <p className="font-medium text-sm">
                        {task.personas?.name || 'AI Agent'}
                      </p>
                      <p className="text-xs text-muted-foreground truncate max-w-[200px]">
                        {task.input_text}
                      </p>
                    </div>
                  </div>
                  {getStatusBadge(task.status)}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4">
      {/* Task Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5" />
              {currentTask.personas?.name || 'AI Agent'}
            </div>
            {getStatusBadge(currentTask.status)}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h4 className="font-medium text-sm mb-1">Command</h4>
            <p className="text-sm text-muted-foreground">{currentTask.input_text}</p>
          </div>

          {currentTask.input_audio_seconds > 0 && (
            <div>
              <h4 className="font-medium text-sm mb-1">Voice Duration</h4>
              <p className="text-sm text-muted-foreground">
                {currentTask.input_audio_seconds} seconds
              </p>
            </div>
          )}

          {taskSteps.length > 0 && (
            <div>
              <h4 className="font-medium text-sm mb-2">Progress</h4>
              <Progress value={calculateProgress()} className="h-2" />
              <p className="text-xs text-muted-foreground mt-1">
                {taskSteps.filter(s => s.status === 'succeeded').length} of {taskSteps.length} steps completed
              </p>
            </div>
          )}

          {currentTask.result_summary && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-3">
              <h4 className="font-medium text-sm text-green-800 mb-1">Result</h4>
              <p className="text-sm text-green-700">{currentTask.result_summary}</p>
            </div>
          )}

          {currentTask.error_message && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-3">
              <h4 className="font-medium text-sm text-red-800 mb-1">Error</h4>
              <p className="text-sm text-red-700">{currentTask.error_message}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Task Steps */}
      {taskSteps.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Execution Steps</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {taskSteps.map((step) => (
                <Collapsible key={step.id}>
                  <CollapsibleTrigger asChild>
                    <Button
                      variant="ghost"
                      className="w-full justify-start p-3 h-auto"
                      onClick={() => toggleStepExpansion(step.id)}
                    >
                      <div className="flex items-center gap-3 w-full">
                        {getStatusIcon(step.status)}
                        <span className="font-medium text-sm">
                          {step.step_no}. {step.label.replace('_', ' ').toUpperCase()}
                        </span>
                        <div className="ml-auto">
                          {expandedSteps.includes(step.id) ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </div>
                      </div>
                    </Button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="px-3 pb-2">
                    <div className="text-xs text-muted-foreground">
                      <p>Started: {new Date(step.created_at).toLocaleString()}</p>
                      {step.payload && (
                        <pre className="mt-2 bg-muted p-2 rounded text-xs overflow-auto">
                          {JSON.stringify(step.payload, null, 2)}
                        </pre>
                      )}
                    </div>
                  </CollapsibleContent>
                </Collapsible>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Matches Found */}
      {taskMatches.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Heart className="w-5 h-5" />
              Matches Found ({taskMatches.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {taskMatches.map((match) => (
                <div key={match.id} className="border rounded-lg p-3">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-sm">
                      {match.candidate_external_id || `User ${match.candidate_user_id?.slice(0, 8)}`}
                    </span>
                    <Badge variant="secondary">
                      {Math.round(match.score * 100)}% match
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    {match.reasons.map((reason, index) => (
                      <p key={index} className="text-xs text-muted-foreground">
                        • {reason}
                      </p>
                    ))}
                  </div>
                  <Button size="sm" variant="outline" className="mt-2 w-full">
                    <MessageCircle className="w-4 h-4 mr-2" />
                    Start Conversation
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};