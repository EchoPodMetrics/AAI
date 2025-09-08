import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { XCircle } from "lucide-react";

export default function SubscriptionCancel() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="max-w-md mx-auto text-center space-y-6">
        <XCircle className="h-16 w-16 text-amber-500 mx-auto" />
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-amber-600">Subscription Cancelled</h1>
          <p className="text-lg">No worries, you can try again anytime</p>
          <p className="text-muted-foreground">
            Your subscription was not processed. You can return to choose a plan whenever you're ready.
          </p>
        </div>
        <div className="space-y-3">
          <Button 
            onClick={() => navigate('/subscription')} 
            className="w-full"
            size="lg"
          >
            View Plans Again
          </Button>
          <Button 
            onClick={() => navigate('/persona')} 
            variant="outline"
            className="w-full"
          >
            Continue with Free Plan
          </Button>
        </div>
      </div>
    </div>
  );
}