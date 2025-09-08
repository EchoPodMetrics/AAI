import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  Camera, 
  Plus, 
  X, 
  Star, 
  MapPin, 
  Briefcase, 
  GraduationCap,
  Heart,
  User,
  Eye,
  Lock,
  Globe,
  Settings,
  Sparkles,
  Target,
  TrendingUp
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

interface Profile {
  id: string;
  user_id: string;
  display_name: string;
  bio: string;
  age: number;
  location: string;
  profession: string;
  education_level: string;
  height: number;
  interests: string[];
  photos: string[];
  profile_completion_score: number;
  cloaked_name?: string;
}

interface ProfileAnalytics {
  views_last_week: number;
  likes_received: number;
  match_rate: number;
  bio_engagement_score: number;
  photo_performance: Array<{ url: string; score: number }>;
  suggested_improvements: string[];
}

interface PrivacySettings {
  show_age: boolean;
  show_location_city_only: boolean;
  hide_last_seen: boolean;
  incognito_mode: boolean;
  verified_only: boolean;
  distance_visibility: boolean;
}

const interestOptions = [
  "Travel", "Photography", "Cooking", "Fitness", "Reading", "Music",
  "Movies", "Art", "Dancing", "Hiking", "Gaming", "Yoga", "Wine",
  "Coffee", "Fashion", "Technology", "Sports", "Meditation", "Pets",
  "Volunteering", "Entrepreneurship", "Investment", "Philosophy", "Science"
];

const educationLevels = [
  "High School", "Some College", "Bachelor's Degree", "Master's Degree", 
  "PhD", "Trade School", "Other"
];

export default function EnhancedProfileEditor() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [analytics, setAnalytics] = useState<ProfileAnalytics | null>(null);
  const [privacy, setPrivacy] = useState<PrivacySettings>({
    show_age: true,
    show_location_city_only: true,
    hide_last_seen: false,
    incognito_mode: false,
    verified_only: false,
    distance_visibility: true
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("basic");
  const [newInterest, setNewInterest] = useState("");
  
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    if (user) {
      fetchProfile();
      fetchAnalytics();
      fetchPrivacySettings();
    }
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error && error.code !== 'PGRST116') throw error;

      if (data) {
        setProfile(data);
      } else {
        // Create new profile
        const newProfile = {
          user_id: user.id,
          display_name: '',
          bio: '',
          age: 25,
          location: '',
          profession: '',
          education_level: '',
          height: 170,
          interests: [],
          photos: [],
          profile_completion_score: 0
        };
        
        const { data: created, error: createError } = await supabase
          .from('profiles')
          .insert(newProfile)
          .select()
          .single();

        if (createError) throw createError;
        setProfile(created);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      toast({
        title: "Error",
        description: "Failed to load profile",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase.functions.invoke('profile-optimization-engine', {
        body: {
          action: 'get_analytics',
          user_id: user.id
        }
      });

      if (error) throw error;
      setAnalytics(data.analytics);
    } catch (error) {
      console.error('Error fetching analytics:', error);
    }
  };

  const fetchPrivacySettings = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('user_privacy_settings')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (data) {
        setPrivacy(data.settings);
      }
    } catch (error) {
      console.error('Error fetching privacy settings:', error);
    }
  };

  const saveProfile = async () => {
    if (!profile || !user) return;

    setSaving(true);
    try {
      // Calculate completion score
      let score = 0;
      if (profile.display_name) score += 15;
      if (profile.bio && profile.bio.length > 50) score += 20;
      if (profile.photos.length > 0) score += 25;
      if (profile.photos.length >= 3) score += 15;
      if (profile.interests.length >= 3) score += 10;
      if (profile.profession) score += 5;
      if (profile.education_level) score += 5;
      if (profile.location) score += 5;

      const updatedProfile = {
        ...profile,
        profile_completion_score: score
      };

      const { error } = await supabase
        .from('profiles')
        .upsert(updatedProfile, { onConflict: 'user_id' });

      if (error) throw error;

      setProfile(updatedProfile);
      
      toast({
        title: "Profile Updated! ✨",
        description: `Profile completion: ${score}%`,
      });
    } catch (error) {
      console.error('Error saving profile:', error);
      toast({
        title: "Save Failed",
        description: "Failed to update profile",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const savePrivacySettings = async () => {
    if (!user) return;

    try {
      await supabase
        .from('user_privacy_settings')
        .upsert({
          user_id: user.id,
          settings: privacy
        }, { onConflict: 'user_id' });

      toast({
        title: "Privacy Settings Updated",
        description: "Your preferences have been saved",
      });
    } catch (error) {
      console.error('Error saving privacy settings:', error);
      toast({
        title: "Save Failed",
        description: "Failed to update privacy settings",
        variant: "destructive"
      });
    }
  };

  const addInterest = (interest: string) => {
    if (!profile || profile.interests.includes(interest)) return;
    
    setProfile(prev => prev ? {
      ...prev,
      interests: [...prev.interests, interest]
    } : null);
  };

  const removeInterest = (interest: string) => {
    if (!profile) return;
    
    setProfile(prev => prev ? {
      ...prev,
      interests: prev.interests.filter(i => i !== interest)
    } : null);
  };

  const uploadPhoto = async (file: File) => {
    if (!user) return;

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('profile-photos')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('profile-photos')
        .getPublicUrl(fileName);

      if (profile) {
        setProfile(prev => prev ? {
          ...prev,
          photos: [...prev.photos, publicUrl]
        } : null);
      }

      // Analyze photo content for human detection
      try {
        const { data, error: analysisError } = await supabase.functions.invoke('analyze-photo-content', {
          body: {
            photoUrl: publicUrl,
            userId: user.id
          }
        });

        if (analysisError) {
          console.error('Photo analysis error:', analysisError);
        } else if (data?.analysis) {
          const containsHuman = data.analysis.contains_human;
          toast({
            title: containsHuman ? "Photo Contains Human 👤" : "Photo Approved! ✅",
            description: containsHuman 
              ? "This photo will only be visible to you. Others will see your non-human photos."
              : `Great ${data.analysis.detected_objects?.[0] || 'photo'}! This will be visible to your matches.`,
          });
        }
      } catch (analysisError) {
        console.error('Photo analysis failed:', analysisError);
        toast({
          title: "Photo Uploaded! 📸",
          description: "Photo saved, but analysis failed. Manual review may be needed.",
        });
      }

    } catch (error) {
      console.error('Error uploading photo:', error);
      toast({
        title: "Upload Failed",
        description: "Failed to upload photo",
        variant: "destructive"
      });
    }
  };

  const removePhoto = (photoUrl: string) => {
    if (!profile) return;
    
    setProfile(prev => prev ? {
      ...prev,
      photos: prev.photos.filter(url => url !== photoUrl)
    } : null);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!profile) return null;

  return (
    <div className="container mx-auto px-4 py-6 max-w-4xl">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Edit Profile</h1>
            <p className="text-muted-foreground">
              Make your profile stand out and get more matches
            </p>
          </div>
          
          <div className="text-right">
            <div className={`text-2xl font-bold ${getScoreColor(profile.profile_completion_score)}`}>
              {profile.profile_completion_score}%
            </div>
            <p className="text-sm text-muted-foreground">Complete</p>
          </div>
        </div>

        {/* Progress Bar */}
        <Card>
          <CardContent className="p-4">
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm font-medium">Profile Strength</span>
                <Badge variant={profile.profile_completion_score >= 80 ? "default" : "secondary"}>
                  {profile.profile_completion_score >= 80 ? "Strong" : "Needs Work"}
                </Badge>
              </div>
              <Progress value={profile.profile_completion_score} className="w-full" />
            </div>
          </CardContent>
        </Card>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="basic">
              <User className="w-4 h-4 mr-1" />
              Basic Info
            </TabsTrigger>
            <TabsTrigger value="photos">
              <Camera className="w-4 h-4 mr-1" />
              Photos
            </TabsTrigger>
            <TabsTrigger value="privacy">
              <Lock className="w-4 h-4 mr-1" />
              Privacy
            </TabsTrigger>
            <TabsTrigger value="analytics">
              <TrendingUp className="w-4 h-4 mr-1" />
              Analytics
            </TabsTrigger>
          </TabsList>

          {/* Basic Info */}
          <TabsContent value="basic" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                  <CardDescription>
                    Tell others about yourself
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Display Name</Label>
                    <Input
                      value={profile.display_name}
                      onChange={(e) => setProfile(prev => prev ? {
                        ...prev,
                        display_name: e.target.value
                      } : null)}
                      placeholder="Your name"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Age</Label>
                      <Input
                        type="number"
                        value={profile.age}
                        onChange={(e) => setProfile(prev => prev ? {
                          ...prev,
                          age: parseInt(e.target.value) || 0
                        } : null)}
                        min={18}
                        max={100}
                      />
                    </div>
                    <div>
                      <Label>Height (cm)</Label>
                      <Input
                        type="number"
                        value={profile.height}
                        onChange={(e) => setProfile(prev => prev ? {
                          ...prev,
                          height: parseInt(e.target.value) || 0
                        } : null)}
                        min={100}
                        max={250}
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Location</Label>
                    <Input
                      value={profile.location}
                      onChange={(e) => setProfile(prev => prev ? {
                        ...prev,
                        location: e.target.value
                      } : null)}
                      placeholder="City, State"
                    />
                  </div>

                  <div>
                    <Label>Profession</Label>
                    <Input
                      value={profile.profession}
                      onChange={(e) => setProfile(prev => prev ? {
                        ...prev,
                        profession: e.target.value
                      } : null)}
                      placeholder="Your job title"
                    />
                  </div>

                  <div>
                    <Label>Education Level</Label>
                    <select 
                      value={profile.education_level}
                      onChange={(e) => setProfile(prev => prev ? {
                        ...prev,
                        education_level: e.target.value
                      } : null)}
                      className="w-full p-2 border rounded-md"
                    >
                      <option value="">Select education level</option>
                      {educationLevels.map(level => (
                        <option key={level} value={level}>{level}</option>
                      ))}
                    </select>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>About You</CardTitle>
                  <CardDescription>
                    Write a compelling bio to attract matches
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Bio</Label>
                    <Textarea
                      value={profile.bio}
                      onChange={(e) => setProfile(prev => prev ? {
                        ...prev,
                        bio: e.target.value
                      } : null)}
                      placeholder="Tell potential matches about yourself..."
                      rows={6}
                      className="resize-none"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      {profile.bio.length}/500 characters
                    </p>
                  </div>

                  {analytics && (
                    <div className="p-3 bg-muted rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Target className="w-4 h-4" />
                        <span className="text-sm font-medium">Bio Performance</span>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        Engagement Score: {analytics.bio_engagement_score}/10
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Interests */}
            <Card>
              <CardHeader>
                <CardTitle>Interests & Hobbies</CardTitle>
                <CardDescription>
                  Add interests to help find compatible matches
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  {profile.interests.map((interest, index) => (
                    <Badge key={index} variant="secondary" className="gap-1">
                      {interest}
                      <X 
                        className="w-3 h-3 cursor-pointer" 
                        onClick={() => removeInterest(interest)}
                      />
                    </Badge>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Input
                    value={newInterest}
                    onChange={(e) => setNewInterest(e.target.value)}
                    placeholder="Add custom interest"
                    onKeyPress={(e) => {
                      if (e.key === 'Enter' && newInterest.trim()) {
                        addInterest(newInterest.trim());
                        setNewInterest("");
                      }
                    }}
                  />
                  <Button 
                    onClick={() => {
                      if (newInterest.trim()) {
                        addInterest(newInterest.trim());
                        setNewInterest("");
                      }
                    }}
                    disabled={!newInterest.trim()}
                  >
                    <Plus className="w-4 h-4" />
                  </Button>
                </div>

                <div className="space-y-2">
                  <Label className="text-sm">Popular Interests</Label>
                  <div className="flex flex-wrap gap-2">
                    {interestOptions
                      .filter(option => !profile.interests.includes(option))
                      .slice(0, 10)
                      .map(option => (
                      <Button
                        key={option}
                        variant="outline"
                        size="sm"
                        onClick={() => addInterest(option)}
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        {option}
                      </Button>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-4">
              <Button onClick={saveProfile} disabled={saving} className="flex-1">
                {saving ? (
                  <>
                    <Settings className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Star className="w-4 h-4 mr-2" />
                    Save Profile
                  </>
                )}
              </Button>
            </div>
          </TabsContent>

          {/* Photos Tab */}
          <TabsContent value="photos" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Profile Photos</CardTitle>
                <CardDescription>
                  Add up to 6 photos. Your first photo will be your main profile picture.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {profile.photos.map((photo, index) => (
                    <div key={index} className="relative group">
                      <img 
                        src={photo} 
                        alt={`Profile photo ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <Button
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => removePhoto(photo)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                      {index === 0 && (
                        <Badge className="absolute bottom-2 left-2">Main</Badge>
                      )}
                    </div>
                  ))}
                  
                  {profile.photos.length < 6 && (
                    <label className="border-2 border-dashed border-muted-foreground/50 rounded-lg h-32 flex items-center justify-center cursor-pointer hover:border-primary transition-colors">
                      <div className="text-center">
                        <Camera className="w-8 h-8 mx-auto mb-2 text-muted-foreground" />
                        <span className="text-sm text-muted-foreground">Add Photo</span>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) uploadPhoto(file);
                        }}
                      />
                    </label>
                  )}
                </div>

                {analytics && analytics.photo_performance.length > 0 && (
                  <div className="mt-6 p-4 bg-muted rounded-lg">
                    <h4 className="font-medium mb-3 flex items-center gap-2">
                      <Sparkles className="w-4 h-4" />
                      Photo Performance
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      {analytics.photo_performance.map((photo, index) => (
                        <div key={index} className="flex items-center gap-3">
                          <img src={photo.url} alt="" className="w-10 h-10 rounded object-cover" />
                          <div className="flex-1">
                            <div className="flex justify-between items-center">
                              <span className="text-sm">Photo {index + 1}</span>
                              <span className="text-sm font-medium">{photo.score}/10</span>
                            </div>
                            <Progress value={photo.score * 10} className="h-2" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Privacy Tab */}
          <TabsContent value="privacy" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="w-5 h-5" />
                  Privacy Settings
                </CardTitle>
                <CardDescription>
                  Control who can see your information and how you appear to others
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Show Age</Label>
                      <p className="text-sm text-muted-foreground">
                        Display your age on your profile
                      </p>
                    </div>
                    <Switch
                      checked={privacy.show_age}
                      onCheckedChange={(checked) => 
                        setPrivacy(prev => ({ ...prev, show_age: checked }))
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>City Only Location</Label>
                      <p className="text-sm text-muted-foreground">
                        Show only your city, not exact location
                      </p>
                    </div>
                    <Switch
                      checked={privacy.show_location_city_only}
                      onCheckedChange={(checked) => 
                        setPrivacy(prev => ({ ...prev, show_location_city_only: checked }))
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Hide Last Seen</Label>
                      <p className="text-sm text-muted-foreground">
                        Don't show when you were last active
                      </p>
                    </div>
                    <Switch
                      checked={privacy.hide_last_seen}
                      onCheckedChange={(checked) => 
                        setPrivacy(prev => ({ ...prev, hide_last_seen: checked }))
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Incognito Mode</Label>
                      <p className="text-sm text-muted-foreground">
                        Browse anonymously - others won't see you viewed them
                      </p>
                    </div>
                    <Switch
                      checked={privacy.incognito_mode}
                      onCheckedChange={(checked) => 
                        setPrivacy(prev => ({ ...prev, incognito_mode: checked }))
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Verified Users Only</Label>
                      <p className="text-sm text-muted-foreground">
                        Only show verified profiles in your matches
                      </p>
                    </div>
                    <Switch
                      checked={privacy.verified_only}
                      onCheckedChange={(checked) => 
                        setPrivacy(prev => ({ ...prev, verified_only: checked }))
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Distance Visibility</Label>
                      <p className="text-sm text-muted-foreground">
                        Show distance from you on profiles
                      </p>
                    </div>
                    <Switch
                      checked={privacy.distance_visibility}
                      onCheckedChange={(checked) => 
                        setPrivacy(prev => ({ ...prev, distance_visibility: checked }))
                      }
                    />
                  </div>
                </div>

                <Button onClick={savePrivacySettings} className="w-full">
                  <Lock className="w-4 h-4 mr-2" />
                  Save Privacy Settings
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            {analytics ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Eye className="w-5 h-5" />
                      Profile Performance
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-blue-600">
                          {analytics.views_last_week}
                        </div>
                        <div className="text-sm text-muted-foreground">Views This Week</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-red-600">
                          {analytics.likes_received}
                        </div>
                        <div className="text-sm text-muted-foreground">Likes Received</div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Match Rate</span>
                        <span className="font-medium">{analytics.match_rate}%</span>
                      </div>
                      <Progress value={analytics.match_rate} />
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Target className="w-5 h-5" />
                      Improvement Tips
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {analytics.suggested_improvements.map((tip, index) => (
                        <div key={index} className="flex items-start gap-2">
                          <div className="w-1.5 h-1.5 bg-primary rounded-full mt-2 flex-shrink-0"></div>
                          <span className="text-sm">{tip}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card>
                <CardContent className="text-center py-8">
                  <TrendingUp className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="font-medium mb-2">No Analytics Available</h3>
                  <p className="text-sm text-muted-foreground">
                    Complete your profile and start getting matches to see analytics
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}