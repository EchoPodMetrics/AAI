import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertTriangle, Ban, Flag } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface ReportBlockSystemProps {
  targetUserId: string;
  targetUserName?: string;
  context: 'profile' | 'message' | 'match';
  contentId?: string;
}

export const ReportBlockSystem: React.FC<ReportBlockSystemProps> = ({
  targetUserId,
  targetUserName = 'User',
  context,
  contentId
}) => {
  const [reportType, setReportType] = useState('');
  const [reportDetails, setReportDetails] = useState('');
  const [isReporting, setIsReporting] = useState(false);
  const [isBlocking, setIsBlocking] = useState(false);

  const reportTypes = [
    { value: 'harassment', label: 'Harassment or Bullying' },
    { value: 'inappropriate_content', label: 'Inappropriate Content' },
    { value: 'fake_profile', label: 'Fake Profile or Catfishing' },
    { value: 'spam', label: 'Spam or Scam' },
    { value: 'underage', label: 'Underage User' },
    { value: 'violence_threats', label: 'Violence or Threats' },
    { value: 'hate_speech', label: 'Hate Speech' },
    { value: 'other', label: 'Other' }
  ];

  const handleReport = async () => {
    if (!reportType) {
      toast.error('Please select a report reason');
      return;
    }

    setIsReporting(true);
    try {
      const { error } = await supabase.from('security_incidents').insert({
        incident_type: 'user_report',
        user_id: targetUserId,
        severity: reportType === 'violence_threats' || reportType === 'underage' ? 'high' : 'medium',
        incident_data: {
          report_type: reportType,
          details: reportDetails,
          context,
          content_id: contentId,
          reported_by: (await supabase.auth.getUser()).data.user?.id
        }
      });

      if (error) throw error;

      toast.success('Report submitted successfully. Our team will review it promptly.');
      setReportType('');
      setReportDetails('');
    } catch (error) {
      console.error('Error submitting report:', error);
      toast.error('Failed to submit report. Please try again.');
    } finally {
      setIsReporting(false);
    }
  };

  const handleBlock = async () => {
    setIsBlocking(true);
    try {
      const currentUser = await supabase.auth.getUser();
      if (!currentUser.data.user?.id) throw new Error('Not authenticated');

      // Add to blocked users in communication preferences
      const { data: prefs } = await supabase
        .from('communication_preferences')
        .select('blocked_users')
        .eq('user_id', currentUser.data.user.id)
        .single();

      const blockedUsers = prefs?.blocked_users || [];
      if (!blockedUsers.includes(targetUserId)) {
        blockedUsers.push(targetUserId);
      }

      const { error } = await supabase
        .from('communication_preferences')
        .upsert({
          user_id: currentUser.data.user.id,
          blocked_users: blockedUsers
        });

      if (error) throw error;

      toast.success(`${targetUserName} has been blocked successfully`);
    } catch (error) {
      console.error('Error blocking user:', error);
      toast.error('Failed to block user. Please try again.');
    } finally {
      setIsBlocking(false);
    }
  };

  return (
    <div className="flex gap-2">
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="text-destructive hover:text-destructive">
            <Flag className="h-4 w-4 mr-1" />
            Report
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              Report {targetUserName}
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">Reason for report</label>
              <Select value={reportType} onValueChange={setReportType}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a reason" />
                </SelectTrigger>
                <SelectContent>
                  {reportTypes.map((type) => (
                    <SelectItem key={type.value} value={type.value}>
                      {type.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-sm font-medium mb-2 block">Additional details (optional)</label>
              <Textarea
                placeholder="Provide any additional context about this incident..."
                value={reportDetails}
                onChange={(e) => setReportDetails(e.target.value)}
                rows={3}
              />
            </div>

            <div className="bg-muted p-3 rounded-lg text-sm text-muted-foreground">
              <p>All reports are reviewed by our safety team within 24 hours. False reports may result in account restrictions.</p>
            </div>

            <Button 
              onClick={handleReport} 
              disabled={isReporting || !reportType}
              className="w-full"
            >
              {isReporting ? 'Submitting...' : 'Submit Report'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Button 
        variant="destructive" 
        size="sm" 
        onClick={handleBlock}
        disabled={isBlocking}
      >
        <Ban className="h-4 w-4 mr-1" />
        {isBlocking ? 'Blocking...' : 'Block'}
      </Button>
    </div>
  );
};