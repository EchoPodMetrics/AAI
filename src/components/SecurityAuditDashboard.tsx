import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Shield, AlertTriangle, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface SecurityCheck {
  id: string;
  name: string;
  status: 'pass' | 'fail' | 'warning';
  message: string;
  priority: 'high' | 'medium' | 'low';
  category: string;
}

export const SecurityAuditDashboard: React.FC = () => {
  const [checks, setChecks] = useState<SecurityCheck[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const runSecurityAudit = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('security-audit-runner');
      
      if (error) throw error;
      
      setChecks(data.checks || []);
      toast({
        title: "Security Audit Complete",
        description: `Found ${data.checks?.filter((c: SecurityCheck) => c.status === 'fail').length || 0} critical issues`,
      });
    } catch (error) {
      console.error('Security audit failed:', error);
      toast({
        title: "Audit Failed",
        description: "Could not complete security audit",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    runSecurityAudit();
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pass': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'fail': return <XCircle className="h-4 w-4 text-red-500" />;
      case 'warning': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      default: return null;
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'pass': return 'default';
      case 'fail': return 'destructive';
      case 'warning': return 'secondary';
      default: return 'outline';
    }
  };

  const criticalIssues = checks.filter(c => c.status === 'fail' && c.priority === 'high');
  const warnings = checks.filter(c => c.status === 'warning');
  const passed = checks.filter(c => c.status === 'pass');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Security Audit Dashboard</h1>
          <p className="text-muted-foreground">Monitor and resolve security issues</p>
        </div>
        <Button onClick={runSecurityAudit} disabled={loading}>
          <RefreshCw className={`h-4 w-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          {loading ? 'Auditing...' : 'Run Audit'}
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Issues</CardTitle>
            <XCircle className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-500">{criticalIssues.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Warnings</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-500">{warnings.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Passed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-500">{passed.length}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Security Score</CardTitle>
            <Shield className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-500">
              {checks.length > 0 ? Math.round((passed.length / checks.length) * 100) : 0}%
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="space-y-4">
        {['high', 'medium', 'low'].map(priority => {
          const priorityChecks = checks.filter(c => c.priority === priority);
          if (priorityChecks.length === 0) return null;

          return (
            <Card key={priority}>
              <CardHeader>
                <CardTitle className="capitalize">{priority} Priority Issues</CardTitle>
                <CardDescription>
                  {priorityChecks.filter(c => c.status === 'fail').length} failed, 
                  {priorityChecks.filter(c => c.status === 'warning').length} warnings, 
                  {priorityChecks.filter(c => c.status === 'pass').length} passed
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {priorityChecks.map(check => (
                    <div key={check.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        {getStatusIcon(check.status)}
                        <div>
                          <div className="font-medium">{check.name}</div>
                          <div className="text-sm text-muted-foreground">{check.message}</div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant="outline">{check.category}</Badge>
                        <Badge variant={getStatusVariant(check.status)}>{check.status}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};