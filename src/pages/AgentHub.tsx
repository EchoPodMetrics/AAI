import { useState } from 'react';
import { AgentCommand } from '@/components/agent/AgentCommand';
import { TaskStatus } from '@/components/agent/TaskStatus';
import { UsageTracker } from '@/components/agent/UsageTracker';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Bot } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const AgentHub = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [activeTaskId, setActiveTaskId] = useState<string | undefined>();

  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-md mx-auto text-center">
            <Bot className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
            <h1 className="text-2xl font-bold mb-2">AI Agent Hub</h1>
            <p className="text-muted-foreground mb-6">
              Sign in to access your personal AI dating assistants
            </p>
            <Button onClick={() => navigate('/auth')}>
              Sign In
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/')}
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold">AI Agent Hub</h1>
            <p className="text-muted-foreground">
              Your personal AI dating assistants are ready to help
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left Column - Command Interface */}
          <div className="space-y-6">
            <AgentCommand onTaskCreated={setActiveTaskId} />
            <UsageTracker />
          </div>

          {/* Right Column - Task Status */}
          <div>
            <TaskStatus taskId={activeTaskId} />
          </div>
        </div>

        {/* Usage Stats - Mobile */}
        <div className="mt-8 lg:hidden">
          <UsageTracker compact />
        </div>
      </div>
    </div>
  );
};

export default AgentHub;