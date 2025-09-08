import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Scissors, Car, Gift, Sparkles, Heart, Clock, 
  MapPin, Calendar, DollarSign, Smile
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface ServiceBookingHubProps {
  isForDate?: boolean;
  partnerName?: string;
}

export default function ConciergeServicesHub({ isForDate = false, partnerName }: ServiceBookingHubProps) {
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [isBooking, setIsBooking] = useState(false);
  const { toast } = useToast();

  const beautyServices = [
    { id: "massage", name: "Relaxing Massage", icon: <Sparkles className="w-5 h-5" />, duration: "60-90 min", price: "$80-150" },
    { id: "haircut", name: "Hair Styling", icon: <Scissors className="w-5 h-5" />, duration: "45-90 min", price: "$50-200" },
    { id: "manicure", name: "Manicure & Pedicure", icon: <Heart className="w-5 h-5" />, duration: "60-90 min", price: "$40-80" },
    { id: "facial", name: "Rejuvenating Facial", icon: <Sparkles className="w-5 h-5" />, duration: "60-75 min", price: "$70-120" },
    { id: "waxing", name: "Professional Waxing", icon: <Smile className="w-5 h-5" />, duration: "30-60 min", price: "$30-100" },
    { id: "eyebrows", name: "Eyebrow Shaping", icon: <Sparkles className="w-5 h-5" />, duration: "30 min", price: "$25-50" },
    { id: "makeup", name: "Professional Makeup", icon: <Heart className="w-5 h-5" />, duration: "45-60 min", price: "$60-150" },
    { id: "spray-tan", name: "Spray Tan", icon: <Sparkles className="w-5 h-5" />, duration: "30 min", price: "$40-70" }
  ];

  const transportServices = [
    { id: "uber-premium", name: "Premium Ride", icon: <Car className="w-5 h-5" />, description: "Luxury vehicle with professional driver" },
    { id: "taxi", name: "Standard Taxi", icon: <Car className="w-5 h-5" />, description: "Reliable taxi service" },
    { id: "rideshare", name: "Rideshare Booking", icon: <Car className="w-5 h-5" />, description: "Uber/Lyft coordination" },
    { id: "airport-transfer", name: "Airport Transfer", icon: <Car className="w-5 h-5" />, description: "To/from airport with flight tracking" }
  ];

  const giftServices = [
    { id: "flowers", name: "Fresh Flowers", icon: <Gift className="w-5 h-5" />, description: "Beautiful bouquet delivered before your date", price: "$40-80" },
    { id: "chocolates", name: "Gourmet Chocolates", icon: <Gift className="w-5 h-5" />, description: "Premium chocolates from local chocolatiers", price: "$25-60" },
    { id: "wine", name: "Wine Selection", icon: <Gift className="w-5 h-5" />, description: "Curated wine to match the occasion", price: "$30-100" },
    { id: "jewelry", name: "Thoughtful Jewelry", icon: <Gift className="w-5 h-5" />, description: "Elegant piece for a special moment", price: "$50-200" },
    { id: "perfume", name: "Signature Scent", icon: <Gift className="w-5 h-5" />, description: "Premium fragrance selection", price: "$60-150" },
    { id: "book", name: "Meaningful Book", icon: <Gift className="w-5 h-5" />, description: "Personally selected book with inscription", price: "$20-40" }
  ];

  const handleServiceToggle = (serviceId: string) => {
    setSelectedServices(prev => 
      prev.includes(serviceId) 
        ? prev.filter(id => id !== serviceId)
        : [...prev, serviceId]
    );
  };

  const handleBookServices = async () => {
    if (selectedServices.length === 0) {
      toast({
        title: "No services selected",
        description: "Please select at least one service to book.",
        variant: "destructive"
      });
      return;
    }

    setIsBooking(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('concierge-book-services', {
        body: {
          services: selectedServices,
          isForDate,
          partnerName,
          totalTip: selectedServices.length // $1 per service
        }
      });

      if (error) throw error;

      toast({
        title: "Services booked! ✨",
        description: `Your concierge is organizing ${selectedServices.length} service(s). Payment of $${selectedServices.length} will be charged at midnight.`
      });

      setSelectedServices([]);
      
    } catch (error) {
      console.error('Service booking error:', error);
      toast({
        title: "Booking failed",
        description: "Unable to book services. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsBooking(false);
    }
  };

  const ServiceCard = ({ service, type }: { service: any, type: string }) => (
    <Card 
      className={`p-4 cursor-pointer transition-all border-2 ${
        selectedServices.includes(service.id) 
          ? 'border-primary bg-primary/5' 
          : 'border-muted hover:border-primary/50'
      }`}
      onClick={() => handleServiceToggle(service.id)}
    >
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {service.icon}
            <span className="font-medium">{service.name}</span>
          </div>
          {selectedServices.includes(service.id) && (
            <Badge variant="default">Selected</Badge>
          )}
        </div>
        
        <p className="text-sm text-muted-foreground">{service.description}</p>
        
        <div className="flex justify-between text-xs text-muted-foreground">
          {service.duration && (
            <div className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              <span>{service.duration}</span>
            </div>
          )}
          {service.price && (
            <div className="flex items-center gap-1">
              <DollarSign className="w-3 h-3" />
              <span>{service.price}</span>
            </div>
          )}
        </div>
      </div>
    </Card>
  );

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold">Your Personal Concierge</h2>
        <p className="text-lg text-muted-foreground">
          {isForDate 
            ? `Let us handle everything for your date with ${partnerName}. Beauty prep, transport, and thoughtful gifts - all organized seamlessly.`
            : "From beauty treatments to transport and gifts - we'll organize everything you need to look and feel your best."
          }
        </p>
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <DollarSign className="w-4 h-4" />
          <span>$1 concierge tip per service + venue costs • Charged at midnight</span>
        </div>
      </div>

      <Tabs defaultValue="beauty" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="beauty" className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            Beauty & Wellness
          </TabsTrigger>
          <TabsTrigger value="transport" className="flex items-center gap-2">
            <Car className="w-4 h-4" />
            Transport
          </TabsTrigger>
          <TabsTrigger value="gifts" className="flex items-center gap-2">
            <Gift className="w-4 h-4" />
            Gifts & Surprises
          </TabsTrigger>
        </TabsList>

        <TabsContent value="beauty" className="space-y-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {beautyServices.map((service) => (
              <ServiceCard key={service.id} service={service} type="beauty" />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="transport" className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            {transportServices.map((service) => (
              <ServiceCard key={service.id} service={service} type="transport" />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="gifts" className="space-y-4">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {giftServices.map((service) => (
              <ServiceCard key={service.id} service={service} type="gifts" />
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {selectedServices.length > 0 && (
        <div className="bg-gradient-to-r from-primary/10 to-secondary/10 p-6 rounded-lg">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-semibold mb-2">Ready to Book</h4>
              <p className="text-sm text-muted-foreground">
                {selectedServices.length} service(s) selected • Total tip: ${selectedServices.length}
              </p>
            </div>
            <Button 
              onClick={handleBookServices} 
              disabled={isBooking}
              size="lg"
              variant="hero"
              className="font-semibold"
            >
              {isBooking ? "Organizing..." : `Book Selected Services - $${selectedServices.length}`}
            </Button>
          </div>
        </div>
      )}

      <div className="bg-muted/50 p-4 rounded-lg">
        <h4 className="font-semibold mb-2">How It Works</h4>
        <ul className="text-sm space-y-1 text-muted-foreground">
          <li>• Select any services you need organized</li>
          <li>• Pay $1 tip per service for concierge coordination</li>
          <li>• We find the best providers in your area</li>
          <li>• Venues pay AmorifyAI commission, keeping your costs low</li>
          <li>• All charges processed at midnight daily</li>
          <li>• Sit back and enjoy - everything is handled for you!</li>
        </ul>
      </div>
    </div>
  );
}