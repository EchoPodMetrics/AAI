import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface PhotoAnalysisResult {
  contains_human: boolean;
  confidence: number;
  description: string;
  detected_objects: string[];
}

export const usePhotoAnalysis = () => {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const { toast } = useToast();

  const analyzePhoto = async (photoUrl: string, userId: string): Promise<PhotoAnalysisResult | null> => {
    setIsAnalyzing(true);
    
    try {
      console.log('Starting photo analysis for:', photoUrl);
      
      const { data, error } = await supabase.functions.invoke('analyze-photo-content', {
        body: {
          photoUrl,
          userId
        }
      });

      if (error) {
        console.error('Photo analysis error:', error);
        throw error;
      }

      if (!data.success) {
        throw new Error(data.error || 'Photo analysis failed');
      }

      console.log('Photo analysis completed:', data.analysis);
      
      // Show user-friendly feedback
      if (data.analysis.contains_human) {
        toast({
          title: "Photo Contains Human 👤",
          description: "This photo will only be visible to you. Others will see your non-human photos (pets, places, objects).",
          variant: "default"
        });
      } else {
        toast({
          title: "Photo Approved! ✅",
          description: `Great ${data.analysis.detected_objects?.[0] || 'photo'}! This will be visible to your matches.`,
          variant: "default"
        });
      }

      return data.analysis;
    } catch (error) {
      console.error('Error analyzing photo:', error);
      toast({
        title: "Analysis Failed",
        description: "Couldn't analyze photo content. Photo saved but may not be visible to matches.",
        variant: "destructive"
      });
      return null;
    } finally {
      setIsAnalyzing(false);
    }
  };

  const getFilteredPhotos = async (userId: string): Promise<string[]> => {
    try {
      const { data, error } = await supabase
        .from('photo_analysis')
        .select('photo_url')
        .eq('user_id', userId)
        .eq('contains_human', false);

      if (error) {
        console.error('Error fetching filtered photos:', error);
        return [];
      }

      return data.map(item => item.photo_url);
    } catch (error) {
      console.error('Error in getFilteredPhotos:', error);
      return [];
    }
  };

  const getAllPhotosWithAnalysis = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('photo_analysis')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching photo analysis:', error);
        return [];
      }

      return data;
    } catch (error) {
      console.error('Error in getAllPhotosWithAnalysis:', error);
      return [];
    }
  };

  return {
    analyzePhoto,
    getFilteredPhotos,
    getAllPhotosWithAnalysis,
    isAnalyzing
  };
};