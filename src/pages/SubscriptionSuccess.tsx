import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { CheckCircle, Loader2 } from "lucide-react";
import { toast } from "@/hooks/use-toast";

export default function SubscriptionSuccess() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isVerifying, setIsVerifying] = useState(true);
  
  useEffect(() => {
    // Simple success confirmation - real verification would happen via webhook
    const timer = setTimeout(() => {
      setIsVerifying(false);
      toast({
        title: "Subscription Activated!",
        description: "Your premium features are now available.",
        variant: "default",
      });
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  if (isVerifying) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="max-w-md mx-auto text-center space-y-6">
          <Loader2 className="h-12 w-12 animate-spin mx-auto text-primary" />
          <div className="space-y-2">
            <h1 className="text-2xl font-bold">Finalizing Your Subscription</h1>
            <p className="text-muted-foreground">
              We're confirming your payment and activating your premium features...
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background flex items-center justify-center">
      <div className="max-w-md mx-auto text-center space-y-6">
        <CheckCircle className="h-16 w-16 text-green-500 mx-auto" />
        <div className="space-y-2">
          <h1 className="text-3xl font-bold text-green-600">Success!</h1>
          <p className="text-lg">Your subscription has been activated</p>
          <p className="text-muted-foreground">
            Welcome to AmorifyAI Premium! Your enhanced features are now available.
          </p>
        </div>
        <div className="space-y-3">
          <Button 
            onClick={() => navigate('/persona')} 
            className="w-full"
            size="lg"
          >
            Start Using Premium Features
          </Button>
          <Button 
            onClick={() => navigate('/subscription')} 
            variant="outline"
            className="w-full"
          >
            Manage Subscription
          </Button>
        </div>
      </div>
    </div>
  );
}