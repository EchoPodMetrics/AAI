import { ReactNode, createContext, useContext, useEffect, useState } from "react";
import { PayPalScriptProvider } from "@paypal/react-paypal-js";
import { supabase } from "@/integrations/supabase/client";
import { getUserCurrency } from "@/utils/currency";
import { Alert, AlertDescription } from "@/components/ui/alert";

interface PayPalContextType {
  isPayPalAvailable: boolean;
}

const PayPalContext = createContext<PayPalContextType>({ isPayPalAvailable: false });

export const usePayPalContext = () => useContext(PayPalContext);

interface PayPalProviderProps {
  children: ReactNode;
}

export default function PayPalProvider({ children }: PayPalProviderProps) {
  const [clientId, setClientId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const userCurrency = getUserCurrency();

  useEffect(() => {
    fetchPayPalConfig();
  }, []);

  const fetchPayPalConfig = async () => {
    try {
      console.log('[AmorifyAI] Fetching PayPal configuration...');
      
      const { data, error } = await supabase.functions.invoke('paypal-config', {
        method: 'GET'
      });

      if (error) {
        console.error('[AmorifyAI] PayPal config error:', error);
        setError("PayPal temporarily unavailable");
        return;
      }

      if (data?.clientId) {
        setClientId(data.clientId);
        console.log('[AmorifyAI] PayPal configured successfully');
      } else {
        console.warn('[AmorifyAI] PayPal client ID not found - falling back to Stripe');
        setError("PayPal setup pending");
      }
    } catch (error) {
      console.error('[AmorifyAI] Error fetching PayPal config:', error);
      setError("PayPal configuration error");
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  // Always provide context, but indicate PayPal is not available
  const contextValue: PayPalContextType = {
    isPayPalAvailable: !error && !!clientId
  };

  if (error || !clientId) {
    return (
      <PayPalContext.Provider value={contextValue}>
        <div className="w-full">
          {error && (
            <Alert className="mb-4 border-amber-200 bg-amber-50">
              <AlertDescription className="text-amber-800">
                💳 PayPal {error}. Using Stripe as primary payment method.
              </AlertDescription>
            </Alert>
          )}
          {children}
        </div>
      </PayPalContext.Provider>
    );
  }

  return (
    <PayPalContext.Provider value={contextValue}>
      <PayPalScriptProvider
        options={{
          clientId: clientId,
          currency: userCurrency,
          intent: "subscription",
          vault: true
        }}
      >
        {children}
      </PayPalScriptProvider>
    </PayPalContext.Provider>
  );
}