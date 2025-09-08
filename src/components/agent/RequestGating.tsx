import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CreditCard, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface RequestGatingProps {
  isOpen: boolean;
  onClose: () => void;
  onPaymentComplete: () => void;
}

export default function RequestGating({ isOpen, onClose, onPaymentComplete }: RequestGatingProps) {
  const [loading, setLoading] = useState(false);

  const handlePayment = async () => {
    setLoading(true);
    try {
      console.log('[RequestGating] Creating PayPal order for $1 request');
      
      const { data, error } = await supabase.functions.invoke('create-paypal-order', {
        body: { amountCents: 100 }
      });

      if (error) throw error;

      if (data?.approveUrl) {
        console.log('[RequestGating] Redirecting to PayPal:', data.approveUrl);
        // Store callback for when user returns
        sessionStorage.setItem('payg_callback', 'request_payment');
        window.location.href = data.approveUrl;
      } else {
        throw new Error('No approval URL received');
      }
    } catch (error) {
      console.error('[RequestGating] Payment error:', error);
      toast.error("Failed to create payment. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CreditCard className="w-5 h-5" />
            Request Limit Reached
          </DialogTitle>
          <DialogDescription>
            You've used all your included requests this month. Pay $1 to continue with this request.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <Alert>
            <AlertDescription>
              <strong>Pay-As-You-Go:</strong> $1.00 per additional request beyond your plan's included allowance.
            </AlertDescription>
          </Alert>
          
          <div className="flex flex-col gap-3">
            <Button 
              onClick={handlePayment}
              disabled={loading}
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4 mr-2" />
                  Pay $1.00 to Continue
                </>
              )}
            </Button>
            
            <Button 
              variant="outline" 
              onClick={onClose}
              disabled={loading}
              className="w-full"
            >
              Cancel Request
            </Button>
          </div>
          
          <p className="text-sm text-muted-foreground text-center">
            Consider upgrading your plan for more included requests per month.
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}