import React, { useEffect, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface FilteredPhotoDisplayProps {
  userId: string;
  className?: string;
  maxPhotos?: number;
  showPlaceholder?: boolean;
}

export const FilteredPhotoDisplay: React.FC<FilteredPhotoDisplayProps> = ({
  userId,
  className = "",
  maxPhotos = 1,
  showPlaceholder = true
}) => {
  const [nonHumanPhotos, setNonHumanPhotos] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFilteredPhotos = async () => {
      try {
        // Get photos that don't contain humans
        const { data, error } = await supabase
          .from('photo_analysis')
          .select('photo_url, analysis_data')
          .eq('user_id', userId)
          .eq('contains_human', false)
          .order('created_at', { ascending: false })
          .limit(maxPhotos);

        if (error) {
          console.error('Error fetching filtered photos:', error);
        } else {
          setNonHumanPhotos(data?.map(item => item.photo_url) || []);
        }
      } catch (error) {
        console.error('Error in fetchFilteredPhotos:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFilteredPhotos();
  }, [userId, maxPhotos]);

  if (loading) {
    return (
      <div className={`bg-gray-200 animate-pulse rounded-lg ${className}`}>
        <div className="w-full h-full bg-gray-300 rounded-lg"></div>
      </div>
    );
  }

  if (nonHumanPhotos.length === 0) {
    if (!showPlaceholder) {
      // Return a simple fallback for conversations
      const userInitial = userId.charAt(0).toUpperCase();
      return (
        <div className={`bg-primary text-primary-foreground flex items-center justify-center font-medium ${className}`}>
          {userInitial}
        </div>
      );
    }
    
    return (
      <div className={`bg-gradient-to-br from-purple-100 to-pink-100 rounded-lg flex items-center justify-center ${className}`}>
        <div className="text-center p-4">
          <div className="text-2xl mb-2">🎨</div>
          <p className="text-sm text-gray-600">
            No shareable photos yet.<br />
            Upload pets, places, or interests!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`relative ${className}`}>
      <img
        src={nonHumanPhotos[0]}
        alt="Profile content"
        className="w-full h-full object-cover rounded-lg"
        onError={(e) => {
          e.currentTarget.src = "/placeholder.svg";
        }}
      />
      {nonHumanPhotos.length > 1 && (
        <div className="absolute top-2 right-2 bg-black/70 text-white text-xs px-2 py-1 rounded-full">
          +{nonHumanPhotos.length - 1}
        </div>
      )}
    </div>
  );
};

// Helper hook for getting filtered photos
export const useFilteredPhotos = (userId: string) => {
  const [nonHumanPhotos, setNonHumanPhotos] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchFilteredPhotos = async () => {
      try {
        const { data, error } = await supabase
          .from('photo_analysis')
          .select('photo_url')
          .eq('user_id', userId)
          .eq('contains_human', false)
          .order('created_at', { ascending: false });

        if (error) {
          console.error('Error fetching filtered photos:', error);
        } else {
          setNonHumanPhotos(data?.map(item => item.photo_url) || []);
        }
      } catch (error) {
        console.error('Error in fetchFilteredPhotos:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchFilteredPhotos();
  }, [userId]);

  return { nonHumanPhotos, loading };
};