import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';

export default function AdminTester() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const addTesterInvite = async () => {
    if (!email.trim()) {
      toast({
        title: "Email required",
        description: "Please enter an email address",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    try {
      // Add to beta test invites
      const { error } = await supabase
        .from('beta_test_invites')
        .insert({
          email: email.toLowerCase().trim(),
          invited_by: user?.id,
          note: 'Admin added tester',
          expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days
        });

      if (error) throw error;

      toast({
        title: "Success!",
        description: `${email} has been added as a beta tester. They will get Premium access when they sign up.`,
      });

      setEmail('');
    } catch (error: any) {
      console.error('Error adding tester:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to add tester",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (!user) {
    return (
      <main className="min-h-screen pt-24 pb-12">
        <div className="container mx-auto max-w-md">
          <Card>
            <CardContent className="p-8 text-center">
              <p>Please sign in to access admin functions.</p>
            </CardContent>
          </Card>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen pt-24 pb-12">
      <div className="container mx-auto max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle>Add Beta Tester</CardTitle>
            <CardDescription>
              Add an email to the beta testing program. When they sign up, they'll automatically get Premium access.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-4">
              <Input
                type="email"
                placeholder="Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1"
              />
              <Button 
                onClick={addTesterInvite}
                disabled={loading}
              >
                {loading ? 'Adding...' : 'Add Tester'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}