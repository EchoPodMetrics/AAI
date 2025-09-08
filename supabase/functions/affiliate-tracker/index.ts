import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.7.1'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { action, item_id, item_url, affiliate_url, price, category, userId } = await req.json()

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    )

    // Get user if authenticated
    let user = null;
    if (req.headers.get('authorization')) {
      const authClient = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_ANON_KEY') ?? ''
      )
      const authHeader = req.headers.get('Authorization')!
      const token = authHeader.replace('Bearer ', '')
      const { data } = await authClient.auth.getUser(token)
      user = data.user
    }

    if (action === 'track_click') {
      // Calculate potential finder's fee (minimum $1 or 1% of price)
      const finderFee = price ? Math.max(1.00, price * 0.01) : 0;

      // Log the click for tracking
      const clickData = {
        user_id: user?.id || null,
        item_id,
        item_url,
        affiliate_url,
        price,
        category,
        finder_fee: finderFee,
        clicked_at: new Date().toISOString(),
        ip_address: req.headers.get('x-forwarded-for') || 'unknown',
        user_agent: req.headers.get('user-agent') || 'unknown'
      };

      // In production, you'd save this to a tracking table
      console.log('Affiliate click tracked:', clickData);

      return new Response(
        JSON.stringify({ 
          success: true, 
          finder_fee: finderFee,
          redirect_url: affiliate_url || item_url
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    if (action === 'track_purchase') {
      // This would be called by webhook when a purchase is confirmed
      const { purchase_amount, commission_amount, order_id } = await req.json();
      
      const finderFee = Math.max(1.00, purchase_amount * 0.01);

      // Create a record in business_booking_fees table for tracking
      const { data, error } = await supabase
        .from('business_booking_fees')
        .insert({
          user_id: user?.id,
          business_name: 'Affiliate Partner',
          business_email: 'affiliate@partner.com',
          service_type: 'affiliate_purchase',
          booking_amount: purchase_amount,
          finder_fee_amount: finderFee,
          finder_fee_percentage: finderFee / purchase_amount * 100,
          payment_status: 'completed',
          booking_reference: order_id
        });

      if (error) {
        console.error('Error recording affiliate purchase:', error);
        throw error;
      }

      return new Response(
        JSON.stringify({ 
          success: true, 
          finder_fee: finderFee,
          purchase_tracked: true
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    if (action === 'get_stats') {
      // Get affiliate performance stats for dashboard
      const { data: affiliateStats } = await supabase
        .from('business_booking_fees')
        .select('*')
        .eq('service_type', 'affiliate_purchase')
        .gte('created_at', new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString());

      const totalCommissions = affiliateStats?.reduce((sum, record) => sum + (record.finder_fee_amount || 0), 0) || 0;
      const totalPurchases = affiliateStats?.length || 0;

      return new Response(
        JSON.stringify({ 
          success: true,
          stats: {
            total_commissions: totalCommissions,
            total_purchases: totalPurchases,
            average_commission: totalPurchases > 0 ? totalCommissions / totalPurchases : 0,
            period: '30_days'
          }
        }),
        { 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        },
      )
    }

    return new Response(
      JSON.stringify({ error: 'Invalid action' }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      },
    )

  } catch (error) {
    return new Response(
      JSON.stringify({ 
        error: error.message,
        success: false 
      }),
      { 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      },
    )
  }
})