import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  Heart, 
  Star, 
  Clock, 
  Sparkles, 
  TrendingUp,
  Settings,
  Bell,
  Calendar,
  Zap,
  Target,
  Smile,
  RefreshCw
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

interface AffirmationPreferences {
  is_enabled: boolean;
  frequency: 'multiple_daily' | 'daily' | 'weekly';
  preferred_times: string[];
  categories: string[];
  personalization_level: 'low' | 'medium' | 'high';
  last_sent_at?: string;
}

interface Affirmation {
  text: string;
  category: string;
  reason: string;
  timing: string;
}

interface AffirmationHistory {
  id: string;
  affirmation_text: string;
  category: string;
  sent_at: string;
  was_read: boolean;
  user_reaction?: string;
}

export default function ConfidenceAffirmationsHub() {
  const [activeTab, setActiveTab] = useState('daily');
  const [preferences, setPreferences] = useState<AffirmationPreferences | null>(null);
  const [currentAffirmations, setCurrentAffirmations] = useState<Affirmation[]>([]);
  const [affirmationHistory, setAffirmationHistory] = useState<AffirmationHistory[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedAffirmation, setSelectedAffirmation] = useState<Affirmation | null>(null);
  
  const { user } = useAuth();
  const { toast } = useToast();

  const affirmationCategories = [
    { id: 'confidence', name: 'Self-Confidence', icon: '💪', description: 'Boost general confidence' },
    { id: 'self_worth', name: 'Self-Worth', icon: '✨', description: 'Affirm your inherent value' },
    { id: 'dating_success', name: 'Dating Success', icon: '💕', description: 'Dating confidence' },
    { id: 'personal_growth', name: 'Personal Growth', icon: '🌱', description: 'Growth mindset' },
    { id: 'resilience', name: 'Resilience', icon: '🛡️', description: 'Bounce back stronger' },
    { id: 'authenticity', name: 'Authenticity', icon: '🎭', description: 'Be genuinely you' }
  ];

  const timeOptions = [
    { id: 'morning', name: 'Morning', icon: '🌅', time: '6-12 AM' },
    { id: 'afternoon', name: 'Afternoon', icon: '☀️', time: '12-5 PM' },
    { id: 'evening', name: 'Evening', icon: '🌆', time: '5-9 PM' },
    { id: 'night', name: 'Night', icon: '🌙', time: '9 PM-12 AM' }
  ];

  const frequencyOptions = [
    { id: 'multiple_daily', name: 'Multiple Daily', description: 'Several times per day' },
    { id: 'daily', name: 'Daily', description: 'Once per day' },
    { id: 'weekly', name: 'Weekly', description: 'Few times per week' }
  ];

  useEffect(() => {
    if (user) {
      loadPreferences();
      loadAffirmationHistory();
    }
  }, [user]);

  const loadPreferences = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase.functions.invoke('confidence-affirmations', {
        body: {
          type: 'get_preferences',
          userId: user.id
        }
      });

      if (error) throw error;
      setPreferences(data.preferences);
    } catch (error) {
      console.error('Error loading preferences:', error);
    }
  };

  const loadAffirmationHistory = async () => {
    if (!user) return;

    try {
      // Use the edge function to get history since types aren't updated yet
      const { data, error } = await supabase.functions.invoke('confidence-affirmations', {
        body: {
          type: 'get_history',
          userId: user.id
        }
      });

      if (error) throw error;
      setAffirmationHistory(data.history || []);
    } catch (error) {
      console.error('Error loading history:', error);
    }
  };

  const updatePreferences = async (newPreferences: Partial<AffirmationPreferences>) => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('confidence-affirmations', {
        body: {
          type: 'update_preferences',
          userId: user.id,
          preferences: newPreferences
        }
      });

      if (error) throw error;
      
      setPreferences(data.preferences);
      toast({
        title: "Preferences Updated!",
        description: "Your affirmation settings have been saved",
      });
    } catch (error) {
      console.error('Error updating preferences:', error);
      toast({
        title: "Update Failed",
        description: "Failed to update preferences",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const generatePersonalAffirmations = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const currentHour = new Date().getHours();
      const timeOfDay = currentHour < 12 ? 'morning' : currentHour < 17 ? 'afternoon' : 'evening';
      
      const { data, error } = await supabase.functions.invoke('confidence-affirmations', {
        body: {
          type: 'generate_personal',
          userId: user.id,
          context: {
            timeOfDay,
            currentMood: 'seeking_motivation',
            recentActivity: 'app_usage'
          }
        }
      });

      if (error) throw error;

      setCurrentAffirmations(data.affirmations);
      setSelectedAffirmation(data.selectedAffirmation);
      
      toast({
        title: "Affirmations Generated!",
        description: "Your personalized confidence boost is ready",
      });
    } catch (error) {
      console.error('Error generating affirmations:', error);
      toast({
        title: "Generation Failed",
        description: "Failed to generate affirmations",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const markAffirmationReaction = async (historyId: string, reaction: 'positive' | 'neutral' | 'negative') => {
    try {
      const { error } = await supabase.functions.invoke('confidence-affirmations', {
        body: {
          type: 'mark_reaction',
          historyId,
          reaction,
          userId: user?.id
        }
      });

      if (error) throw error;

      // Update local state
      setAffirmationHistory(prev => 
        prev.map(item => 
          item.id === historyId 
            ? { ...item, user_reaction: reaction, was_read: true }
            : item
        )
      );

      toast({
        title: "Feedback Recorded",
        description: "This helps us personalize future affirmations",
      });
    } catch (error) {
      console.error('Error recording reaction:', error);
    }
  };

  const getMotivationalStats = () => {
    const totalReceived = affirmationHistory.length;
    const readCount = affirmationHistory.filter(a => a.was_read).length;
    const positiveReactions = affirmationHistory.filter(a => a.user_reaction === 'positive').length;
    const readRate = totalReceived > 0 ? Math.round((readCount / totalReceived) * 100) : 0;
    
    return { totalReceived, readCount, positiveReactions, readRate };
  };

  const stats = getMotivationalStats();

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-4">
          Confidence Affirmations
        </h1>
        <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
          Receive personalized, psychology-based affirmations to boost your confidence 
          and motivation throughout your dating journey.
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <Card className="text-center">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-primary">{stats.totalReceived}</div>
            <div className="text-sm text-muted-foreground">Affirmations Received</div>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-primary">{stats.readRate}%</div>
            <div className="text-sm text-muted-foreground">Engagement Rate</div>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-primary">{stats.positiveReactions}</div>
            <div className="text-sm text-muted-foreground">Positive Reactions</div>
          </CardContent>
        </Card>
        <Card className="text-center">
          <CardContent className="pt-6">
            <div className="text-2xl font-bold text-primary">
              {preferences?.frequency === 'daily' ? '1x' : preferences?.frequency === 'multiple_daily' ? '3x' : '2x'}
            </div>
            <div className="text-sm text-muted-foreground">Daily Frequency</div>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="daily" className="flex items-center gap-2">
            <Sparkles className="w-4 h-4" />
            Daily Boost
          </TabsTrigger>
          <TabsTrigger value="settings" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            Settings
          </TabsTrigger>
          <TabsTrigger value="history" className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            History
          </TabsTrigger>
          <TabsTrigger value="analytics" className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Analytics
          </TabsTrigger>
        </TabsList>

        {/* Daily Affirmations Tab */}
        <TabsContent value="daily">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="w-5 h-5 text-primary" />
                  Your Daily Confidence Boost
                </CardTitle>
                <CardDescription>
                  Personalized affirmations based on your current journey and goals
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  onClick={generatePersonalAffirmations}
                  disabled={loading}
                  className="w-full"
                  size="lg"
                >
                  {loading ? (
                    <>
                      <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Generate My Affirmations
                    </>
                  )}
                </Button>

                {selectedAffirmation && (
                  <Card className="p-6 bg-gradient-to-br from-primary/5 via-primary/5 to-primary/10 border-primary/20">
                    <div className="text-center space-y-4">
                      <div className="text-2xl">✨</div>
                      <blockquote className="text-lg font-medium text-primary">
                        "{selectedAffirmation.text}"
                      </blockquote>
                      <div className="flex items-center justify-center gap-2">
                        <Badge variant="secondary">{selectedAffirmation.category}</Badge>
                        <Badge variant="outline">{selectedAffirmation.timing}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground">{selectedAffirmation.reason}</p>
                    </div>
                  </Card>
                )}

                {currentAffirmations.length > 1 && (
                  <div className="space-y-3">
                    <h4 className="font-medium">More Affirmations for Today:</h4>
                    {currentAffirmations.slice(1).map((affirmation, index) => (
                      <Card key={index} className="p-4">
                        <div className="space-y-2">
                          <p className="font-medium text-primary">"{affirmation.text}"</p>
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="text-xs">{affirmation.category}</Badge>
                            <span className="text-xs text-muted-foreground">{affirmation.reason}</span>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="w-5 h-5 text-primary" />
                  Affirmation Tips
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 bg-primary/5 rounded-lg">
                    <h4 className="font-medium text-sm mb-1">🌅 Start Your Day</h4>
                    <p className="text-xs text-muted-foreground">
                      Read affirmations in the morning to set a positive tone
                    </p>
                  </div>
                  <div className="p-3 bg-primary/5 rounded-lg">
                    <h4 className="font-medium text-sm mb-1">🔄 Repeat Often</h4>
                    <p className="text-xs text-muted-foreground">
                      Repetition helps rewire your brain for positive thinking
                    </p>
                  </div>
                  <div className="p-3 bg-primary/5 rounded-lg">
                    <h4 className="font-medium text-sm mb-1">💝 Feel the Words</h4>
                    <p className="text-xs text-muted-foreground">
                      Connect emotionally with each affirmation as you read it
                    </p>
                  </div>
                  <div className="p-3 bg-primary/5 rounded-lg">
                    <h4 className="font-medium text-sm mb-1">📝 Personalize</h4>
                    <p className="text-xs text-muted-foreground">
                      Adjust settings to get affirmations that resonate with you
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Settings Tab */}
        <TabsContent value="settings">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Bell className="w-5 h-5 text-primary" />
                  Notification Settings
                </CardTitle>
                <CardDescription>Control when and how you receive affirmations</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">Enable Affirmations</div>
                    <div className="text-sm text-muted-foreground">Receive confidence-building messages</div>
                  </div>
                  <Switch
                    checked={preferences?.is_enabled || false}
                    onCheckedChange={(checked) => updatePreferences({ is_enabled: checked })}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-3 block">Frequency</label>
                  <div className="space-y-2">
                    {frequencyOptions.map((option) => (
                      <div
                        key={option.id}
                        className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                          preferences?.frequency === option.id 
                            ? 'border-primary bg-primary/5' 
                            : 'border-border hover:border-primary/50'
                        }`}
                        onClick={() => updatePreferences({ frequency: option.id as any })}
                      >
                        <div className="font-medium text-sm">{option.name}</div>
                        <div className="text-xs text-muted-foreground">{option.description}</div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-3 block">Preferred Times</label>
                  <div className="grid grid-cols-2 gap-2">
                    {timeOptions.map((time) => (
                      <div
                        key={time.id}
                        className={`p-3 border rounded-lg cursor-pointer transition-colors text-center ${
                          preferences?.preferred_times?.includes(time.id)
                            ? 'border-primary bg-primary/5' 
                            : 'border-border hover:border-primary/50'
                        }`}
                        onClick={() => {
                          const currentTimes = preferences?.preferred_times || [];
                          const newTimes = currentTimes.includes(time.id)
                            ? currentTimes.filter(t => t !== time.id)
                            : [...currentTimes, time.id];
                          updatePreferences({ preferred_times: newTimes });
                        }}
                      >
                        <div className="text-lg mb-1">{time.icon}</div>
                        <div className="font-medium text-xs">{time.name}</div>
                        <div className="text-xs text-muted-foreground">{time.time}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-primary" />
                  Content Preferences
                </CardTitle>
                <CardDescription>Customize the types of affirmations you receive</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-3 block">Affirmation Categories</label>
                  <div className="space-y-2">
                    {affirmationCategories.map((category) => (
                      <div
                        key={category.id}
                        className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                          preferences?.categories?.includes(category.id)
                            ? 'border-primary bg-primary/5' 
                            : 'border-border hover:border-primary/50'
                        }`}
                        onClick={() => {
                          const currentCategories = preferences?.categories || [];
                          const newCategories = currentCategories.includes(category.id)
                            ? currentCategories.filter(c => c !== category.id)
                            : [...currentCategories, category.id];
                          updatePreferences({ categories: newCategories });
                        }}
                      >
                        <div className="flex items-center gap-3">
                          <span className="text-lg">{category.icon}</span>
                          <div>
                            <div className="font-medium text-sm">{category.name}</div>
                            <div className="text-xs text-muted-foreground">{category.description}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-3 block">Personalization Level</label>
                  <div className="space-y-2">
                    {['low', 'medium', 'high'].map((level) => (
                      <div
                        key={level}
                        className={`p-3 border rounded-lg cursor-pointer transition-colors ${
                          preferences?.personalization_level === level
                            ? 'border-primary bg-primary/5' 
                            : 'border-border hover:border-primary/50'
                        }`}
                        onClick={() => updatePreferences({ personalization_level: level as any })}
                      >
                        <div className="font-medium text-sm capitalize">{level} Personalization</div>
                        <div className="text-xs text-muted-foreground">
                          {level === 'low' && 'General affirmations for everyone'}
                          {level === 'medium' && 'Tailored to your profile and preferences'}
                          {level === 'high' && 'Highly specific to your current situation and goals'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* History Tab */}
        <TabsContent value="history">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-primary" />
                Affirmation History
              </CardTitle>
              <CardDescription>
                Your past affirmations and how they made you feel
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {affirmationHistory.map((item) => (
                  <Card key={item.id} className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <blockquote className="font-medium text-primary flex-1">
                          "{item.affirmation_text}"
                        </blockquote>
                        <div className="flex items-center gap-2 ml-4">
                          <Badge variant="secondary" className="text-xs">{item.category}</Badge>
                          {!item.was_read && <Badge variant="outline" className="text-xs">New</Badge>}
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                        <div className="text-sm text-muted-foreground">
                          {new Date(item.sent_at).toLocaleDateString()} at {new Date(item.sent_at).toLocaleTimeString()}
                        </div>
                        
                        <div className="flex gap-1">
                          {['positive', 'neutral', 'negative'].map((reaction) => (
                            <Button
                              key={reaction}
                              size="sm"
                              variant={item.user_reaction === reaction ? "default" : "outline"}
                              onClick={() => markAffirmationReaction(item.id, reaction as any)}
                              className="h-6 px-2"
                            >
                              {reaction === 'positive' && '😊'}
                              {reaction === 'neutral' && '😐'}
                              {reaction === 'negative' && '😔'}
                            </Button>
                          ))}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
                
                {affirmationHistory.length === 0 && (
                  <div className="text-center p-8">
                    <Smile className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-lg font-medium mb-2">No Affirmations Yet</h3>
                    <p className="text-muted-foreground mb-4">
                      Generate your first confidence boost to get started!
                    </p>
                    <Button onClick={() => setActiveTab('daily')}>
                      Get Started
                    </Button>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Analytics Tab */}
        <TabsContent value="analytics">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-primary" />
                  Engagement Analytics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Read Rate</span>
                    <span className="text-sm text-muted-foreground">{stats.readRate}%</span>
                  </div>
                  <Progress value={stats.readRate} className="w-full" />
                </div>
                
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Positive Feedback</span>
                    <span className="text-sm text-muted-foreground">
                      {stats.totalReceived > 0 ? Math.round((stats.positiveReactions / stats.totalReceived) * 100) : 0}%
                    </span>
                  </div>
                  <Progress 
                    value={stats.totalReceived > 0 ? (stats.positiveReactions / stats.totalReceived) * 100 : 0} 
                    className="w-full" 
                  />
                </div>

                <div className="grid grid-cols-2 gap-4 mt-6">
                  <div className="text-center p-4 bg-primary/5 rounded-lg">
                    <div className="text-2xl font-bold text-primary">{stats.totalReceived}</div>
                    <div className="text-xs text-muted-foreground">Total Received</div>
                  </div>
                  <div className="text-center p-4 bg-primary/5 rounded-lg">
                    <div className="text-2xl font-bold text-primary">{stats.readCount}</div>
                    <div className="text-xs text-muted-foreground">Messages Read</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-primary" />
                  Category Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {affirmationCategories.map((category) => {
                    const categoryCount = affirmationHistory.filter(h => h.category === category.id).length;
                    const percentage = stats.totalReceived > 0 ? (categoryCount / stats.totalReceived) * 100 : 0;
                    
                    return (
                      <div key={category.id} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span>{category.icon}</span>
                            <span className="text-sm font-medium">{category.name}</span>
                          </div>
                          <span className="text-sm text-muted-foreground">{categoryCount}</span>
                        </div>
                        <Progress value={percentage} className="h-2" />
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      <Card className="mt-8 border-primary/20 bg-gradient-to-br from-background via-background/95 to-primary/5">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2">
            <Heart className="w-5 h-5 text-primary" />
            The Science of Affirmations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center text-sm">
            <div>
              <div className="font-medium mb-1">🧠 Neuroplasticity</div>
              <div className="text-muted-foreground">Positive affirmations help rewire neural pathways for confidence</div>
            </div>
            <div>
              <div className="font-medium mb-1">💪 Self-Efficacy</div>
              <div className="text-muted-foreground">Regular practice builds belief in your ability to succeed</div>
            </div>
            <div>
              <div className="font-medium mb-1">❤️ Emotional Regulation</div>
              <div className="text-muted-foreground">Affirmations help manage anxiety and build emotional resilience</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}