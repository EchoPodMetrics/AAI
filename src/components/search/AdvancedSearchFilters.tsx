import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { 
  Search, 
  MapPin, 
  Heart, 
  GraduationCap, 
  Briefcase,
  Calendar,
  Ruler,
  Star,
  Filter,
  X,
  ChevronDown,
  Globe,
  Camera,
  CheckCircle,
  Sparkles
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

interface SearchFilters {
  age_min: number;
  age_max: number;
  distance_km: number;
  height_min: number;
  height_max: number;
  education_levels: string[];
  interests: string[];
  profession_keywords: string[];
  location_keywords: string[];
  verified_only: boolean;
  has_photos_min: number;
  active_within_days: number;
  relationship_goals: string[];
  lifestyle_preferences: string[];
  deal_breakers: string[];
  compatibility_threshold: number;
}

interface SearchResult {
  id: string;
  profile: {
    display_name: string;
    age: number;
    location: string;
    photos: string[];
    bio: string;
    interests: string[];
    profession: string;
    education_level: string;
  };
  compatibility_score: number;
  distance_km: number;
  last_active: string;
  is_verified: boolean;
  mutual_interests: string[];
}

const educationOptions = [
  "High School", "Some College", "Bachelor's Degree", "Master's Degree", 
  "PhD", "Trade School", "Professional Certification"
];

const relationshipGoals = [
  "Casual Dating", "Long-term Relationship", "Marriage", "Friendship", "Adventure Partner"
];

const lifestyleOptions = [
  "Active/Fitness", "Travel Enthusiast", "Homebody", "Social Butterfly", 
  "Career Focused", "Family Oriented", "Creative", "Intellectual", "Spiritual"
];

const interestCategories = {
  "Lifestyle": ["Travel", "Fitness", "Cooking", "Fashion", "Photography"],
  "Entertainment": ["Movies", "Music", "Gaming", "Reading", "Dancing"],
  "Outdoor": ["Hiking", "Camping", "Beach", "Sports", "Adventure"],
  "Culture": ["Art", "Museums", "Theater", "Concerts", "Food"],
  "Wellness": ["Yoga", "Meditation", "Health", "Spirituality", "Self-improvement"]
};

export default function AdvancedSearchFilters() {
  const [filters, setFilters] = useState<SearchFilters>({
    age_min: 22,
    age_max: 35,
    distance_km: 50,
    height_min: 150,
    height_max: 200,
    education_levels: [],
    interests: [],
    profession_keywords: [],
    location_keywords: [],
    verified_only: false,
    has_photos_min: 1,
    active_within_days: 30,
    relationship_goals: [],
    lifestyle_preferences: [],
    deal_breakers: [],
    compatibility_threshold: 60
  });

  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [savedSearches, setSavedSearches] = useState<Array<{id: string, name: string, filters: SearchFilters}>>([]);
  const [searchName, setSearchName] = useState("");
  const [openSections, setOpenSections] = useState<Set<string>>(new Set(['basic']));

  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    loadSavedSearches();
  }, [user]);

  const loadSavedSearches = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('user_saved_searches')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSavedSearches(data || []);
    } catch (error) {
      console.error('Error loading saved searches:', error);
    }
  };

  const performSearch = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('advanced-search-engine', {
        body: {
          action: 'search_profiles',
          user_id: user.id,
          filters,
          limit: 50
        }
      });

      if (error) throw error;

      setResults(data.results || []);
      
      toast({
        title: "Search Complete! 🔍",
        description: `Found ${data.results?.length || 0} potential matches`,
      });
    } catch (error) {
      console.error('Error performing search:', error);
      toast({
        title: "Search Failed",
        description: "Unable to perform search. Please try again.",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const saveSearch = async () => {
    if (!user || !searchName.trim()) return;

    try {
      const { error } = await supabase
        .from('user_saved_searches')
        .insert({
          user_id: user.id,
          name: searchName.trim(),
          filters,
          results_count: results.length
        });

      if (error) throw error;

      toast({
        title: "Search Saved! 💾",
        description: `"${searchName}" has been saved to your searches`,
      });

      setSearchName("");
      loadSavedSearches();
    } catch (error) {
      console.error('Error saving search:', error);
      toast({
        title: "Save Failed",
        description: "Failed to save search",
        variant: "destructive"
      });
    }
  };

  const loadSearch = (savedFilters: SearchFilters) => {
    setFilters(savedFilters);
    toast({
      title: "Search Loaded",
      description: "Filters have been applied from saved search",
    });
  };

  const clearFilters = () => {
    setFilters({
      age_min: 22,
      age_max: 35,
      distance_km: 50,
      height_min: 150,
      height_max: 200,
      education_levels: [],
      interests: [],
      profession_keywords: [],
      location_keywords: [],
      verified_only: false,
      has_photos_min: 1,
      active_within_days: 30,
      relationship_goals: [],
      lifestyle_preferences: [],
      deal_breakers: [],
      compatibility_threshold: 60
    });
  };

  const toggleSection = (section: string) => {
    const newSections = new Set(openSections);
    if (newSections.has(section)) {
      newSections.delete(section);
    } else {
      newSections.add(section);
    }
    setOpenSections(newSections);
  };

  const toggleArrayFilter = (array: string[], item: string, key: keyof SearchFilters) => {
    const newArray = array.includes(item) 
      ? array.filter(i => i !== item)
      : [...array, item];
    
    setFilters(prev => ({ ...prev, [key]: newArray }));
  };

  return (
    <div className="container mx-auto px-4 py-6 max-w-6xl">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Search Filters */}
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Filter className="w-5 h-5" />
                Advanced Search
              </CardTitle>
              <CardDescription>
                Find your perfect match with precise filters
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Basic Filters */}
              <Collapsible 
                open={openSections.has('basic')} 
                onOpenChange={() => toggleSection('basic')}
              >
                <CollapsibleTrigger className="flex items-center justify-between w-full p-2 hover:bg-muted rounded">
                  <span className="font-medium">Basic Filters</span>
                  <ChevronDown className="w-4 h-4" />
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-4 mt-4">
                  {/* Age Range */}
                  <div>
                    <Label className="flex items-center gap-2 mb-2">
                      <Calendar className="w-4 h-4" />
                      Age Range: {filters.age_min} - {filters.age_max}
                    </Label>
                    <div className="px-2">
                      <Slider
                        value={[filters.age_min, filters.age_max]}
                        onValueChange={([min, max]) => setFilters(prev => ({
                          ...prev,
                          age_min: min,
                          age_max: max
                        }))}
                        min={18}
                        max={65}
                        step={1}
                        className="w-full"
                      />
                    </div>
                  </div>

                  {/* Distance */}
                  <div>
                    <Label className="flex items-center gap-2 mb-2">
                      <MapPin className="w-4 h-4" />
                      Distance: {filters.distance_km} km
                    </Label>
                    <div className="px-2">
                      <Slider
                        value={[filters.distance_km]}
                        onValueChange={([value]) => setFilters(prev => ({
                          ...prev,
                          distance_km: value
                        }))}
                        min={5}
                        max={500}
                        step={5}
                        className="w-full"
                      />
                    </div>
                  </div>

                  {/* Height Range */}
                  <div>
                    <Label className="flex items-center gap-2 mb-2">
                      <Ruler className="w-4 h-4" />
                      Height: {filters.height_min} - {filters.height_max} cm
                    </Label>
                    <div className="px-2">
                      <Slider
                        value={[filters.height_min, filters.height_max]}
                        onValueChange={([min, max]) => setFilters(prev => ({
                          ...prev,
                          height_min: min,
                          height_max: max
                        }))}
                        min={140}
                        max={220}
                        step={1}
                        className="w-full"
                      />
                    </div>
                  </div>
                </CollapsibleContent>
              </Collapsible>

              {/* Education & Career */}
              <Collapsible 
                open={openSections.has('education')} 
                onOpenChange={() => toggleSection('education')}
              >
                <CollapsibleTrigger className="flex items-center justify-between w-full p-2 hover:bg-muted rounded">
                  <span className="font-medium">Education & Career</span>
                  <ChevronDown className="w-4 h-4" />
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-4 mt-4">
                  <div>
                    <Label className="flex items-center gap-2 mb-2">
                      <GraduationCap className="w-4 h-4" />
                      Education Level
                    </Label>
                    <div className="flex flex-wrap gap-2">
                      {educationOptions.map(level => (
                        <Button
                          key={level}
                          variant={filters.education_levels.includes(level) ? "default" : "outline"}
                          size="sm"
                          onClick={() => toggleArrayFilter(filters.education_levels, level, 'education_levels')}
                        >
                          {level}
                        </Button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <Label className="flex items-center gap-2 mb-2">
                      <Briefcase className="w-4 h-4" />
                      Profession Keywords
                    </Label>
                    <Input
                      placeholder="Engineer, Doctor, Teacher..."
                      onKeyPress={(e) => {
                        if (e.key === 'Enter') {
                          const value = e.currentTarget.value.trim();
                          if (value && !filters.profession_keywords.includes(value)) {
                            setFilters(prev => ({
                              ...prev,
                              profession_keywords: [...prev.profession_keywords, value]
                            }));
                            e.currentTarget.value = '';
                          }
                        }
                      }}
                    />
                    <div className="flex flex-wrap gap-1 mt-2">
                      {filters.profession_keywords.map(keyword => (
                        <Badge key={keyword} variant="secondary" className="gap-1">
                          {keyword}
                          <X 
                            className="w-3 h-3 cursor-pointer" 
                            onClick={() => toggleArrayFilter(filters.profession_keywords, keyword, 'profession_keywords')}
                          />
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CollapsibleContent>
              </Collapsible>

              {/* Interests & Lifestyle */}
              <Collapsible 
                open={openSections.has('interests')} 
                onOpenChange={() => toggleSection('interests')}
              >
                <CollapsibleTrigger className="flex items-center justify-between w-full p-2 hover:bg-muted rounded">
                  <span className="font-medium">Interests & Lifestyle</span>
                  <ChevronDown className="w-4 h-4" />
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-4 mt-4">
                  <div>
                    <Label className="flex items-center gap-2 mb-2">
                      <Heart className="w-4 h-4" />
                      Interests
                    </Label>
                    <Tabs defaultValue="Lifestyle" className="w-full">
                      <TabsList className="grid w-full grid-cols-3">
                        <TabsTrigger value="Lifestyle">Lifestyle</TabsTrigger>
                        <TabsTrigger value="Entertainment">Fun</TabsTrigger>
                        <TabsTrigger value="Outdoor">Outdoor</TabsTrigger>
                      </TabsList>
                      {Object.entries(interestCategories).map(([category, interests]) => (
                        <TabsContent key={category} value={category} className="mt-2">
                          <div className="flex flex-wrap gap-1">
                            {interests.map(interest => (
                              <Button
                                key={interest}
                                variant={filters.interests.includes(interest) ? "default" : "outline"}
                                size="sm"
                                onClick={() => toggleArrayFilter(filters.interests, interest, 'interests')}
                              >
                                {interest}
                              </Button>
                            ))}
                          </div>
                        </TabsContent>
                      ))}
                    </Tabs>
                  </div>

                  <div>
                    <Label className="mb-2 block">Relationship Goals</Label>
                    <div className="flex flex-wrap gap-2">
                      {relationshipGoals.map(goal => (
                        <Button
                          key={goal}
                          variant={filters.relationship_goals.includes(goal) ? "default" : "outline"}
                          size="sm"
                          onClick={() => toggleArrayFilter(filters.relationship_goals, goal, 'relationship_goals')}
                        >
                          {goal}
                        </Button>
                      ))}
                    </div>
                  </div>
                </CollapsibleContent>
              </Collapsible>

              {/* Advanced Options */}
              <Collapsible 
                open={openSections.has('advanced')} 
                onOpenChange={() => toggleSection('advanced')}
              >
                <CollapsibleTrigger className="flex items-center justify-between w-full p-2 hover:bg-muted rounded">
                  <span className="font-medium">Advanced Options</span>
                  <ChevronDown className="w-4 h-4" />
                </CollapsibleTrigger>
                <CollapsibleContent className="space-y-4 mt-4">
                  <div className="flex items-center justify-between">
                    <Label className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      Verified Only
                    </Label>
                    <Switch
                      checked={filters.verified_only}
                      onCheckedChange={(checked) => setFilters(prev => ({
                        ...prev,
                        verified_only: checked
                      }))}
                    />
                  </div>

                  <div>
                    <Label className="flex items-center gap-2 mb-2">
                      <Camera className="w-4 h-4" />
                      Minimum Photos: {filters.has_photos_min}
                    </Label>
                    <div className="px-2">
                      <Slider
                        value={[filters.has_photos_min]}
                        onValueChange={([value]) => setFilters(prev => ({
                          ...prev,
                          has_photos_min: value
                        }))}
                        min={1}
                        max={6}
                        step={1}
                        className="w-full"
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="flex items-center gap-2 mb-2">
                      <Star className="w-4 h-4" />
                      Compatibility Threshold: {filters.compatibility_threshold}%
                    </Label>
                    <div className="px-2">
                      <Slider
                        value={[filters.compatibility_threshold]}
                        onValueChange={([value]) => setFilters(prev => ({
                          ...prev,
                          compatibility_threshold: value
                        }))}
                        min={0}
                        max={100}
                        step={5}
                        className="w-full"
                      />
                    </div>
                  </div>

                  <div>
                    <Label className="mb-2 block">Active within (days): {filters.active_within_days}</Label>
                    <div className="px-2">
                      <Slider
                        value={[filters.active_within_days]}
                        onValueChange={([value]) => setFilters(prev => ({
                          ...prev,
                          active_within_days: value
                        }))}
                        min={1}
                        max={365}
                        step={1}
                        className="w-full"
                      />
                    </div>
                  </div>
                </CollapsibleContent>
              </Collapsible>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button onClick={performSearch} disabled={loading} className="flex-1">
                  {loading ? (
                    <>
                      <Search className="w-4 h-4 mr-2 animate-spin" />
                      Searching...
                    </>
                  ) : (
                    <>
                      <Search className="w-4 h-4 mr-2" />
                      Search
                    </>
                  )}
                </Button>
                <Button variant="outline" onClick={clearFilters}>
                  Clear
                </Button>
              </div>

              {/* Save Search */}
              {results.length > 0 && (
                <div className="space-y-2">
                  <Input
                    placeholder="Name this search..."
                    value={searchName}
                    onChange={(e) => setSearchName(e.target.value)}
                  />
                  <Button 
                    variant="outline" 
                    onClick={saveSearch}
                    disabled={!searchName.trim()}
                    className="w-full"
                  >
                    Save Search
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Saved Searches */}
          {savedSearches.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm">Saved Searches</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {savedSearches.map(search => (
                    <div key={search.id} className="flex items-center justify-between p-2 bg-muted rounded">
                      <span className="text-sm font-medium">{search.name}</span>
                      <Button 
                        size="sm" 
                        variant="ghost"
                        onClick={() => loadSearch(search.filters)}
                      >
                        Load
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Search Results */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                Search Results
                {results.length > 0 && (
                  <Badge variant="secondary">{results.length} matches</Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {results.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {results.map(result => (
                    <Card key={result.id} className="hover:shadow-md transition-shadow cursor-pointer">
                      <CardContent className="p-4">
                        <div className="space-y-3">
                          <div className="flex items-start justify-between">
                            <div className="flex items-center gap-3">
                              <img 
                                src={result.profile.photos[0] || "/placeholder.svg"} 
                                alt={result.profile.display_name}
                                className="w-12 h-12 rounded-full object-cover"
                              />
                              <div>
                                <h3 className="font-medium flex items-center gap-2">
                                  {result.profile.display_name}
                                  {result.is_verified && (
                                    <CheckCircle className="w-4 h-4 text-blue-500" />
                                  )}
                                </h3>
                                <p className="text-sm text-muted-foreground">
                                  {result.profile.age} • {result.distance_km}km away
                                </p>
                              </div>
                            </div>
                            <Badge variant={result.compatibility_score >= 80 ? "default" : "secondary"}>
                              {result.compatibility_score}% match
                            </Badge>
                          </div>

                          <p className="text-sm line-clamp-2">{result.profile.bio}</p>

                          {result.mutual_interests.length > 0 && (
                            <div className="flex flex-wrap gap-1">
                              {result.mutual_interests.slice(0, 3).map(interest => (
                                <Badge key={interest} variant="outline" className="text-xs">
                                  {interest}
                                </Badge>
                              ))}
                            </div>
                          )}

                          <div className="flex justify-between items-center text-xs text-muted-foreground">
                            <span>{result.profile.profession}</span>
                            <span>Active {result.last_active}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Search className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                  <h3 className="font-medium mb-2">No Search Results</h3>
                  <p className="text-sm text-muted-foreground">
                    Adjust your filters and try searching again
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}