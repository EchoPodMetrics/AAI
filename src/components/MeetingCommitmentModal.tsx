import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Calendar as CalendarIcon, AlertTriangle, Heart, Shield } from "lucide-react";

interface MeetingCommitmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCommit: (data: {
    meetingDate: Date;
    stdWaiver: boolean;
  }) => void;
  partnerVerificationScore: number;
}

export function MeetingCommitmentModal({ 
  isOpen, 
  onClose, 
  onCommit,
  partnerVerificationScore 
}: MeetingCommitmentModalProps) {
  const [meetingDate, setMeetingDate] = useState<Date>();
  const [stdWaiver, setStdWaiver] = useState(false);
  const [hasStdTest, setHasStdTest] = useState(false);

  const handleCommit = () => {
    if (!meetingDate) return;
    
    onCommit({
      meetingDate,
      stdWaiver
    });
    
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5 text-red-500" />
            Commit to Meeting
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              By committing to meet, you agree to exchange personal information 
              after your first meeting. Both parties must commit before meeting details are shared.
            </AlertDescription>
          </Alert>

          <div>
            <Label className="text-sm font-medium">
              Preferred Meeting Date
            </Label>
            <Calendar
              mode="single"
              selected={meetingDate}
              onSelect={setMeetingDate}
              disabled={(date) => date < new Date()}
              className="rounded-md border mt-2"
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="std-test"
                checked={hasStdTest}
                onCheckedChange={(checked) => setHasStdTest(checked === true)}
              />
              <Label htmlFor="std-test" className="text-sm">
                I have a recent STD test (recommended)
              </Label>
            </div>

            {!hasStdTest && (
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="std-waiver"
                  checked={stdWaiver}
                  onCheckedChange={(checked) => setStdWaiver(checked === true)}
                />
                <Label htmlFor="std-waiver" className="text-sm">
                  I waive the STD test requirement for this meeting
                </Label>
              </div>
            )}

            {!hasStdTest && !stdWaiver && (
              <Alert variant="destructive">
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  For safety, we recommend recent STD testing before meeting. 
                  You can waive this requirement if both parties agree.
                </AlertDescription>
              </Alert>
            )}
          </div>

          <div className="flex gap-2">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button 
              onClick={handleCommit} 
              disabled={!meetingDate}
              className="flex-1"
            >
              Commit to Meet
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}