import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

interface Persona {
  id: string;
  slug: string;
  name: string;
  description: string;
  capabilities: Record<string, boolean>;
}

interface AgentTask {
  id: string;
  user_id: string;
  persona_id: string;
  input_text: string;
  input_audio_seconds: number;
  status: 'queued' | 'running' | 'succeeded' | 'failed' | 'canceled';
  result_summary: string | null;
  error_message: string | null;
  created_at: string;
  updated_at: string;
  personas?: Persona;
}

interface AgentTaskStep {
  id: string;
  task_id: string;
  step_no: number;
  label: string;
  status: 'queued' | 'running' | 'succeeded' | 'failed';
  payload: any;
  created_at: string;
  updated_at: string;
}

interface AgentMatch {
  id: string;
  user_id: string;
  task_id: string;
  candidate_user_id: string | null;
  candidate_external_id: string | null;
  score: number;
  reasons: string[];
  created_at: string;
}

interface UsageStats {
  kind: string;
  used: number;
  limit: number;
  remaining: number;
  period: 'weekly' | 'monthly' | 'daily';
}

export const useAgentTasks = () => {
  const { user } = useAuth();
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [tasks, setTasks] = useState<AgentTask[]>([]);
  const [activeTask, setActiveTask] = useState<AgentTask | null>(null);
  const [taskSteps, setTaskSteps] = useState<AgentTaskStep[]>([]);
  const [taskMatches, setTaskMatches] = useState<AgentMatch[]>([]);
  const [usageStats, setUsageStats] = useState<UsageStats[]>([]);
  const [loading, setLoading] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [pendingRequest, setPendingRequest] = useState<{
    personaSlug: string;
    text: string;
    voiceSeconds?: number;
  } | null>(null);

  // Load personas
  const loadPersonas = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('personas')
        .select('*')
        .eq('is_active', true)
        .order('name');

      if (error) throw error;
      setPersonas(data || []);
    } catch (error) {
      console.error('Error loading personas:', error);
      toast.error('Failed to load AI personas');
    }
  }, []);

  // Load user tasks
  const loadTasks = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('agent_tasks')
        .select(`
          *,
          personas (*)
        `)
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(10);

      if (error) throw error;
      setTasks(data || []);
    } catch (error) {
      console.error('Error loading tasks:', error);
      toast.error('Failed to load tasks');
    }
  }, [user]);

  // Load task steps
  const loadTaskSteps = useCallback(async (taskId: string) => {
    try {
      const { data, error } = await supabase
        .from('agent_task_steps')
        .select('*')
        .eq('task_id', taskId)
        .order('step_no');

      if (error) throw error;
      setTaskSteps(data || []);
    } catch (error) {
      console.error('Error loading task steps:', error);
    }
  }, []);

  // Load task matches
  const loadTaskMatches = useCallback(async (taskId: string) => {
    try {
      const { data, error } = await supabase
        .from('agent_matches')
        .select('*')
        .eq('task_id', taskId)
        .order('score', { ascending: false });

      if (error) throw error;
      setTaskMatches(data || []);
    } catch (error) {
      console.error('Error loading task matches:', error);
    }
  }, []);

  // Load usage stats
  const loadUsageStats = useCallback(async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase.functions.invoke('allowance-status');

      if (error) throw error;
      if (data.error) throw new Error(data.error);

      // Convert to display format
      const stats = [];
      const kinds = ['match', 'request', 'voice_sec'];
      
      for (const kind of kinds) {
        const kindData = data[kind];
        if (kindData) {
          // Prioritize weekly over monthly for display
          if (kindData.weekly) {
            stats.push({
              kind,
              used: kindData.weekly.used,
              limit: kindData.weekly.limit,
              remaining: kindData.weekly.remaining,
              period: 'weekly'
            });
          } else if (kindData.monthly) {
            stats.push({
              kind,
              used: kindData.monthly.used,
              limit: kindData.monthly.limit,
              remaining: kindData.monthly.remaining,
              period: 'monthly'
            });
          }
        }
      }

      setUsageStats(stats as any);
    } catch (error) {
      console.error('Error loading usage stats:', error);
    }
  }, [user]);

  // Create new agent task
  const createTask = useCallback(async (personaSlug: string, text: string, voiceSeconds = 0) => {
    if (!user) {
      toast.error('Please sign in to use AI agents');
      return null;
    }

    try {
      console.log('[AgentTasks] Checking request allowance...');
      
      // Check if user can make a request
      const { data: allowanceCheck, error: allowanceError } = await supabase.rpc(
        'check_and_debit_request',
        { p_user_id: user.id }
      );

      if (allowanceError) {
        console.error('[AgentTasks] Allowance check error:', allowanceError);
        toast.error("Failed to check request allowance");
        return null;
      }

      const checkResult = allowanceCheck?.[0];
      console.log('[AgentTasks] Allowance check result:', checkResult);

      if (!checkResult?.allowed && checkResult?.needs_payg) {
        // Show payment modal
        setShowPaymentModal(true);
        setPendingRequest({ personaSlug, text, voiceSeconds });
        return null;
      }

      // Proceed with creating the task
      return await executeTaskCreation(personaSlug, text, voiceSeconds);
      
    } catch (error) {
      console.error('[AgentTasks] Error creating task:', error);
      toast.error("Failed to create task");
      return null;
    }
  }, [user]);

  const executeTaskCreation = useCallback(async (personaSlug: string, text: string, voiceSeconds = 0) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('create-agent-task', {
        body: {
          personaSlug,
          text,
          voiceSeconds
        }
      });

      if (error) throw error;

      if (data.error) {
        throw new Error(data.error);
      }

      toast.success('AI agent task created successfully');
      await loadTasks();
      await loadUsageStats();
      
      return data.taskId;
    } catch (error: any) {
      console.error('Error creating task:', error);
      toast.error(error.message || 'Failed to create agent task');
      return null;
    } finally {
      setLoading(false);
    }
  }, [loadTasks, loadUsageStats]);

  const handlePaymentComplete = useCallback(async () => {
    setShowPaymentModal(false);
    if (pendingRequest) {
      const { personaSlug, text, voiceSeconds } = pendingRequest;
      setPendingRequest(null);
      await executeTaskCreation(personaSlug, text, voiceSeconds);
    }
  }, [pendingRequest, executeTaskCreation]);

  const handlePaymentCancel = useCallback(() => {
    setShowPaymentModal(false);
    setPendingRequest(null);
  }, []);

  // Transcribe audio
  const transcribeAudio = useCallback(async (audioBlob: Blob, estimatedSeconds: number) => {
    if (!user) {
      toast.error('Please sign in to use voice features');
      return null;
    }

    try {
      // Convert blob to base64
      const reader = new FileReader();
      const base64Promise = new Promise<string>((resolve) => {
        reader.onloadend = () => {
          const base64 = reader.result as string;
          resolve(base64.split(',')[1]); // Remove data:... prefix
        };
      });
      reader.readAsDataURL(audioBlob);
      const audioBase64 = await base64Promise;

      const { data, error } = await supabase.functions.invoke('transcribe-audio', {
        body: {
          audio: audioBase64,
          estimatedSeconds
        }
      });

      if (error) throw error;
      if (data.error) throw new Error(data.error);

      return {
        text: data.text,
        duration: data.duration
      };
    } catch (error: any) {
      console.error('Error transcribing audio:', error);
      toast.error(error.message || 'Failed to transcribe audio');
      return null;
    }
  }, [user]);

  // Select active task
  const selectTask = useCallback(async (task: AgentTask) => {
    setActiveTask(task);
    await loadTaskSteps(task.id);
    await loadTaskMatches(task.id);
  }, [loadTaskSteps, loadTaskMatches]);

  // Real-time subscriptions
  useEffect(() => {
    if (!user) return;

    // Subscribe to task updates
    const taskChannel = supabase
      .channel('agent_tasks_changes')
      .on('postgres_changes', {
        event: '*',
        schema: 'public',
        table: 'agent_tasks',
        filter: `user_id=eq.${user.id}`
      }, () => {
        loadTasks();
      })
      .subscribe();

    // Subscribe to step updates for active task
    let stepChannel: any = null;
    if (activeTask) {
      stepChannel = supabase
        .channel('agent_task_steps_changes')
        .on('postgres_changes', {
          event: '*',
          schema: 'public',
          table: 'agent_task_steps',
          filter: `task_id=eq.${activeTask.id}`
        }, () => {
          loadTaskSteps(activeTask.id);
        })
        .subscribe();
    }

    return () => {
      supabase.removeChannel(taskChannel);
      if (stepChannel) supabase.removeChannel(stepChannel);
    };
  }, [user, activeTask, loadTasks, loadTaskSteps]);

  // Load initial data
  useEffect(() => {
    loadPersonas();
    if (user) {
      loadTasks();
      loadUsageStats();
    }
  }, [user, loadPersonas, loadTasks, loadUsageStats]);

  return {
    personas,
    tasks,
    activeTask,
    taskSteps,
    taskMatches,
    usageStats,
    loading,
    showPaymentModal,
    createTask,
    transcribeAudio,
    selectTask,
    loadUsageStats,
    handlePaymentComplete,
    handlePaymentCancel
  };
};