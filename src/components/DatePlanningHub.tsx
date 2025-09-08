import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { 
  MapPin, 
  Calendar, 
  Clock, 
  DollarSign, 
  Star, 
  Users, 
  Heart, 
  Coffee, 
  Utensils, 
  Camera,
  Music,
  Gamepad2,
  Sparkles,
  Phone,
  ExternalLink,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useConciergePersonality } from "@/hooks/useConciergePersonality";

interface DatePlan {
  id: string;
  title: string;
  description: string;
  duration: string;
  budget_range: string;
  activity_type: string;
  venues: Venue[];
  timeline: TimelineItem[];
  conversation_starters: string[];
  backup_options: string[];
  special_notes: string[];
}

interface Venue {
  name: string;
  type: string;
  address: string;
  price_range: string;
  rating: number;
  phone?: string;
  website?: string;
  description: string;
  why_recommended: string;
  booking_notes: string;
  estimated_cost: string;
}

interface TimelineItem {
  time: string;
  activity: string;
  location: string;
  duration: string;
  notes: string;
}

interface DatePreferences {
  budget: string;
  activity_type: string;
  duration: string;
  location_preference: string;
  special_requirements: string;
  partner_interests: string[];
  date_atmosphere: string;
}

const activityTypes = [
  { value: 'casual', label: 'Casual & Relaxed', icon: <Coffee className="w-4 h-4" /> },
  { value: 'romantic', label: 'Romantic', icon: <Heart className="w-4 h-4" /> },
  { value: 'adventure', label: 'Adventure', icon: <Camera className="w-4 h-4" /> },
  { value: 'cultural', label: 'Cultural', icon: <Music className="w-4 h-4" /> },
  { value: 'active', label: 'Active & Fun', icon: <Gamepad2 className="w-4 h-4" /> },
  { value: 'dining', label: 'Food & Dining', icon: <Utensils className="w-4 h-4" /> }
];

const budgetRanges = [
  { value: 'budget', label: '$20-50', description: 'Coffee, casual activities' },
  { value: 'moderate', label: '$50-100', description: 'Nice dinner, activities' },
  { value: 'premium', label: '$100-200', description: 'Fine dining, experiences' },
  { value: 'luxury', label: '$200+', description: 'High-end experiences' }
];

export default function DatePlanningHub() {
  const [preferences, setPreferences] = useState<DatePreferences>({
    budget: 'moderate',
    activity_type: 'casual',
    duration: '3-4 hours',
    location_preference: '',
    special_requirements: '',
    partner_interests: [],
    date_atmosphere: 'relaxed'
  });
  const [datePlans, setDatePlans] = useState<DatePlan[]>([]);
  const [selectedPlan, setSelectedPlan] = useState<DatePlan | null>(null);
  const [loading, setLoading] = useState(false);
  const [generating, setGenerating] = useState(false);
  const { user } = useAuth();
  const { activePersonality, chargeForRequest } = useConciergePersonality();
  const { toast } = useToast();

  const generateDatePlans = async () => {
    if (!user || !activePersonality) {
      toast({
        title: "Authentication Required",
        description: "Please select a concierge personality first",
        variant: "destructive"
      });
      return;
    }

    // Charge for the date planning service
    const charged = await chargeForRequest('date_planning', {
      preferences,
      plan_count: 3
    });

    if (!charged) {
      toast({
        title: "Payment Required",
        description: "Unable to charge for date planning service",
        variant: "destructive"
      });
      return;
    }

    setGenerating(true);

    try {
      const { data, error } = await supabase.functions.invoke('date-planning', {
        body: {
          personality_id: activePersonality.id,
          preferences,
          action: 'generate_plans',
          plan_count: 3
        }
      });

      if (error) throw error;

      setDatePlans(data.plans);
      setSelectedPlan(data.plans[0]);

      toast({
        title: "Date Plans Ready! 💕",
        description: `Generated ${data.plans.length} personalized date ideas for you`,
      });
    } catch (error) {
      console.error('Error generating date plans:', error);
      toast({
        title: "Planning Error",
        description: "Failed to generate date plans. Please try again.",
        variant: "destructive"
      });
    } finally {
      setGenerating(false);
    }
  };

  const bookVenue = async (venue: Venue, plan: DatePlan) => {
    setLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('date-planning', {
        body: {
          personality_id: activePersonality?.id,
          action: 'book_venue',
          venue_data: venue,
          plan_data: plan,
          user_preferences: preferences
        }
      });

      if (error) throw error;

      toast({
        title: "Booking Initiated! 📞",
        description: data.booking_status === 'confirmed' 
          ? "Venue booked successfully!"
          : "Booking request sent. You'll receive confirmation shortly.",
      });

      // Log the booking attempt
      await supabase
        .from('service_bookings')
        .insert({
          user_id: user?.id!,
          service_type: 'venue_booking',
          service_details: {
            venue_name: venue.name,
            venue_type: venue.type,
            date_plan_title: plan.title,
            estimated_cost: venue.estimated_cost
          } as any,
          venue_details: venue as any,
          concierge_tip: 2.00,
          venue_cost: parseFloat(venue.estimated_cost.replace(/[^0-9.]/g, '')) || 0,
          is_for_date: true,
          payment_scheduled_for: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
        });

    } catch (error) {
      console.error('Error booking venue:', error);
      toast({
        title: "Booking Error",
        description: "Failed to book venue. Please try calling directly.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getPriceRangeColor = (range: string) => {
    switch (range.toLowerCase()) {
      case '$': return "text-green-600";
      case '$$': return "text-yellow-600";
      case '$$$': return "text-orange-600";
      case '$$$$': return "text-red-600";
      default: return "text-muted-foreground";
    }
  };

  const getActivityIcon = (type: string) => {
    const activity = activityTypes.find(a => a.value === type);
    return activity?.icon || <Heart className="w-4 h-4" />;
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
            AI Date Planning Center
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Get personalized date plans with venue recommendations, booking assistance, and conversation starters
          </p>
        </div>

        {/* Date Preferences Form */}
        {datePlans.length === 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                Tell Us About Your Ideal Date
              </CardTitle>
              <CardDescription>
                Share your preferences and we'll create perfect date plans for you
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Budget Selection */}
                <div className="space-y-3">
                  <label className="text-sm font-medium">Budget Range</label>
                  <div className="grid grid-cols-2 gap-2">
                    {budgetRanges.map((budget) => (
                      <Button
                        key={budget.value}
                        variant={preferences.budget === budget.value ? "default" : "outline"}
                        onClick={() => setPreferences(prev => ({ ...prev, budget: budget.value }))}
                        className="flex-col h-auto p-3"
                      >
                        <div className="font-medium">{budget.label}</div>
                        <div className="text-xs text-muted-foreground">{budget.description}</div>
                      </Button>
                    ))}
                  </div>
                </div>

                {/* Activity Type */}
                <div className="space-y-3">
                  <label className="text-sm font-medium">Activity Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    {activityTypes.map((activity) => (
                      <Button
                        key={activity.value}
                        variant={preferences.activity_type === activity.value ? "default" : "outline"}
                        onClick={() => setPreferences(prev => ({ ...prev, activity_type: activity.value }))}
                        className="flex items-center gap-2 h-auto p-3"
                      >
                        {activity.icon}
                        <span className="text-sm">{activity.label}</span>
                      </Button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Duration</label>
                  <select 
                    value={preferences.duration}
                    onChange={(e) => setPreferences(prev => ({ ...prev, duration: e.target.value }))}
                    className="w-full p-2 border rounded-md"
                  >
                    <option value="1-2 hours">1-2 hours</option>
                    <option value="3-4 hours">3-4 hours</option>
                    <option value="5-6 hours">5-6 hours</option>
                    <option value="full day">Full day</option>
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Location Preference</label>
                  <Input
                    value={preferences.location_preference}
                    onChange={(e) => setPreferences(prev => ({ ...prev, location_preference: e.target.value }))}
                    placeholder="e.g., Downtown, near beach, specific area"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium">Special Requirements or Partner Interests</label>
                <Textarea
                  value={preferences.special_requirements}
                  onChange={(e) => setPreferences(prev => ({ ...prev, special_requirements: e.target.value }))}
                  placeholder="e.g., vegetarian options, wheelchair accessible, loves art, afraid of heights..."
                  rows={3}
                />
              </div>

              <Button 
                onClick={generateDatePlans}
                disabled={generating || !activePersonality}
                size="lg"
                className="w-full bg-gradient-to-r from-primary to-primary/80"
              >
                {generating ? (
                  <>
                    <Sparkles className="w-5 h-5 mr-2 animate-spin" />
                    Creating Your Perfect Date Plans...
                  </>
                ) : (
                  <>
                    <Heart className="w-5 h-5 mr-2" />
                    Generate Date Plans
                  </>
                )}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Generated Date Plans */}
        {datePlans.length > 0 && (
          <div className="space-y-6">
            {/* Plan Selection */}
            <div className="flex flex-wrap gap-3">
              {datePlans.map((plan, index) => (
                <Button
                  key={plan.id}
                  variant={selectedPlan?.id === plan.id ? "default" : "outline"}
                  onClick={() => setSelectedPlan(plan)}
                  className="flex items-center gap-2"
                >
                  {getActivityIcon(plan.activity_type)}
                  {plan.title}
                </Button>
              ))}
              <Button 
                variant="ghost" 
                onClick={() => setDatePlans([])}
                className="text-muted-foreground"
              >
                Start Over
              </Button>
            </div>

            {/* Selected Plan Details */}
            {selectedPlan && (
              <Tabs defaultValue="overview" className="space-y-6">
                <TabsList className="grid w-full grid-cols-4">
                  <TabsTrigger value="overview">Overview</TabsTrigger>
                  <TabsTrigger value="venues">Venues</TabsTrigger>
                  <TabsTrigger value="timeline">Timeline</TabsTrigger>
                  <TabsTrigger value="conversation">Conversation</TabsTrigger>
                </TabsList>

                {/* Overview Tab */}
                <TabsContent value="overview" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="flex items-center gap-2 text-xl">
                            {getActivityIcon(selectedPlan.activity_type)}
                            {selectedPlan.title}
                          </CardTitle>
                          <CardDescription className="mt-2">
                            {selectedPlan.description}
                          </CardDescription>
                        </div>
                        <div className="flex gap-2">
                          <Badge variant="secondary">{selectedPlan.duration}</Badge>
                          <Badge variant="outline">{selectedPlan.budget_range}</Badge>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">{selectedPlan.duration}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <DollarSign className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm">{selectedPlan.budget_range}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-muted-foreground" />
                          <span className="text-sm capitalize">{selectedPlan.activity_type} experience</span>
                        </div>
                      </div>

                      {selectedPlan.special_notes.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="font-medium flex items-center gap-2">
                            <AlertCircle className="w-4 h-4" />
                            Special Notes
                          </h4>
                          <div className="space-y-1">
                            {selectedPlan.special_notes.map((note, index) => (
                              <p key={index} className="text-sm text-muted-foreground">• {note}</p>
                            ))}
                          </div>
                        </div>
                      )}

                      {selectedPlan.backup_options.length > 0 && (
                        <div className="space-y-2">
                          <h4 className="font-medium">Backup Options</h4>
                          <div className="space-y-1">
                            {selectedPlan.backup_options.map((option, index) => (
                              <p key={index} className="text-sm text-muted-foreground">• {option}</p>
                            ))}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Venues Tab */}
                <TabsContent value="venues" className="space-y-4">
                  <div className="grid grid-cols-1 gap-4">
                    {selectedPlan.venues.map((venue, index) => (
                      <Card key={index}>
                        <CardHeader>
                          <div className="flex items-start justify-between">
                            <div>
                              <CardTitle className="text-lg">{venue.name}</CardTitle>
                              <CardDescription className="flex items-center gap-2 mt-1">
                                <Badge variant="outline">{venue.type}</Badge>
                                <span className={`font-medium ${getPriceRangeColor(venue.price_range)}`}>
                                  {venue.price_range}
                                </span>
                                <div className="flex items-center gap-1">
                                  <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                                  <span className="text-sm">{venue.rating}</span>
                                </div>
                              </CardDescription>
                            </div>
                            <div className="text-right">
                              <div className="font-medium text-lg">{venue.estimated_cost}</div>
                              <div className="text-xs text-muted-foreground">estimated</div>
                            </div>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div className="flex items-start gap-2">
                            <MapPin className="w-4 h-4 text-muted-foreground mt-1 flex-shrink-0" />
                            <span className="text-sm">{venue.address}</span>
                          </div>

                          <p className="text-sm">{venue.description}</p>

                          <div className="bg-primary/5 p-3 rounded-lg">
                            <h5 className="font-medium text-sm mb-1">Why We Recommend This</h5>
                            <p className="text-sm text-muted-foreground">{venue.why_recommended}</p>
                          </div>

                          {venue.booking_notes && (
                            <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg">
                              <h5 className="font-medium text-sm mb-1 text-yellow-800">Booking Notes</h5>
                              <p className="text-sm text-yellow-700">{venue.booking_notes}</p>
                            </div>
                          )}

                          <div className="flex gap-2">
                            <Button
                              onClick={() => bookVenue(venue, selectedPlan)}
                              disabled={loading}
                              className="flex-1"
                            >
                              <CheckCircle className="w-4 h-4 mr-2" />
                              Book This Venue
                            </Button>
                            {venue.phone && (
                              <Button variant="outline" size="icon">
                                <Phone className="w-4 h-4" />
                              </Button>
                            )}
                            {venue.website && (
                              <Button variant="outline" size="icon">
                                <ExternalLink className="w-4 h-4" />
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </TabsContent>

                {/* Timeline Tab */}
                <TabsContent value="timeline" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Calendar className="w-5 h-5" />
                        Date Timeline
                      </CardTitle>
                      <CardDescription>Your complete date schedule with timing and activities</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {selectedPlan.timeline.map((item, index) => (
                          <div key={index} className="flex gap-4">
                            <div className="flex flex-col items-center">
                              <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-medium">
                                {index + 1}
                              </div>
                              {index < selectedPlan.timeline.length - 1 && (
                                <div className="w-px h-12 bg-border mt-2" />
                              )}
                            </div>
                            <div className="flex-1 space-y-2">
                              <div className="flex items-center gap-2">
                                <span className="font-medium">{item.time}</span>
                                <Badge variant="outline" className="text-xs">{item.duration}</Badge>
                              </div>
                              <h4 className="font-medium">{item.activity}</h4>
                              <p className="text-sm text-muted-foreground flex items-center gap-1">
                                <MapPin className="w-3 h-3" />
                                {item.location}
                              </p>
                              {item.notes && (
                                <p className="text-sm text-muted-foreground">{item.notes}</p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>

                {/* Conversation Tab */}
                <TabsContent value="conversation" className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Users className="w-5 h-5" />
                        Conversation Starters
                      </CardTitle>
                      <CardDescription>Ready-to-use topics to keep the conversation flowing</CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {selectedPlan.conversation_starters.map((starter, index) => (
                          <div key={index} className="p-3 bg-muted/50 rounded-lg border">
                            <p className="text-sm">{starter}</p>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            )}
          </div>
        )}
      </div>
    </div>
  );
}