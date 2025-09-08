import { Button } from "@/components/ui/button";

interface SubscriptionStatusProps {
  subscriptionStatus: {
    subscribed: boolean;
    subscription_tier?: string;
    subscription_end?: string;
    hasTesterAccess?: boolean;
    testerExpires?: string;
  };
  onManageSubscription: () => void;
  onRefreshStatus: () => void;
}

export default function SubscriptionStatus({
  subscriptionStatus,
  onManageSubscription,
  onRefreshStatus
}: SubscriptionStatusProps) {
  if (!subscriptionStatus.subscribed) return null;

  const displayTier = subscriptionStatus.hasTesterAccess 
    ? `Tester Access (${subscriptionStatus.subscription_tier})` 
    : subscriptionStatus.subscription_tier;

  const expirationDate = subscriptionStatus.hasTesterAccess 
    ? subscriptionStatus.testerExpires 
    : subscriptionStatus.subscription_end;

  return (
    <div className="mb-8 p-4 bg-primary/5 border border-primary/20 rounded-lg">
      <div className="text-center">
        <h3 className="text-lg font-semibold text-primary mb-2">
          Current Access: {displayTier}
        </h3>
        {expirationDate && (
          <p className="text-sm text-muted-foreground">
            {subscriptionStatus.hasTesterAccess ? 'Tester access until' : 'Valid until'}: {new Date(expirationDate).toLocaleDateString()}
          </p>
        )}
        {!subscriptionStatus.hasTesterAccess && (
          <Button 
            onClick={onManageSubscription}
            variant="outline" 
            className="mt-3 mr-2"
          >
            Manage Subscription
          </Button>
        )}
        <Button 
          onClick={onRefreshStatus}
          variant="ghost" 
          className="mt-3"
        >
          Refresh Status
        </Button>
      </div>
    </div>
  );
}