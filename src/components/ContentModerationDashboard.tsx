import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Eye, AlertTriangle, CheckCircle, XCircle, Clock } from 'lucide-react';
import { toast } from 'sonner';

interface ModerationItem {
  id: string;
  content_type: string;
  content_id: string;
  user_id: string;
  content_text?: string;
  content_url?: string;
  moderation_status: string;
  ai_confidence_score?: number;
  violation_types?: string[];
  action_taken?: string;
  created_at: string;
  reviewed_at?: string;
}

export const ContentModerationDashboard = () => {
  const { user } = useAuth();
  const [items, setItems] = useState<ModerationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState('pending');

  useEffect(() => {
    if (user) {
      fetchModerationItems();
    }
  }, [user, selectedTab]);

  const fetchModerationItems = async () => {
    try {
      setLoading(true);
      const statusFilter = selectedTab === 'pending' ? 
        ['pending', 'review_needed', 'flagged'] : 
        selectedTab === 'approved' ? ['approved'] : 
        ['rejected', 'hidden'];

      const { data, error } = await supabase
        .from('content_moderation_queue')
        .select('*')
        .in('moderation_status', statusFilter)
        .order('created_at', { ascending: false })
        .limit(50);

      if (error) throw error;
      setItems(data || []);
    } catch (error) {
      console.error('Error fetching moderation items:', error);
      toast.error('Failed to load moderation items');
    } finally {
      setLoading(false);
    }
  };

  const handleModerationAction = async (itemId: string, action: 'approve' | 'reject' | 'hide') => {
    try {
      const status = action === 'approve' ? 'approved' : 
                    action === 'reject' ? 'rejected' : 'hidden';

      const { error } = await supabase
        .from('content_moderation_queue')
        .update({
          moderation_status: status,
          action_taken: action,
          reviewed_at: new Date().toISOString(),
          human_reviewer_id: user?.id
        })
        .eq('id', itemId);

      if (error) throw error;

      toast.success(`Content ${action}d successfully`);
      fetchModerationItems();
    } catch (error) {
      console.error('Error updating moderation status:', error);
      toast.error('Failed to update moderation status');
    }
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: 'secondary',
      review_needed: 'outline',
      flagged: 'destructive',
      approved: 'default',
      rejected: 'destructive',
      hidden: 'secondary'
    } as const;

    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      review_needed: 'bg-blue-100 text-blue-800',
      flagged: 'bg-red-100 text-red-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      hidden: 'bg-gray-100 text-gray-800'
    };

    return (
      <Badge 
        variant={variants[status as keyof typeof variants] || 'secondary'}
        className={colors[status as keyof typeof colors]}
      >
        {status.replace('_', ' ')}
      </Badge>
    );
  };

  const getConfidenceColor = (score?: number) => {
    if (!score) return 'text-muted-foreground';
    if (score > 0.8) return 'text-red-600';
    if (score > 0.5) return 'text-yellow-600';
    return 'text-green-600';
  };

  if (!user) {
    return (
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          Please sign in to access the moderation dashboard.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Content Moderation Dashboard</h1>
        <p className="text-muted-foreground">Review and moderate user-generated content</p>
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="pending" className="flex items-center gap-2">
            <Clock className="h-4 w-4" />
            Pending Review
          </TabsTrigger>
          <TabsTrigger value="approved" className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4" />
            Approved
          </TabsTrigger>
          <TabsTrigger value="rejected" className="flex items-center gap-2">
            <XCircle className="h-4 w-4" />
            Rejected/Hidden
          </TabsTrigger>
        </TabsList>

        <TabsContent value={selectedTab} className="space-y-4">
          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="text-muted-foreground mt-2">Loading moderation queue...</p>
            </div>
          ) : items.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <Eye className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-medium text-foreground mb-2">No items found</h3>
                <p className="text-muted-foreground">
                  No content items in this category at the moment.
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {items.map((item) => (
                <Card key={item.id} className="border border-border">
                  <CardHeader className="pb-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <CardTitle className="text-lg capitalize">
                          {item.content_type.replace('_', ' ')} Content
                        </CardTitle>
                        {getStatusBadge(item.moderation_status)}
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        {item.ai_confidence_score && (
                          <span className={getConfidenceColor(item.ai_confidence_score)}>
                            AI Confidence: {Math.round(item.ai_confidence_score * 100)}%
                          </span>
                        )}
                      </div>
                    </div>
                    <CardDescription>
                      Content ID: {item.content_id} | User: {item.user_id}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {item.content_text && (
                      <div>
                        <h4 className="font-medium text-foreground mb-2">Content Text:</h4>
                        <div className="bg-muted p-3 rounded-md text-sm">
                          {item.content_text}
                        </div>
                      </div>
                    )}

                    {item.content_url && (
                      <div>
                        <h4 className="font-medium text-foreground mb-2">Content URL:</h4>
                        <a 
                          href={item.content_url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="text-primary hover:underline text-sm"
                        >
                          {item.content_url}
                        </a>
                      </div>
                    )}

                    {item.violation_types && item.violation_types.length > 0 && (
                      <div>
                        <h4 className="font-medium text-foreground mb-2">Detected Violations:</h4>
                        <div className="flex flex-wrap gap-2">
                          {item.violation_types.map((violation) => (
                            <Badge key={violation} variant="destructive" className="text-xs">
                              {violation}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {selectedTab === 'pending' && (
                      <div className="flex gap-2 pt-4 border-t border-border">
                        <Button
                          onClick={() => handleModerationAction(item.id, 'approve')}
                          variant="outline"
                          className="bg-green-50 border-green-200 text-green-700 hover:bg-green-100"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Approve
                        </Button>
                        <Button
                          onClick={() => handleModerationAction(item.id, 'hide')}
                          variant="outline"
                          className="bg-yellow-50 border-yellow-200 text-yellow-700 hover:bg-yellow-100"
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          Hide
                        </Button>
                        <Button
                          onClick={() => handleModerationAction(item.id, 'reject')}
                          variant="outline"
                          className="bg-red-50 border-red-200 text-red-700 hover:bg-red-100"
                        >
                          <XCircle className="h-4 w-4 mr-2" />
                          Reject
                        </Button>
                      </div>
                    )}

                    <div className="text-xs text-muted-foreground pt-2 border-t border-border">
                      Created: {new Date(item.created_at).toLocaleString()}
                      {item.reviewed_at && (
                        <span className="ml-4">
                          Reviewed: {new Date(item.reviewed_at).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
};