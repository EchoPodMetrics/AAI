import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { toast } from '@/hooks/use-toast';

interface ExPhoto {
  id: string;
  photo_url: string;
  is_analyzed: boolean;
  analysis_confidence: number;
  analysis_data: any;
  created_at: string;
}

interface VisualPreferences {
  id: string;
  facial_features: any;
  body_type_preferences: any;
  style_preferences: any;
  color_preferences: any;
  overall_attractiveness_factors: any;
  confidence_score: number;
  updated_at: string;
}

export function useExPhotoAnalysis() {
  const { user } = useAuth();
  const [exPhotos, setExPhotos] = useState<ExPhoto[]>([]);
  const [visualPreferences, setVisualPreferences] = useState<VisualPreferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    if (user) {
      fetchData();
    }
  }, [user]);

  const fetchData = async () => {
    if (!user) return;

    setLoading(true);
    try {
      await Promise.all([
        fetchExPhotos(),
        fetchVisualPreferences()
      ]);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchExPhotos = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('user_ex_photos')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setExPhotos(data || []);
    } catch (error) {
      console.error('Error fetching ex photos:', error);
      toast({
        title: "Error",
        description: "Failed to load your ex photos",
        variant: "destructive"
      });
    }
  };

  const fetchVisualPreferences = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('user_visual_preferences')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      setVisualPreferences(data);
    } catch (error) {
      console.error('Error fetching visual preferences:', error);
    }
  };

  const uploadPhoto = async (file: File): Promise<boolean> => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to upload photos",
        variant: "destructive"
      });
      return false;
    }

    // Validate file
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid File",
        description: "Please upload an image file",
        variant: "destructive"
      });
      return false;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "Please upload an image smaller than 10MB",
        variant: "destructive"
      });
      return false;
    }

    setUploading(true);

    try {
      // Create unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      // Upload to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('ex-photos')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from('ex-photos')
        .getPublicUrl(fileName);

      // Save to database
      const { data: photoData, error: dbError } = await supabase
        .from('user_ex_photos')
        .insert({
          user_id: user.id,
          photo_url: urlData.publicUrl,
          is_analyzed: false,
          analysis_confidence: 0
        })
        .select()
        .single();

      if (dbError) throw dbError;

      // Refresh photos list
      await fetchExPhotos();

      // Start analysis
      analyzePhoto(photoData.id, urlData.publicUrl);

      toast({
        title: "Photo Uploaded",
        description: "Starting AI analysis...",
      });

      return true;
    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Upload Failed",
        description: error.message || "Failed to upload photo",
        variant: "destructive"
      });
      return false;
    } finally {
      setUploading(false);
    }
  };

  const analyzePhoto = async (photoId: string, imageUrl: string) => {
    setAnalyzing(true);

    try {
      const { data, error } = await supabase.functions.invoke('analyze-ex-photos', {
        body: {
          photo_id: photoId,
          image_url: imageUrl
        }
      });

      if (error) throw error;

      if (data?.success) {
        toast({
          title: "Analysis Complete",
          description: "Your visual preferences have been updated",
        });
        
        // Refresh data
        await fetchData();
      }
    } catch (error) {
      console.error('Analysis error:', error);
      toast({
        title: "Analysis Failed",
        description: "Failed to analyze photo. You can retry later.",
        variant: "destructive"
      });
    } finally {
      setAnalyzing(false);
    }
  };

  const deletePhoto = async (photoId: string): Promise<boolean> => {
    try {
      // Get photo details first
      const photo = exPhotos.find(p => p.id === photoId);
      if (!photo) return false;

      // Extract filename for storage deletion
      const urlParts = photo.photo_url.split('/');
      const fileName = urlParts[urlParts.length - 1];
      
      if (fileName) {
        await supabase.storage
          .from('ex-photos')
          .remove([`${user?.id}/${fileName}`]);
      }

      // Delete from database
      const { error } = await supabase
        .from('user_ex_photos')
        .delete()
        .eq('id', photoId)
        .eq('user_id', user?.id);

      if (error) throw error;

      // Refresh data
      await fetchData();

      toast({
        title: "Photo Deleted",
        description: "Photo removed successfully",
      });

      return true;
    } catch (error) {
      console.error('Delete error:', error);
      toast({
        title: "Delete Failed",
        description: "Failed to delete photo",
        variant: "destructive"
      });
      return false;
    }
  };

  const getAnalysisInsights = () => {
    if (!visualPreferences || !exPhotos.length) return null;

    const insights = {
      totalPhotos: exPhotos.length,
      analyzedPhotos: exPhotos.filter(p => p.is_analyzed).length,
      averageConfidence: exPhotos.reduce((acc, p) => acc + p.analysis_confidence, 0) / exPhotos.length,
      hasPreferences: visualPreferences.confidence_score > 0,
      readyForMatching: exPhotos.filter(p => p.is_analyzed).length >= 3
    };

    return insights;
  };

  return {
    exPhotos,
    visualPreferences,
    loading,
    uploading,
    analyzing,
    uploadPhoto,
    deletePhoto,
    analyzePhoto,
    refreshData: fetchData,
    getAnalysisInsights
  };
}