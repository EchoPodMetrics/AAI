import { useEffect, useMemo, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import PayPalProvider from './PayPalProvider';
import { PayPalButtons } from '@paypal/react-paypal-js';
import { Loader2, Wallet } from 'lucide-react';
import { formatCents, getUserCurrency, type Currency } from '@/utils/currency';

interface ChargeRow {
  id: string;
  charge_amount: number;
  payment_status: string;
  charged_at: string;
}

export default function ConciergePayAsYouGo() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [charges, setCharges] = useState<ChargeRow[]>([]);
  const [currency] = useState<Currency>(getUserCurrency());
  
  const formatPrice = (cents: number) => formatCents(cents, currency);
  const getPayPalAmount = (cents: number) => cents / 100;

  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);

  const loadPending = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const { data, error } = await supabase
        .rpc('get_pending_concierge_charges', { p_start: today, p_end: today });

      if (error) throw error;
      setCharges((data || []).map((r: any) => ({
        id: r.id,
        charge_amount: Number(r.charge_amount) || 0,
        payment_status: r.payment_status,
        charged_at: r.charged_at,
      })));

    } catch (err) {
      console.error('Load pending charges error', err);
      toast({ title: 'Error', description: 'Could not load charges', variant: 'destructive' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPending();
  }, []);

  const total = useMemo(() => {
    return charges.reduce((sum, c) => sum + (Number(c.charge_amount) || 0), 0);
  }, [charges]);

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin" /> Loading today's balance
          </CardTitle>
        </CardHeader>
      </Card>
    );
  }

  if (charges.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wallet className="w-4 h-4" /> Pay-As-You-Go Balance
          </CardTitle>
          <CardDescription>No pending charges for today.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Wallet className="w-4 h-4" /> Pay-As-You-Go Balance
            </CardTitle>
            <CardDescription>
              {charges.length} request(s) today • Total due: {formatPrice(total)}
            </CardDescription>
          </div>
          <Badge>Today</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-3">
        <PayPalProvider>
          <PayPalButtons
            style={{ layout: 'horizontal' }}
            disabled={total <= 0}
            createOrder={async () => {
              try {
                const amount = getPayPalAmount(total);
                const { data, error } = await supabase.functions.invoke('paypal-create-order', {
                  body: { amount, currency_code: currency }
                });
                if (error) throw error;
                return data.id;
              } catch (e: any) {
                console.error('PayPal create order error', e);
                toast({ title: 'Payment error', description: 'Could not create PayPal order', variant: 'destructive' });
                throw e;
              }
            }}
            onApprove={async (data) => {
              try {
                const { data: captureData, error: captureError } = await supabase.functions.invoke('paypal-capture-order', {
                  body: { order_id: data.orderID },
                });
                if (captureError) throw captureError;

                const { error: markError } = await supabase.functions.invoke('concierge-mark-charges-paid', {
                  body: { chargeIds: charges.map((c) => c.id) },
                });
                if (markError) throw markError;

                toast({ title: 'Payment successful', description: 'Today\'s balance settled. Thank you!' });
                setCharges([]);
              } catch (e: any) {
                console.error('Payment capture error', e);
                toast({ title: 'Payment error', description: 'Could not complete payment', variant: 'destructive' });
              }
            }}
          />
        </PayPalProvider>
        <div className="text-xs text-muted-foreground">
          Includes {formatPrice(1)} per request (+ optional tips when applicable). Charges settle daily for global coverage via PayPal.
        </div>
      </CardContent>
    </Card>
  );
}