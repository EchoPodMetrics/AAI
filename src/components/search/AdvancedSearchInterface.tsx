import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useAdvancedSearch, type SearchFilters, type SearchResult } from "@/hooks/useAdvancedSearch";
import DailyMatchesCard from "@/components/matching/DailyMatchesCard";
import { 
  Search, 
  Filter, 
  Save, 
  MapPin, 
  Users, 
  Heart,
  Bookmark,
  SlidersHorizontal,
  Sparkles
} from "lucide-react";

export default function AdvancedSearchInterface() {
  const [searchQuery, setSearchQuery] = useState("");
  const [filters, setFilters] = useState<SearchFilters>({});
  const [showFilters, setShowFilters] = useState(false);
  const [ageRange, setAgeRange] = useState([18, 35]);
  const [heightRange, setHeightRange] = useState([150, 200]);
  const [saveSearchName, setSaveSearchName] = useState("");
  const [activeTab, setActiveTab] = useState("search");
  
  const { 
    loading, 
    searchResults, 
    savedSearches, 
    suggestions,
    performSearch,
    quickSearch,
    saveSearch,
    getSavedSearches,
    getSearchSuggestions,
    applySavedSearch,
    getFilterSummary,
  } = useAdvancedSearch();

  useEffect(() => {
    getSavedSearches();
    getSearchSuggestions();
  }, []);

  const handleSearch = async () => {
    const searchFilters = {
      ...filters,
      age_min: ageRange[0],
      age_max: ageRange[1],
      height_min: heightRange[0],
      height_max: heightRange[1],
    };
    
    await performSearch(searchFilters, searchQuery, "compatibility", 20);
  };

  const handleQuickSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      await quickSearch(searchQuery.trim());
    }
  };

  const handleSaveSearch = async () => {
    if (saveSearchName.trim()) {
      await saveSearch(saveSearchName.trim(), {
        ...filters,
        age_min: ageRange[0],
        age_max: ageRange[1],
        height_min: heightRange[0],
        height_max: heightRange[1],
      });
      setSaveSearchName("");
    }
  };

  const updateFilter = (key: string, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({});
    setAgeRange([18, 35]);
    setHeightRange([150, 200]);
  };

  const getActiveFilterCount = () => {
    return Object.keys(filters).filter(key => {
      const value = filters[key as keyof SearchFilters];
      if (Array.isArray(value)) return value.length > 0;
      return value !== undefined && value !== null && value !== "";
    }).length + (ageRange[0] !== 18 || ageRange[1] !== 35 ? 1 : 0) + (heightRange[0] !== 150 || heightRange[1] !== 200 ? 1 : 0);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold">Advanced Search</h1>
          <p className="text-muted-foreground">
            Find exactly who you're looking for with detailed filters
          </p>
        </div>
        
        <div className="flex space-x-2">
          <Button 
            variant="outline"
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center space-x-2"
          >
            <Filter className="w-4 h-4" />
            <span>Filters</span>
            {getActiveFilterCount() > 0 && (
              <Badge variant="secondary" className="ml-2">
                {getActiveFilterCount()}
              </Badge>
            )}
          </Button>
        </div>
      </div>

      {/* Quick Search */}
      <Card>
        <CardContent className="p-6">
          <form onSubmit={handleQuickSearch} className="flex space-x-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by interests, occupation, or keywords..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button type="submit" disabled={loading}>
              <Search className="w-4 h-4 mr-2" />
              Search
            </Button>
          </form>
          
          {getActiveFilterCount() > 0 && (
            <div className="mt-4 p-3 bg-muted rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Active Filters:</span>
                <Button variant="ghost" size="sm" onClick={clearFilters}>
                  Clear All
                </Button>
              </div>
              <p className="text-sm text-muted-foreground mt-1">
                {getFilterSummary(filters)}
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Advanced Filters */}
      {showFilters && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <SlidersHorizontal className="w-5 h-5 mr-2" />
              Advanced Filters
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Age Range */}
              <div className="space-y-3">
                <Label>Age Range: {ageRange[0]} - {ageRange[1]} years</Label>
                <Slider
                  value={ageRange}
                  onValueChange={setAgeRange}
                  max={99}
                  min={18}
                  step={1}
                  className="w-full"
                />
              </div>

              {/* Location */}
              <div className="space-y-3">
                <Label>City</Label>
                <Input
                  placeholder="Enter city name"
                  value={filters.city || ""}
                  onChange={(e) => updateFilter("city", e.target.value)}
                />
              </div>

              {/* Education */}
              <div className="space-y-3">
                <Label>Education Level</Label>
                <Select onValueChange={(value) => updateFilter("education_level", [value])}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select education level" />
                  </SelectTrigger>
                  <SelectContent>
                    {suggestions?.education_levels?.map((level) => (
                      <SelectItem key={level} value={level}>{level}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Height Range */}
              <div className="space-y-3">
                <Label>Height Range: {heightRange[0]} - {heightRange[1]} cm</Label>
                <Slider
                  value={heightRange}
                  onValueChange={setHeightRange}
                  max={250}
                  min={120}
                  step={1}
                  className="w-full"
                />
              </div>

              {/* Relationship Type */}
              <div className="space-y-3">
                <Label>Looking For</Label>
                <Select onValueChange={(value) => updateFilter("relationship_type", [value])}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select relationship type" />
                  </SelectTrigger>
                  <SelectContent>
                    {suggestions?.relationship_types?.map((type) => (
                      <SelectItem key={type} value={type}>{type}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Occupation */}
              <div className="space-y-3">
                <Label>Occupation</Label>
                <Input
                  placeholder="Enter occupation category"
                  value={filters.occupation_category || ""}
                  onChange={(e) => updateFilter("occupation_category", e.target.value)}
                />
              </div>
            </div>

            {/* Lifestyle Preferences */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="space-y-3">
                <Label>Smoking</Label>
                <Select onValueChange={(value) => updateFilter("smoking_preference", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Smoking preference" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="never">Never</SelectItem>
                    <SelectItem value="socially">Socially</SelectItem>
                    <SelectItem value="regularly">Regularly</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label>Drinking</Label>
                <Select onValueChange={(value) => updateFilter("drinking_preference", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Drinking preference" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="never">Never</SelectItem>
                    <SelectItem value="socially">Socially</SelectItem>
                    <SelectItem value="regularly">Regularly</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-3">
                <Label>Exercise</Label>
                <Select onValueChange={(value) => updateFilter("exercise_frequency", value)}>
                  <SelectTrigger>
                    <SelectValue placeholder="Exercise frequency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="never">Never</SelectItem>
                    <SelectItem value="sometimes">Sometimes</SelectItem>
                    <SelectItem value="regularly">Regularly</SelectItem>
                    <SelectItem value="daily">Daily</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            {/* Boolean Filters */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex items-center space-x-2">
                <Switch
                  id="verified-only"
                  checked={filters.verified_only || false}
                  onCheckedChange={(checked) => updateFilter("verified_only", checked)}
                />
                <Label htmlFor="verified-only">Verified profiles only</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  id="online-only"
                  checked={filters.online_only || false}
                  onCheckedChange={(checked) => updateFilter("online_only", checked)}
                />
                <Label htmlFor="online-only">Currently online</Label>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-wrap gap-4 pt-4 border-t">
              <Button onClick={handleSearch} disabled={loading}>
                <Search className="w-4 h-4 mr-2" />
                Apply Filters
              </Button>
              
              <Button variant="outline" onClick={clearFilters}>
                Clear All Filters
              </Button>

              <div className="flex space-x-2 ml-auto">
                <Input
                  placeholder="Name this search..."
                  value={saveSearchName}
                  onChange={(e) => setSaveSearchName(e.target.value)}
                  className="w-40"
                />
                <Button 
                  variant="outline" 
                  onClick={handleSaveSearch}
                  disabled={!saveSearchName.trim()}
                >
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Results and Saved Searches */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="search">
            Search Results ({searchResults.length})
          </TabsTrigger>
          <TabsTrigger value="saved">
            <Bookmark className="w-4 h-4 mr-1" />
            Saved Searches ({savedSearches.length})
          </TabsTrigger>
          <TabsTrigger value="suggestions">
            <Sparkles className="w-4 h-4 mr-1" />
            Suggestions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="search" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center">
                  <Users className="w-5 h-5 mr-2" />
                  Search Results
                </span>
                {searchResults.length > 0 && (
                  <Badge variant="secondary">
                    {searchResults.length} matches found
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="aspect-[3/4] bg-muted rounded-lg mb-4" />
                      <div className="space-y-2">
                        <div className="h-4 bg-muted rounded w-3/4" />
                        <div className="h-3 bg-muted rounded w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : searchResults.length === 0 ? (
                <div className="text-center py-12">
                  <Search className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No matches found</h3>
                  <p className="text-muted-foreground">
                    Try adjusting your search criteria or expanding your filters
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {searchResults.map((result) => {
                    // Transform search result to match DailyMatchesCard expected format
                    const matchData = {
                      id: result.id,
                      user_id: result.id,
                      matched_user_id: result.id,
                      compatibility_score: result.compatibility_score,
                      match_type: 'search',
                      status: 'pending',
                      created_at: new Date().toISOString(),
                      profile: {
                        id: result.id,
                        display_name: result.first_name,
                        first_name: result.first_name,
                        age: result.age,
                        city: result.city,
                        occupation: result.occupation,
                        bio: result.bio,
                        avatar_url: result.avatar_url,
                        interests: result.interests
                      },
                      match_factors: result.match_factors
                    };
                    
                    return (
                      <DailyMatchesCard key={result.id} match={matchData} />
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="saved" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bookmark className="w-5 h-5 mr-2" />
                Saved Searches
              </CardTitle>
            </CardHeader>
            <CardContent>
              {savedSearches.length === 0 ? (
                <div className="text-center py-12">
                  <Bookmark className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No saved searches</h3>
                  <p className="text-muted-foreground">
                    Save your favorite search combinations for quick access
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {savedSearches.map((savedSearch) => (
                    <Card key={savedSearch.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-center justify-between">
                          <div>
                            <h4 className="font-semibold">{savedSearch.search_name}</h4>
                            <p className="text-sm text-muted-foreground">
                              {getFilterSummary(savedSearch.search_criteria)}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              Saved {new Date(savedSearch.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          <Button 
                            onClick={() => applySavedSearch(savedSearch)}
                            disabled={loading}
                          >
                            Use Search
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="suggestions" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Popular Locations</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {suggestions?.popular_locations?.map((location) => (
                    <Button
                      key={location}
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        updateFilter("city", location);
                        handleSearch();
                      }}
                    >
                      <MapPin className="w-3 h-3 mr-1" />
                      {location}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Trending Interests</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {suggestions?.trending_interests?.map((interest) => (
                    <Button
                      key={interest}
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSearchQuery(interest);
                        quickSearch(interest);
                      }}
                    >
                      <Heart className="w-3 h-3 mr-1" />
                      {interest}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>Quick Age Filters</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {suggestions?.age_ranges?.map((range) => (
                    <Button
                      key={range.label}
                      variant="outline"
                      onClick={() => {
                        setAgeRange([range.min, range.max]);
                        updateFilter("age_min", range.min);
                        updateFilter("age_max", range.max);
                        handleSearch();
                      }}
                      className="flex flex-col h-16"
                    >
                      <span className="font-semibold">{range.label}</span>
                      <span className="text-xs text-muted-foreground">
                        {range.min}-{range.max} years
                      </span>
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}