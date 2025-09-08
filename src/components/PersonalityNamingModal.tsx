import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Heart, DollarSign, Gift, AlertTriangle } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface ConciergePersonality {
  id: string;
  name: string;
  description: string;
  personality_type: string;
  communication_style: string;
  traits: any;
  avatar_emoji: string;
  price: number;
  is_active: boolean;
}

interface PersonalityNamingModalProps {
  isOpen: boolean;
  onClose: () => void;
  personality: ConciergePersonality | null;
  serviceType: string;
  onSuccess?: (customName: string, changeInfo: any) => void;
}

export default function PersonalityNamingModal({ 
  isOpen, 
  onClose, 
  personality, 
  serviceType, 
  onSuccess 
}: PersonalityNamingModalProps) {
  const [customName, setCustomName] = useState("");
  const [loading, setLoading] = useState(false);
  const [changeInfo, setChangeInfo] = useState<any>(null);
  const { toast } = useToast();

  const handleConfirmSelection = async () => {
    if (!personality) return;

    setLoading(true);
    try {
      // Call our new change personality function
      const { data, error } = await supabase.rpc('change_personality_with_charging', {
        p_personality_id: personality.id,
        p_service_type: serviceType,
        p_custom_name: customName || personality.name
      });

      if (error) throw error;

      const result = data as any;
      setChangeInfo(result);

      if (result.success) {
        toast({
          title: result.charge_amount > 0 ? "Personality Changed - $1.00 Charged" : "Personality Selected!",
          description: `${customName || personality.name} is now your ${serviceType === 'concierge' ? 'dating concierge' : 'life assistant'}!`,
        });

        onSuccess?.(customName || personality.name, result);
        onClose();
      } else {
        throw new Error(result.error || 'Selection failed');
      }
    } catch (error) {
      console.error('Error selecting personality:', error);
      toast({
        title: "Selection Failed",
        description: "Please try again",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  if (!personality) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-3">
            <span className="text-3xl">{personality.avatar_emoji}</span>
            <div>
              <div>Name Your AI Assistant</div>
              <div className="text-sm font-normal text-muted-foreground">
                {personality.name}
              </div>
            </div>
          </DialogTitle>
          <DialogDescription>
            Give your AI personality a custom name that feels right to you!
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Personality Preview */}
          <div className="bg-muted/50 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-2">
              <Badge variant="secondary">{personality.personality_type}</Badge>
              <Badge variant="outline">{personality.communication_style}</Badge>
            </div>
            <p className="text-sm text-muted-foreground">{personality.description}</p>
          </div>

          {/* Custom Name Input */}
          <div className="space-y-2">
            <Label htmlFor="customName">Custom Name (Optional)</Label>
            <Input
              id="customName"
              placeholder={`e.g., "My ${personality.name}", "Sarah", "Alex"`}
              value={customName}
              onChange={(e) => setCustomName(e.target.value)}
              className="text-center"
            />
            <p className="text-xs text-muted-foreground text-center">
              Leave blank to use "{personality.name}"
            </p>
          </div>

          {/* Pricing Info */}
          <Alert>
            <Gift className="h-4 w-4" />
            <AlertDescription>
              <div className="space-y-1">
                <div className="font-semibold">Personality Changes:</div>
                <div className="text-sm">
                  • First change: <span className="font-semibold text-green-600">FREE</span>
                </div>
                <div className="text-sm">
                  • Additional changes: <span className="font-semibold">$1.00 each</span>
                </div>
              </div>
            </AlertDescription>
          </Alert>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button variant="outline" onClick={onClose} className="flex-1">
              Cancel
            </Button>
            <Button 
              onClick={handleConfirmSelection} 
              disabled={loading}
              className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              {loading ? (
                "Selecting..."
              ) : (
                <>
                  <Heart className="mr-2 h-4 w-4" />
                  Confirm Selection
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}