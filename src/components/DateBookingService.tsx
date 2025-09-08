import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { MapPin, Clock, Calendar, DollarSign, CheckCircle, Users, Building, Mail, Phone } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { formatCents, getUserCurrency, type Currency } from "@/utils/currency";

interface DateBookingServiceProps {
  matchId: string;
  partnerName: string;
  isInitiator?: boolean;
}

interface DateOption {
  id: string;
  type: string;
  title: string;
  description: string;
  estimatedCost: string;
  duration: string;
  venues: string[];
  icon: React.ReactNode;
}

const dateOptions: DateOption[] = [
  {
    id: "dinner",
    type: "Dinner Date",
    title: "Romantic Dinner Experience",
    description: "Intimate dining at carefully selected restaurants with ambiance perfect for deep conversation",
    estimatedCost: "$80-150 per person",
    duration: "2-3 hours",
    venues: ["Fine dining restaurants", "Cozy bistros", "Rooftop dining"],
    icon: <Calendar className="w-5 h-5" />
  },
  {
    id: "coffee",
    type: "Coffee & Connection",
    title: "Casual Coffee Date",
    description: "Relaxed atmosphere for comfortable conversation in charming local coffee shops",
    estimatedCost: "$15-30 per person",
    duration: "1-2 hours", 
    venues: ["Artisan coffee shops", "Bookstore cafes", "Garden cafes"],
    icon: <Clock className="w-5 h-5" />
  },
  {
    id: "adventure",
    type: "Shared Adventure",
    title: "Activity-Based Date",
    description: "Create memories together through shared experiences and activities",
    estimatedCost: "$40-80 per person",
    duration: "3-4 hours",
    venues: ["Art galleries", "Mini golf", "Cooking classes", "Wine tasting"],
    icon: <MapPin className="w-5 h-5" />
  },
  {
    id: "weekend",
    type: "Weekend Getaway",
    title: "Romantic Weekend Experience",
    description: "Multi-day experience with accommodation, dining, and curated activities",
    estimatedCost: "$300-600 per person",
    duration: "2-3 days",
    venues: ["Boutique hotels", "B&Bs", "Resort experiences"],
    icon: <Users className="w-5 h-5" />
  }
];

export default function DateBookingService({ matchId, partnerName, isInitiator = false }: DateBookingServiceProps) {
  const [selectedOption, setSelectedOption] = useState<string>("");
  const [isBooking, setIsBooking] = useState(false);
  const [preferences, setPreferences] = useState("");
  const [showBusinessForm, setShowBusinessForm] = useState(false);
  const [businessDetails, setBusinessDetails] = useState({
    name: "",
    email: "",
    phone: ""
  });
  const { toast } = useToast();
  const [currency] = useState<Currency>(getUserCurrency());
  const formatPrice = (cents: number) => formatCents(cents, currency);

  const handleBookDate = async () => {
    if (!selectedOption) {
      toast({
        title: "Please select a date option",
        description: "Choose the type of date you'd like to plan together.",
        variant: "destructive"
      });
      return;
    }

    setIsBooking(true);
    
    try {
      // Get user profile for display name
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) throw new Error('Not authenticated');

      // If business details provided, email them first
      if (businessDetails.name && businessDetails.email) {
        const selectedDateOption = dateOptions.find(o => o.id === selectedOption);
        const estimatedAmount = 100; // Rough estimate for business communication

        const { data: emailData, error: emailError } = await supabase.functions.invoke('business-email-notification', {
          body: {
            business_name: businessDetails.name,
            business_email: businessDetails.email,
            business_phone: businessDetails.phone,
            service_type: selectedDateOption?.type || selectedOption,
            booking_amount: estimatedAmount,
            booking_details: preferences,
            user_name: user.email || 'AmorifyAI Client'
          }
        });

        if (emailError) {
          console.error('Business email error:', emailError);
          toast({
            title: "Business contact error",
            description: "Could not contact the specified business. Proceeding with general venue search.",
            variant: "destructive"
          });
        } else {
          toast({
            title: "Business contacted! 📧",
            description: `We've sent a booking request to ${businessDetails.name}. They'll need to agree to our finder's fee before we can proceed.`
          });
        }
      }

      // Continue with regular date booking
      const { data, error } = await supabase.functions.invoke('concierge-schedule-dates', {
        body: {
          matchId,
          dateType: selectedOption,
          preferences,
          partnerName,
          businessDetails: businessDetails.name ? businessDetails : null
        }
      });

      if (error) throw error;

      toast({
        title: "Date booking initiated! 🎉",
        description: `Your concierge is now planning the perfect ${selectedOption} experience. You'll receive details within 24 hours.`
      });
      
    } catch (error) {
      console.error('Date booking error:', error);
      toast({
        title: "Booking failed",
        description: "Unable to initiate date booking. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsBooking(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-6">
      <div className="text-center space-y-4">
        <h2 className="text-3xl font-bold">Plan Your First Date</h2>
          <p className="text-lg text-muted-foreground">
            {isInitiator 
              ? `You're planning a date with ${partnerName}! Choose your preferred experience and our concierge will handle all the details.`
              : `${partnerName} has invited you on a date! They'll choose the experience and both of you split the ${formatPrice(2)} concierge fee.`
            }
          </p>
          <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
            <DollarSign className="w-4 h-4" />
            <span>Concierge service: {formatPrice(2)} per person + venue costs</span>
          </div>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-sm text-blue-800">
            <strong>New:</strong> Businesses pay AmorifyAI a small finder's fee (1% or {formatPrice(1)} minimum) to help reduce your costs. Venues only pay if the date happens successfully!
          </div>
      </div>

      {isInitiator && (
        <div className="space-y-4">
          <h3 className="text-xl font-semibold">Choose Your Date Experience</h3>
          <div className="grid md:grid-cols-2 gap-4">
            {dateOptions.map((option) => (
              <Card 
                key={option.id}
                className={`p-6 cursor-pointer transition-all border-2 ${
                  selectedOption === option.id 
                    ? 'border-primary bg-primary/5' 
                    : 'border-muted hover:border-primary/50'
                }`}
                onClick={() => setSelectedOption(option.id)}
              >
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    {option.icon}
                    <div>
                      <Badge variant="outline">{option.type}</Badge>
                      {selectedOption === option.id && (
                        <CheckCircle className="w-5 h-5 text-primary ml-2 inline" />
                      )}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold">{option.title}</h4>
                    <p className="text-sm text-muted-foreground mt-1">{option.description}</p>
                  </div>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Estimated cost:</span>
                      <span className="font-medium">{option.estimatedCost}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Duration:</span>
                      <span className="font-medium">{option.duration}</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Venues: </span>
                      <span className="font-medium">{option.venues.join(", ")}</span>
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {selectedOption && !showBusinessForm && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">
                  Special preferences or requirements?
                </label>
                <textarea
                  value={preferences}
                  onChange={(e) => setPreferences(e.target.value)}
                  placeholder="Any dietary restrictions, accessibility needs, location preferences, or special requests..."
                  className="w-full p-3 border rounded-lg resize-none h-24"
                />
              </div>

              <div className="bg-gradient-to-r from-primary/10 to-secondary/10 p-6 rounded-lg">
                <h4 className="font-semibold mb-2">What happens next?</h4>
                <ul className="text-sm space-y-1 text-muted-foreground">
                  <li>• Both you and {partnerName} pay {formatPrice(2)} for concierge service</li>
                  <li>• Our AI concierge contacts partner venues for availability and special rates</li>
                  <li>• You receive detailed date plans within 24 hours</li>
                  <li>• Venues pay AmorifyAI a small finder's fee (1% or {formatPrice(1)} minimum), helping keep our service affordable</li>
                  <li>• You both enjoy a perfectly planned first date!</li>
                </ul>
              </div>

              <Button 
                onClick={() => setShowBusinessForm(true)}
                size="lg"
                className="w-full"
              >
                Continue to Business Details
              </Button>
            </div>
          )}

          {selectedOption && showBusinessForm && (
            <div className="space-y-6">
              <Card className="p-6">
                <h4 className="font-semibold mb-4 flex items-center gap-2">
                  <Building className="w-5 h-5" />
                  Business Contact Information
                </h4>
                <p className="text-sm text-muted-foreground mb-4">
                  If you have a specific venue in mind, provide their details below. Our AI will contact them with a booking request and finder's fee agreement.
                </p>
                
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="business-name" className="flex items-center gap-2">
                      <Building className="w-4 h-4" />
                      Business Name (Optional)
                    </Label>
                    <Input
                      id="business-name"
                      value={businessDetails.name}
                      onChange={(e) => setBusinessDetails(prev => ({ ...prev, name: e.target.value }))}
                      placeholder="e.g., Romantic Restaurant Downtown"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="business-email" className="flex items-center gap-2">
                      <Mail className="w-4 h-4" />
                      Business Email (Optional)
                    </Label>
                    <Input
                      id="business-email"
                      type="email"
                      value={businessDetails.email}
                      onChange={(e) => setBusinessDetails(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="e.g., bookings@restaurant.com"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="business-phone" className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      Business Phone (Optional)
                    </Label>
                    <Input
                      id="business-phone"
                      type="tel"
                      value={businessDetails.phone}
                      onChange={(e) => setBusinessDetails(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="e.g., +1 (555) 123-4567"
                    />
                  </div>
                </div>

                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mt-4 text-sm text-amber-800">
                  <strong>Note:</strong> If you don't provide business details, our AI will search for and contact suitable venues in your area based on your preferences.
                </div>
              </Card>

              <Button 
                onClick={handleBookDate} 
                disabled={isBooking}
                size="lg"
                className="w-full"
              >
                {isBooking ? "Contacting Venues..." : `Book ${dateOptions.find(o => o.id === selectedOption)?.type} - ${formatPrice(2)}`}
              </Button>
              
              <Button 
                variant="outline"
                onClick={() => setShowBusinessForm(false)}
                className="w-full"
              >
                Back to Date Options
              </Button>
            </div>
          )}
        </div>
      )}

      {!isInitiator && (
        <Card className="p-6 text-center space-y-4">
          <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
            <Calendar className="w-8 h-8 text-primary" />
          </div>
          <div>
            <h3 className="text-xl font-semibold mb-2">Date Invitation Pending</h3>
            <p className="text-muted-foreground">
              {partnerName} is choosing the perfect date experience for both of you. 
              You'll be notified once they've made their selection and the concierge begins planning.
            </p>
          </div>
          <div className="bg-muted/50 p-4 rounded-lg">
            <p className="text-sm text-muted-foreground">
              💡 <strong>How it works:</strong> The person who initiates the date gets to choose the experience, 
              but both participants split the {formatPrice(2)} concierge fee equally. Fair and simple!
            </p>
          </div>
        </Card>
      )}
    </div>
  );
}