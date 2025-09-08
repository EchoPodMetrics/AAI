import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.0";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Helper logging function
const logStep = (step: string, details?: any) => {
  const detailsStr = details ? ` - ${JSON.stringify(details)}` : '';
  console.log(`[CONCIERGE-BOOK-SERVICES] ${step}${detailsStr}`);
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const supabaseClient = createClient(
    Deno.env.get("SUPABASE_URL") ?? "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
    { auth: { persistSession: false } }
  );

  try {
    logStep("Service booking function started");

    const authHeader = req.headers.get("Authorization");
    if (!authHeader) throw new Error("No authorization header provided");

    const token = authHeader.replace("Bearer ", "");
    const { data: userData, error: userError } = await supabaseClient.auth.getUser(token);
    if (userError) throw new Error(`Authentication error: ${userError.message}`);
    
    const user = userData.user;
    if (!user?.email) throw new Error("User not authenticated");
    logStep("User authenticated", { userId: user.id, email: user.email });

    const { services, isForDate, partnerName, totalTip } = await req.json();
    logStep("Request parsed", { services, isForDate, partnerName, totalTip });

    // Define service details for booking
    const serviceDetails = {
      // Beauty Services
      massage: { category: "Beauty & Wellness", name: "Relaxing Massage", estimatedCost: "$80-150", duration: "60-90 min" },
      haircut: { category: "Beauty & Wellness", name: "Hair Styling", estimatedCost: "$50-200", duration: "45-90 min" },
      manicure: { category: "Beauty & Wellness", name: "Manicure & Pedicure", estimatedCost: "$40-80", duration: "60-90 min" },
      facial: { category: "Beauty & Wellness", name: "Rejuvenating Facial", estimatedCost: "$70-120", duration: "60-75 min" },
      waxing: { category: "Beauty & Wellness", name: "Professional Waxing", estimatedCost: "$30-100", duration: "30-60 min" },
      eyebrows: { category: "Beauty & Wellness", name: "Eyebrow Shaping", estimatedCost: "$25-50", duration: "30 min" },
      makeup: { category: "Beauty & Wellness", name: "Professional Makeup", estimatedCost: "$60-150", duration: "45-60 min" },
      "spray-tan": { category: "Beauty & Wellness", name: "Spray Tan", estimatedCost: "$40-70", duration: "30 min" },
      
      // Transport Services
      "uber-premium": { category: "Transport", name: "Premium Ride", estimatedCost: "$25-60", duration: "As needed" },
      taxi: { category: "Transport", name: "Standard Taxi", estimatedCost: "$15-40", duration: "As needed" },
      rideshare: { category: "Transport", name: "Rideshare Booking", estimatedCost: "$10-30", duration: "As needed" },
      "airport-transfer": { category: "Transport", name: "Airport Transfer", estimatedCost: "$40-80", duration: "As needed" },
      
      // Gift Services
      flowers: { category: "Gifts & Surprises", name: "Fresh Flowers", estimatedCost: "$40-80", duration: "Delivery" },
      chocolates: { category: "Gifts & Surprises", name: "Gourmet Chocolates", estimatedCost: "$25-60", duration: "Delivery" },
      wine: { category: "Gifts & Surprises", name: "Wine Selection", estimatedCost: "$30-100", duration: "Delivery" },
      jewelry: { category: "Gifts & Surprises", name: "Thoughtful Jewelry", estimatedCost: "$50-200", duration: "Delivery" },
      perfume: { category: "Gifts & Surprises", name: "Signature Scent", estimatedCost: "$60-150", duration: "Delivery" },
      book: { category: "Gifts & Surprises", name: "Meaningful Book", estimatedCost: "$20-40", duration: "Delivery" }
    };

    // Create service booking records
    const serviceBookings = services.map((serviceId: string) => ({
      user_id: user.id,
      service_type: serviceId,
      service_details: serviceDetails[serviceId as keyof typeof serviceDetails],
      concierge_tip: 1, // $1 per service
      status: "pending",
      is_for_date: isForDate || false,
      partner_name: partnerName || null,
      scheduled_for: new Date().toISOString(),
      payment_scheduled_for: getNextMidnight()
    }));

    // Log the concierge activity
    const { error: logError } = await supabaseClient
      .from('concierge_activity_log')
      .insert({
        user_id: user.id,
        action: 'services_booked',
        details: {
          services: serviceBookings,
          total_tip: totalTip,
          is_for_date: isForDate,
          partner_name: partnerName,
          payment_scheduled: getNextMidnight()
        }
      });

    if (logError) {
      logStep("Warning: Failed to log activity", { error: logError.message });
    }

    // Create a personalized response
    const serviceNames = services.map((id: string) => serviceDetails[id as keyof typeof serviceDetails]?.name).join(", ");
    
    const response = {
      success: true,
      message: isForDate 
        ? `Perfect! I'm organizing ${serviceNames} for your date with ${partnerName}. I'll coordinate with the best providers in your area and ensure everything is perfectly timed. You'll receive confirmation details within 2 hours, and payment of $${totalTip} will be processed at midnight.`
        : `Wonderful! I'm arranging ${serviceNames} for you. I'll find the perfect providers in your area and coordinate all the scheduling. You'll receive confirmation details within 2 hours, and payment of $${totalTip} will be processed at midnight.`,
      services_booked: serviceBookings.length,
      total_tip: totalTip,
      payment_time: "midnight tonight",
      next_steps: [
        "I'll contact premium providers in your area",
        "You'll receive booking confirmations within 2 hours", 
        "All services will be coordinated to fit your schedule",
        "Venues pay AmorifyAI commission, keeping your costs low"
      ]
    };

    logStep("Services successfully booked", { 
      servicesCount: serviceBookings.length, 
      totalTip,
      isForDate 
    });

    return new Response(JSON.stringify(response), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logStep("ERROR in concierge-book-services", { message: errorMessage });
    
    return new Response(JSON.stringify({ 
      error: errorMessage,
      success: false 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
});

function getNextMidnight(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(0, 0, 0, 0);
  return tomorrow.toISOString();
}