import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { Trash2, UserPlus, Users } from 'lucide-react';

interface BetaInvite {
  email: string;
  invited_by: string;
  note: string;
  expires_at: string;
  created_at: string;
}

interface BetaTester {
  user_id: string;
  tier: string;
  granted_at: string;
  expires_at?: string;
}

export default function BetaTesterAdmin() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [invites, setInvites] = useState<BetaInvite[]>([]);
  const [testers, setTesters] = useState<BetaTester[]>([]);
  const [loading, setLoading] = useState(true);
  const [newEmail, setNewEmail] = useState('');
  const [newNote, setNewNote] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    document.title = "Beta Tester Admin | AmorifyAI";
    loadData();
  }, []);

  const loadData = async () => {
    if (!user) return;

    try {
      setLoading(true);
      
      const [invitesResponse, testersResponse] = await Promise.all([
        supabase.from('beta_test_invites').select('*').order('created_at', { ascending: false }),
        supabase.from('beta_testers').select('*').order('granted_at', { ascending: false })
      ]);

      if (invitesResponse.error) throw invitesResponse.error;
      if (testersResponse.error) throw testersResponse.error;

      setInvites(invitesResponse.data || []);
      setTesters(testersResponse.data || []);
    } catch (error) {
      console.error('Error loading beta tester data:', error);
      toast({
        title: "Error",
        description: "Failed to load beta tester data",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const addInvite = async () => {
    if (!newEmail.trim()) {
      toast({
        title: "Email required",
        description: "Please enter an email address",
        variant: "destructive"
      });
      return;
    }

    try {
      setActionLoading('add-invite');
      
      const { error } = await supabase
        .from('beta_test_invites')
        .insert({
          email: newEmail.toLowerCase().trim(),
          invited_by: user?.id,
          note: newNote.trim() || null,
          expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days from now
        });

      if (error) throw error;

      toast({
        title: "Invite added",
        description: `${newEmail} has been invited to beta testing`,
      });

      setNewEmail('');
      setNewNote('');
      loadData();
    } catch (error: any) {
      console.error('Error adding invite:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to add invite",
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  const removeInvite = async (email: string) => {
    try {
      setActionLoading(`remove-${email}`);
      
      const { error } = await supabase
        .from('beta_test_invites')
        .delete()
        .eq('email', email);

      if (error) throw error;

      toast({
        title: "Invite removed",
        description: `Invite for ${email} has been removed`,
      });

      loadData();
    } catch (error: any) {
      console.error('Error removing invite:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to remove invite",
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  const grantDirectAccess = async (userId: string, tier: string = 'Premium') => {
    try {
      setActionLoading(`grant-${userId}`);
      
      const { error } = await supabase
        .from('beta_testers')
        .insert({
          user_id: userId,
          tier,
          expires_at: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString() // 30 days from now
        });

      if (error) throw error;

      toast({
        title: "Access granted",
        description: `Beta access granted to user ${userId}`,
      });

      loadData();
    } catch (error: any) {
      console.error('Error granting access:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to grant access",
        variant: "destructive"
      });
    } finally {
      setActionLoading(null);
    }
  };

  if (!user) {
    return (
      <main className="min-h-screen pt-24 pb-12">
        <div className="container mx-auto max-w-4xl">
          <Card>
            <CardContent className="p-8 text-center">
              <p>Please sign in to access the beta tester admin panel.</p>
            </CardContent>
          </Card>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen pt-24 pb-12">
      <div className="container mx-auto max-w-6xl space-y-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold">Beta Tester Administration</h1>
          <p className="text-muted-foreground mt-2">Manage beta testing invites and access</p>
        </div>

        {/* Add New Invite */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <UserPlus className="h-5 w-5" />
              Add Beta Invite
            </CardTitle>
            <CardDescription>
              Invite users to beta testing. They will automatically get access when they sign up.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Input
                placeholder="Email address"
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
              />
              <Input
                placeholder="Note (optional)"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
              />
              <Button 
                onClick={addInvite}
                disabled={actionLoading === 'add-invite'}
                className="w-full"
              >
                {actionLoading === 'add-invite' ? 'Adding...' : 'Add Invite'}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Pending Invites */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Pending Invites ({invites.length})
            </CardTitle>
            <CardDescription>
              Email addresses invited to beta testing (auto-activated on signup)
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">Loading...</div>
            ) : invites.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No pending invites
              </div>
            ) : (
              <div className="space-y-3">
                {invites.map((invite) => (
                  <div key={invite.email} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">{invite.email}</div>
                      {invite.note && (
                        <div className="text-sm text-muted-foreground">{invite.note}</div>
                      )}
                      <div className="text-xs text-muted-foreground">
                        Expires: {new Date(invite.expires_at).toLocaleDateString()}
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => removeInvite(invite.email)}
                      disabled={actionLoading === `remove-${invite.email}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Active Testers */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Active Beta Testers ({testers.length})
            </CardTitle>
            <CardDescription>
              Users with current beta testing access
            </CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8">Loading...</div>
            ) : testers.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                No active beta testers
              </div>
            ) : (
              <div className="space-y-3">
                {testers.map((tester) => (
                  <div key={tester.user_id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <div className="font-medium">User ID: {tester.user_id}</div>
                      <div className="text-sm text-muted-foreground">
                        Tier: {tester.tier}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Granted: {new Date(tester.granted_at).toLocaleDateString()}
                        {tester.expires_at && ` • Expires: ${new Date(tester.expires_at).toLocaleDateString()}`}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}