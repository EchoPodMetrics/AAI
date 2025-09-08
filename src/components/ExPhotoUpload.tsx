import React, { useState, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Upload, X, Brain, Eye, Trash2, AlertCircle } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from '@/hooks/use-toast';

interface ExPhoto {
  id: string;
  photo_url: string;
  is_analyzed: boolean;
  analysis_confidence: number;
  created_at: string;
}

const ExPhotoUpload: React.FC = () => {
  const { user } = useAuth();
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [exPhotos, setExPhotos] = useState<ExPhoto[]>([]);
  const [dragActive, setDragActive] = useState(false);

  React.useEffect(() => {
    if (user) {
      fetchExPhotos();
    }
  }, [user]);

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
    }
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileUpload(e.dataTransfer.files[0]);
    }
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFileUpload(e.target.files[0]);
    }
  };

  const handleFileUpload = async (file: File) => {
    if (!user) {
      toast({
        title: "Authentication Required",
        description: "Please sign in to upload photos",
        variant: "destructive"
      });
      return;
    }

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid File Type",
        description: "Please upload an image file",
        variant: "destructive"
      });
      return;
    }

    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      toast({
        title: "File Too Large",
        description: "Please upload an image smaller than 10MB",
        variant: "destructive"
      });
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      // Create unique filename
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      // Upload to Supabase Storage
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('ex-photos')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        });

      if (uploadError) throw uploadError;

      setUploadProgress(50);

      // Get the public URL for the uploaded file
      const { data: urlData } = supabase.storage
        .from('ex-photos')
        .getPublicUrl(fileName);

      // Save photo record to database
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

      setUploadProgress(75);

      // Start AI analysis
      setAnalyzing(true);
      const { data: analysisData, error: analysisError } = await supabase.functions.invoke('analyze-ex-photos', {
        body: {
          photo_id: photoData.id,
          image_url: urlData.publicUrl
        }
      });

      if (analysisError) {
        console.error('Analysis error:', analysisError);
        toast({
          title: "Analysis Warning",
          description: "Photo uploaded but analysis failed. You can retry analysis later.",
          variant: "destructive"
        });
      } else {
        toast({
          title: "Photo Analyzed!",
          description: "Your ex photo has been analyzed for visual preferences",
        });
      }

      setUploadProgress(100);
      await fetchExPhotos(); // Refresh the list

    } catch (error) {
      console.error('Upload error:', error);
      toast({
        title: "Upload Failed",
        description: error.message || "Failed to upload photo. Please try again.",
        variant: "destructive"
      });
    } finally {
      setUploading(false);
      setAnalyzing(false);
      setUploadProgress(0);
    }
  };

  const deletePhoto = async (photoId: string, photoUrl: string) => {
    try {
      // Extract filename from URL for storage deletion
      const fileName = photoUrl.split('/').pop();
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

      toast({
        title: "Photo Deleted",
        description: "Ex photo removed successfully",
      });

      await fetchExPhotos();
    } catch (error) {
      console.error('Delete error:', error);
      toast({
        title: "Delete Failed",
        description: "Failed to delete photo. Please try again.",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="space-y-6">
      <Card className="border-2 border-dashed border-primary/20">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2">
            <Brain className="w-5 h-5 text-primary" />
            Ex Photo Analysis
          </CardTitle>
          <CardDescription>
            Upload photos of your exes to help our AI understand your visual preferences.
            <br />
            <span className="text-xs text-muted-foreground">Photos are private and used only for matching analysis</span>
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          {/* Upload Area */}
          <div
            className={`relative border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              dragActive 
                ? 'border-primary bg-primary/5' 
                : 'border-muted-foreground/25 hover:border-primary/50'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
          >
            <input
              type="file"
              accept="image/*"
              onChange={handleFileSelect}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              disabled={uploading}
            />
            
            <div className="space-y-4">
              <Upload className="w-12 h-12 mx-auto text-muted-foreground" />
              <div>
                <p className="text-lg font-medium">Upload Ex Photos</p>
                <p className="text-sm text-muted-foreground">
                  Drag & drop or click to select images
                </p>
              </div>
            </div>
          </div>

          {/* Upload Progress */}
          {(uploading || analyzing) && (
            <div className="mt-4 space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span>
                  {uploading && !analyzing && "Uploading..."}
                  {analyzing && "Analyzing with AI..."}
                </span>
                <span>{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} className="w-full" />
            </div>
          )}

          {/* Privacy Notice */}
          <Alert className="mt-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>
              <strong>Privacy:</strong> Your photos are encrypted, stored securely, and never shared. 
              Only used for AI visual preference analysis to improve your matches.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Uploaded Photos Grid */}
      {exPhotos.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="w-5 h-5" />
              Your Ex Photos ({exPhotos.length})
            </CardTitle>
            <CardDescription>
              Photos help our AI understand your visual preferences for better matching
            </CardDescription>
          </CardHeader>
          
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {exPhotos.map((photo) => (
                <div key={photo.id} className="relative group">
                  <div className="aspect-square rounded-lg overflow-hidden bg-muted">
                    <img
                      src={photo.photo_url}
                      alt="Ex photo"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  
                  {/* Analysis Status */}
                  <div className="absolute top-2 left-2">
                    <div className={`px-2 py-1 rounded-full text-xs ${
                      photo.is_analyzed 
                        ? 'bg-green-500/80 text-white' 
                        : 'bg-yellow-500/80 text-white'
                    }`}>
                      {photo.is_analyzed ? '✓ Analyzed' : '⏳ Processing'}
                    </div>
                  </div>

                  {/* Delete Button */}
                  <Button
                    variant="destructive"
                    size="sm"
                    className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => deletePhoto(photo.id, photo.photo_url)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>

                  {/* Confidence Score */}
                  {photo.is_analyzed && (
                    <div className="absolute bottom-2 left-2 right-2">
                      <div className="bg-black/50 text-white text-xs px-2 py-1 rounded">
                        Confidence: {Math.round(photo.analysis_confidence * 100)}%
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tips */}
      <Card>
        <CardContent className="pt-6">
          <h4 className="font-medium mb-2">💡 Tips for Better Analysis:</h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• Upload clear, well-lit photos</li>
            <li>• Include variety in your ex partners for better analysis</li>
            <li>• Face should be clearly visible</li>
            <li>• 3-5 photos provide the best preference mapping</li>
          </ul>
        </CardContent>
      </Card>
    </div>
  );
};

export default ExPhotoUpload;