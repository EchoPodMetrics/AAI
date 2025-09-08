import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface SearchFilters {
  age_min?: number;
  age_max?: number;
  city?: string;
  country?: string;
  education_level?: string[];
  occupation_category?: string;
  relationship_type?: string[];
  height_min?: number;
  height_max?: number;
  smoking_preference?: string;
  drinking_preference?: string;
  exercise_frequency?: string;
  religion?: string[];
  verified_only?: boolean;
  online_only?: boolean;
}

export interface SearchResult {
  id: string;
  first_name?: string;
  age?: number;
  city?: string;
  occupation?: string;
  bio?: string;
  avatar_url?: string;
  interests?: string[];
  compatibility_score: number;
  mutual_interests: string[];
  distance_score: number;
  match_factors: string[];
  last_seen?: string;
  is_verified?: boolean;
}

export interface SavedSearch {
  id: string;
  search_name: string;
  search_criteria: SearchFilters;
  created_at: string;
}

export interface SearchSuggestions {
  popular_locations: string[];
  trending_interests: string[];
  age_ranges: Array<{ label: string; min: number; max: number }>;
  education_levels: string[];
  relationship_types: string[];
}

export const useAdvancedSearch = () => {
  const [loading, setLoading] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [savedSearches, setSavedSearches] = useState<SavedSearch[]>([]);
  const [suggestions, setSuggestions] = useState<SearchSuggestions | null>(null);
  const [lastSearchMeta, setLastSearchMeta] = useState<any>(null);
  const { toast } = useToast();

  const performSearch = async (
    filters: SearchFilters = {},
    searchQuery: string = "",
    sortBy: string = "compatibility",
    limit: number = 20,
    offset: number = 0
  ) => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('advanced-search-engine', {
        body: {
          action: 'advanced_search',
          filters,
          search_query: searchQuery,
          sort_by: sortBy,
          limit,
          offset
        }
      });

      if (error) throw error;

      setSearchResults(data.results || []);
      setLastSearchMeta(data.search_metadata);
      
      const filterCount = Object.keys(filters).length;
      toast({
        title: "Search Complete! 🔍",
        description: `Found ${data.results?.length || 0} matches${filterCount > 0 ? ` with ${filterCount} filters` : ''}.`,
      });

      return data;
    } catch (error) {
      toast({
        title: "Search Error",
        description: "Unable to perform search. Please try again.",
        variant: "destructive",
      });
      console.error("Advanced search error:", error);
      return null;
    } finally {
      setLoading(false);
    }
  };

  const quickSearch = async (query: string) => {
    return performSearch({}, query, "compatibility", 10);
  };

  const searchByLocation = async (city: string, country?: string) => {
    return performSearch({ city, country }, "", "distance");
  };

  const searchByAge = async (minAge: number, maxAge: number) => {
    return performSearch({ age_min: minAge, age_max: maxAge });
  };

  const searchByInterests = async (interests: string[]) => {
    const query = interests.join(" OR ");
    return performSearch({}, query);
  };

  const saveSearch = async (searchName: string, searchCriteria: SearchFilters) => {
    try {
      const { error } = await supabase.functions.invoke('advanced-search-engine', {
        body: {
          action: 'save_search',
          filters: {
            search_name: searchName,
            search_criteria: searchCriteria
          }
        }
      });

      if (error) throw error;

      toast({
        title: "Search Saved! 💾",
        description: `"${searchName}" has been saved to your searches.`,
      });

      await getSavedSearches(); // Refresh saved searches
    } catch (error) {
      toast({
        title: "Save Error",
        description: "Unable to save search. Please try again.",
        variant: "destructive",
      });
      console.error("Save search error:", error);
    }
  };

  const getSavedSearches = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('advanced-search-engine', {
        body: { action: 'get_saved_searches' }
      });

      if (error) throw error;

      setSavedSearches(data.saved_searches || []);
      return data.saved_searches;
    } catch (error) {
      console.error("Get saved searches error:", error);
      return [];
    }
  };

  const getSearchSuggestions = async () => {
    try {
      const { data, error } = await supabase.functions.invoke('advanced-search-engine', {
        body: { action: 'get_search_suggestions' }
      });

      if (error) throw error;

      setSuggestions(data.suggestions);
      return data.suggestions;
    } catch (error) {
      console.error("Get suggestions error:", error);
      return null;
    }
  };

  const applySavedSearch = async (savedSearch: SavedSearch) => {
    return performSearch(savedSearch.search_criteria);
  };

  const getFilterSummary = (filters: SearchFilters): string => {
    const activeFilters: string[] = [];
    
    if (filters.age_min || filters.age_max) {
      const ageRange = `${filters.age_min || 18}-${filters.age_max || 99}`;
      activeFilters.push(`Age: ${ageRange}`);
    }
    
    if (filters.city) {
      activeFilters.push(`Location: ${filters.city}`);
    }
    
    if (filters.education_level && filters.education_level.length > 0) {
      activeFilters.push(`Education: ${filters.education_level.join(', ')}`);
    }
    
    if (filters.verified_only) {
      activeFilters.push('Verified Only');
    }
    
    if (filters.online_only) {
      activeFilters.push('Online Now');
    }
    
    return activeFilters.length > 0 ? activeFilters.join(' • ') : 'No filters applied';
  };

  const clearSearch = () => {
    setSearchResults([]);
    setLastSearchMeta(null);
  };

  const clearSavedSearches = () => {
    setSavedSearches([]);
  };

  return {
    loading,
    searchResults,
    savedSearches,
    suggestions,
    lastSearchMeta,
    performSearch,
    quickSearch,
    searchByLocation,
    searchByAge,
    searchByInterests,
    saveSearch,
    getSavedSearches,
    getSearchSuggestions,
    applySavedSearch,
    getFilterSummary,
    clearSearch,
    clearSavedSearches,
  };
};