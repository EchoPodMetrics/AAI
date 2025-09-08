import { useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { 
  Activity, 
  Search, 
  Mic, 
  CreditCard, 
  AlertTriangle,
  TrendingUp
} from 'lucide-react';
import { useAgentTasks } from '@/hooks/useAgentTasks';

interface UsageTrackerProps {
  compact?: boolean;
}

export const UsageTracker = ({ compact = false }: UsageTrackerProps) => {
  const { usageStats, loadUsageStats } = useAgentTasks();

  useEffect(() => {
    loadUsageStats();
    
    // Refresh usage stats every 30 seconds
    const interval = setInterval(loadUsageStats, 30000);
    return () => clearInterval(interval);
  }, [loadUsageStats]);

  const getUsageIcon = (kind: string) => {
    switch (kind) {
      case 'match':
        return <Search className="w-4 h-4" />;
      case 'request':
        return <Activity className="w-4 h-4" />;
      case 'voice_sec':
        return <Mic className="w-4 h-4" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const getUsageLabel = (kind: string) => {
    switch (kind) {
      case 'match':
        return 'Matches';
      case 'request':
        return 'AI Requests';
      case 'voice_sec':
        return 'Voice Seconds';
      default:
        return kind;
    }
  };

  const getUsageColor = (used: number, limit: number) => {
    const percentage = (used / limit) * 100;
    if (percentage >= 90) return 'text-red-600';
    if (percentage >= 75) return 'text-orange-600';
    return 'text-green-600';
  };

  const formatUsageValue = (kind: string, value: number) => {
    if (kind === 'voice_sec') {
      const minutes = Math.floor(value / 60);
      const seconds = value % 60;
      return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
    }
    return value.toString();
  };

  if (compact) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {usageStats.map((stat) => (
          <div key={stat.kind} className="bg-card border rounded-lg p-3">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                {getUsageIcon(stat.kind)}
                <span className="text-sm font-medium">{getUsageLabel(stat.kind)}</span>
              </div>
              <Badge variant={stat.remaining === 0 ? "destructive" : "secondary"}>
                {formatUsageValue(stat.kind, stat.remaining)} left {stat.period === 'monthly' ? 'this month' : 'this week'}
              </Badge>
            </div>
            <Progress 
              value={(stat.used / stat.limit) * 100} 
              className="h-2"
            />
            <p className="text-xs text-muted-foreground mt-1">
              {formatUsageValue(stat.kind, stat.used)} / {formatUsageValue(stat.kind, stat.limit)} used
            </p>
          </div>
        ))}
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="w-5 h-5" />
          Weekly Usage
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {usageStats.length === 0 ? (
          <p className="text-muted-foreground text-center py-4">
            No usage data available
          </p>
        ) : (
          <>
            {usageStats.map((stat) => (
              <div key={stat.kind} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getUsageIcon(stat.kind)}
                    <span className="font-medium text-sm">{getUsageLabel(stat.kind)}</span>
                  </div>
                  <span className={`text-sm font-medium ${getUsageColor(stat.used, stat.limit)}`}>
                    {formatUsageValue(stat.kind, stat.used)} / {formatUsageValue(stat.kind, stat.limit)} ({stat.period})
                  </span>
                </div>
                
                <Progress 
                  value={(stat.used / stat.limit) * 100} 
                  className="h-2"
                />
                
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>
                    {formatUsageValue(stat.kind, stat.remaining)} remaining this {stat.period === 'monthly' ? 'month' : 'week'}
                  </span>
                  <span>
                    {Math.round((stat.used / stat.limit) * 100)}% used
                  </span>
                </div>

                {stat.remaining === 0 && (
                  <div className="flex items-center gap-2 text-red-600 bg-red-50 p-2 rounded text-xs">
                    <AlertTriangle className="w-4 h-4" />
                    {stat.period === 'monthly' ? 'Monthly' : 'Weekly'} limit reached for {getUsageLabel(stat.kind).toLowerCase()}
                  </div>
                )}
              </div>
            ))}

            {/* Upgrade CTA */}
            {usageStats.some(stat => stat.remaining <= stat.limit * 0.2) && (
              <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <CreditCard className="w-4 h-4 text-primary" />
                  <span className="font-medium text-sm">Running low on credits?</span>
                </div>
                <p className="text-sm text-muted-foreground mb-3">
                  Upgrade your plan to get more daily allowances and unlock advanced features.
                </p>
                <Button size="sm" className="w-full">
                  Upgrade Plan
                </Button>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
};