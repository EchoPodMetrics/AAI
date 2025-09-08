import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { X, Upload, Camera } from 'lucide-react';
import { toast } from 'sonner';
import NavigationHeader from '@/components/NavigationHeader';

interface ProfileFormData {
  display_name: string;
  age: number | null;
  location: string;
  bio: string;
  interests: string[];
  profession: string;
  education_level: string;
  height: number | null;
  photos: string[];
}

const ProfileCreation = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [photoUploading, setPhotoUploading] = useState(false);
  const [formData, setFormData] = useState<ProfileFormData>({
    display_name: '',
    age: null,
    location: '',
    bio: '',
    interests: [],
    profession: '',
    education_level: '',
    height: null,
    photos: []
  });
  const [newInterest, setNewInterest] = useState('');

  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    loadExistingProfile();
  }, [user, navigate]);

  const loadExistingProfile = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('user_id', user.id)
        .single();

      if (data && !error) {
        setFormData({
          display_name: data.display_name || '',
          age: data.age,
          location: data.location || '',
          bio: data.bio || '',
          interests: data.interests || [],
          profession: data.profession || '',
          education_level: data.education_level || '',
          height: data.height,
          photos: data.photos || []
        });
      }
    } catch (error) {
      console.log('No existing profile found');
    }
  };

  const handlePhotoUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    if (formData.photos.length >= 6) {
      toast.error('Maximum 6 photos allowed');
      return;
    }

    setPhotoUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('profile-photos')
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('profile-photos')
        .getPublicUrl(fileName);

      setFormData(prev => ({
        ...prev,
        photos: [...prev.photos, urlData.publicUrl]
      }));

      // Analyze photo content for human detection
      try {
        const { data, error: analysisError } = await supabase.functions.invoke('analyze-photo-content', {
          body: {
            photoUrl: urlData.publicUrl,
            userId: user.id
          }
        });

        if (analysisError) {
          console.error('Photo analysis error:', analysisError);
          toast.success('Photo uploaded successfully!');
        } else if (data?.analysis) {
          const containsHuman = data.analysis.contains_human;
          if (containsHuman) {
            toast.success('Photo uploaded! 👤 This photo will only be visible to you.');
          } else {
            toast.success(`Photo uploaded! ✅ Great ${data.analysis.detected_objects?.[0] || 'photo'} - visible to matches!`);
          }
        }
      } catch (analysisError) {
        console.error('Photo analysis failed:', analysisError);
        toast.success('Photo uploaded successfully!');
      }

    } catch (error) {
      console.error('Photo upload error:', error);
      toast.error('Failed to upload photo');
    } finally {
      setPhotoUploading(false);
    }
  };

  const removePhoto = (index: number) => {
    setFormData(prev => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index)
    }));
  };

  const addInterest = () => {
    if (newInterest.trim() && !formData.interests.includes(newInterest.trim())) {
      setFormData(prev => ({
        ...prev,
        interests: [...prev.interests, newInterest.trim()]
      }));
      setNewInterest('');
    }
  };

  const removeInterest = (interest: string) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.filter(i => i !== interest)
    }));
  };

  const calculateCompletionScore = (data: ProfileFormData): number => {
    let score = 0;
    
    if (data.display_name) score += 10;
    if (data.age) score += 10;
    if (data.location) score += 10;
    if (data.bio && data.bio.length > 50) score += 15;
    if (data.profession) score += 10;
    if (data.education_level) score += 10;
    if (data.height) score += 5;
    if (data.photos.length >= 1) score += 10;
    if (data.photos.length >= 3) score += 10;
    if (data.interests.length >= 3) score += 10;

    return score;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    if (!formData.display_name || !formData.age || formData.photos.length === 0) {
      toast.error('Please fill in name, age, and upload at least one photo');
      return;
    }

    setLoading(true);
    try {
      const completionScore = calculateCompletionScore(formData);

      const { error } = await supabase
        .from('profiles')
        .upsert({
          user_id: user.id,
          ...formData,
          profile_completion_score: completionScore,
          updated_at: new Date().toISOString()
        });

      if (error) throw error;

      toast.success('Profile saved successfully!');
      navigate('/onboarding');
    } catch (error) {
      console.error('Profile save error:', error);
      toast.error('Failed to save profile');
    } finally {
      setLoading(false);
    }
  };

  const completionScore = calculateCompletionScore(formData);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
      <NavigationHeader title="Create Your Profile" />
      
      <main className="container mx-auto px-4 py-8 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="text-center">
              Create Your Dating Profile
              <div className="text-sm text-muted-foreground mt-2">
                Completion: {completionScore}%
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Photos Section */}
              <div className="space-y-4">
                <Label>Photos (Required - Add at least 1)</Label>
                <div className="grid grid-cols-3 gap-4">
                  {formData.photos.map((photo, index) => (
                    <div key={index} className="relative aspect-square">
                      <img 
                        src={photo} 
                        alt={`Profile ${index + 1}`}
                        className="w-full h-full object-cover rounded-lg"
                      />
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute top-1 right-1 w-6 h-6 p-0"
                        onClick={() => removePhoto(index)}
                      >
                        <X className="w-3 h-3" />
                      </Button>
                    </div>
                  ))}
                  
                  {formData.photos.length < 6 && (
                    <label className="border-2 border-dashed border-muted-foreground/25 rounded-lg aspect-square flex flex-col items-center justify-center cursor-pointer hover:border-primary/50 transition-colors">
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={handlePhotoUpload}
                        disabled={photoUploading}
                      />
                      {photoUploading ? (
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
                      ) : (
                        <>
                          <Camera className="w-6 h-6 mb-2 text-muted-foreground" />
                          <span className="text-xs text-center text-muted-foreground">Add Photo</span>
                        </>
                      )}
                    </label>
                  )}
                </div>
              </div>

              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="display_name">Name *</Label>
                  <Input
                    id="display_name"
                    value={formData.display_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, display_name: e.target.value }))}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="age">Age *</Label>
                  <Input
                    id="age"
                    type="number"
                    min="18"
                    max="99"
                    value={formData.age || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, age: parseInt(e.target.value) || null }))}
                    required
                  />
                </div>
              </div>

              <div>
                <Label htmlFor="location">Location</Label>
                <Input
                  id="location"
                  value={formData.location}
                  onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="City, State"
                />
              </div>

              <div>
                <Label htmlFor="bio">Bio</Label>
                <Textarea
                  id="bio"
                  value={formData.bio}
                  onChange={(e) => setFormData(prev => ({ ...prev, bio: e.target.value }))}
                  placeholder="Tell people about yourself..."
                  rows={4}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {formData.bio.length}/500 characters
                </p>
              </div>

              {/* Professional Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="profession">Profession</Label>
                  <Input
                    id="profession"
                    value={formData.profession}
                    onChange={(e) => setFormData(prev => ({ ...prev, profession: e.target.value }))}
                  />
                </div>
                <div>
                  <Label htmlFor="education">Education</Label>
                  <Select value={formData.education_level} onValueChange={(value) => setFormData(prev => ({ ...prev, education_level: value }))}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select education" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="high_school">High School</SelectItem>
                      <SelectItem value="some_college">Some College</SelectItem>
                      <SelectItem value="bachelors">Bachelor's Degree</SelectItem>
                      <SelectItem value="masters">Master's Degree</SelectItem>
                      <SelectItem value="doctorate">Doctorate</SelectItem>
                      <SelectItem value="trade_school">Trade School</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="height">Height (inches)</Label>
                <Input
                  id="height"
                  type="number"
                  min="48"
                  max="96"
                  value={formData.height || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, height: parseInt(e.target.value) || null }))}
                  placeholder="e.g., 68 for 5'8&quot;"
                />
              </div>

              {/* Interests */}
              <div className="space-y-3">
                <Label>Interests</Label>
                <div className="flex gap-2">
                  <Input
                    value={newInterest}
                    onChange={(e) => setNewInterest(e.target.value)}
                    placeholder="Add an interest"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addInterest())}
                  />
                  <Button type="button" onClick={addInterest} variant="outline">
                    Add
                  </Button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {formData.interests.map((interest) => (
                    <Badge key={interest} variant="secondary" className="cursor-pointer" onClick={() => removeInterest(interest)}>
                      {interest} <X className="w-3 h-3 ml-1" />
                    </Badge>
                  ))}
                </div>
              </div>

              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? 'Saving...' : 'Save Profile'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default ProfileCreation;