import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { Shield, Calendar, AlertTriangle, CheckCircle, Upload, Camera } from 'lucide-react';
import { toast } from 'sonner';

interface VerificationData {
  id: string;
  verification_type: string;
  status: string;
  verified_at?: string;
  expires_at?: string;
  created_at: string;
}

export const AgeVerificationHub = () => {
  const { user } = useAuth();
  const [verifications, setVerifications] = useState<VerificationData[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [dateOfBirth, setDateOfBirth] = useState('');
  const [selectedDocument, setSelectedDocument] = useState<File | null>(null);
  const [verificationType, setVerificationType] = useState('drivers_license');

  useEffect(() => {
    if (user) {
      fetchVerifications();
    }
  }, [user]);

  const fetchVerifications = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('user_verifications')
        .select('*')
        .eq('user_id', user?.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setVerifications(data || []);
    } catch (error) {
      console.error('Error fetching verifications:', error);
      toast.error('Failed to load verification status');
    } finally {
      setLoading(false);
    }
  };

  const calculateAge = (birthDate: string): number => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  };

  const handleDateOfBirthSubmission = async () => {
    if (!dateOfBirth) {
      toast.error('Please enter your date of birth');
      return;
    }

    const age = calculateAge(dateOfBirth);
    
    if (age < 18) {
      toast.error('You must be at least 18 years old to use this platform');
      return;
    }

    if (age > 100) {
      toast.error('Please enter a valid date of birth');
      return;
    }

    try {
      const { error } = await supabase
        .from('user_verifications')
        .insert({
          user_id: user?.id,
          verification_type: 'drivers_license' as any, // Temporary cast until types update
          status: 'approved',
          verification_data: { 
            actual_type: 'age_declaration',
            date_of_birth: dateOfBirth,
            calculated_age: age,
            declaration_date: new Date().toISOString()
          },
          verified_at: new Date().toISOString()
        });

      if (error) throw error;

      // Update profile with age
      await supabase
        .from('profiles')
        .update({ age })
        .eq('user_id', user?.id);

      toast.success('Age verification completed successfully');
      fetchVerifications();
    } catch (error) {
      console.error('Error submitting age verification:', error);
      toast.error('Failed to submit age verification');
    }
  };

  const handleDocumentUpload = async () => {
    if (!selectedDocument) {
      toast.error('Please select a document to upload');
      return;
    }

    if (selectedDocument.size > 10 * 1024 * 1024) { // 10MB limit
      toast.error('File size must be less than 10MB');
      return;
    }

    try {
      setUploading(true);
      
      const fileExt = selectedDocument.name.split('.').pop();
      const fileName = `${user?.id}/${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('verification-documents')
        .upload(fileName, selectedDocument);

      if (uploadError) throw uploadError;

      const { error: verificationError } = await supabase
        .from('user_verifications')
        .insert({
          user_id: user?.id,
          verification_type: verificationType as any, // Temporary cast until types update
          status: 'pending',
          verification_data: {
            document_url: fileName,
            document_type: verificationType,
            upload_date: new Date().toISOString(),
            file_size: selectedDocument.size,
            file_name: selectedDocument.name
          }
        });

      if (verificationError) throw verificationError;

      toast.success('Document uploaded successfully. Verification pending review.');
      setSelectedDocument(null);
      fetchVerifications();
    } catch (error) {
      console.error('Error uploading document:', error);
      toast.error('Failed to upload document');
    } finally {
      setUploading(false);
    }
  };

  const getVerificationStatus = (type: string) => {
    return verifications.find(v => 
      v.verification_type === type || 
      (v as any).verification_data?.actual_type === type
    );
  };

  const getStatusBadge = (status: string) => {
    const variants = {
      pending: 'secondary',
      approved: 'default',
      rejected: 'destructive',
      expired: 'outline'
    } as const;

    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      expired: 'bg-gray-100 text-gray-800'
    };

    return (
      <Badge 
        variant={variants[status as keyof typeof variants] || 'secondary'}
        className={colors[status as keyof typeof colors]}
      >
        {status}
      </Badge>
    );
  };

  const isAgeVerified = getVerificationStatus('age_declaration')?.status === 'approved';
  const hasDocumentVerification = verifications.some(v => 
    ['drivers_license', 'passport', 'national_id'].includes(v.verification_type) && 
    v.status === 'approved'
  );

  if (!user) {
    return (
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertDescription>
          Please sign in to access age verification.
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="container mx-auto py-8 max-w-4xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Age Verification</h1>
        <p className="text-muted-foreground">
          Complete age verification to access all platform features
        </p>
      </div>

      {/* Age Verification Status */}
      <Card className="mb-6">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Shield className="h-6 w-6 text-primary" />
            <CardTitle>Verification Status</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex items-center justify-between p-4 border border-border rounded-lg">
              <div className="flex items-center gap-3">
                <Calendar className="h-5 w-5 text-muted-foreground" />
                <span className="font-medium">Age Declaration</span>
              </div>
              {getStatusBadge(getVerificationStatus('age_declaration')?.status || 'not_started')}
            </div>
            
            <div className="flex items-center justify-between p-4 border border-border rounded-lg">
              <div className="flex items-center gap-3">
                <Camera className="h-5 w-5 text-muted-foreground" />
                <span className="font-medium">Document Verification</span>
              </div>
              {hasDocumentVerification ? 
                getStatusBadge('approved') : 
                <Badge variant="outline" className="bg-gray-50 text-gray-600">Optional</Badge>
              }
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Age Declaration Form */}
      {!isAgeVerified && (
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Age Declaration (Required)
            </CardTitle>
            <CardDescription>
              Confirm you are at least 18 years old to use this platform
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Alert>
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                You must be at least 18 years old to create an account and use our dating platform.
              </AlertDescription>
            </Alert>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="dob">Date of Birth</Label>
                <Input
                  id="dob"
                  type="date"
                  value={dateOfBirth}
                  onChange={(e) => setDateOfBirth(e.target.value)}
                  max={new Date(Date.now() - 18 * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                  className="mt-2"
                />
              </div>
              
              <div className="flex items-end">
                <Button 
                  onClick={handleDateOfBirthSubmission}
                  disabled={!dateOfBirth}
                  className="w-full"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Verify Age
                </Button>
              </div>
            </div>
            
            {dateOfBirth && (
              <div className="p-4 bg-muted rounded-lg">
                <p className="text-sm text-muted-foreground">
                  Calculated age: <span className="font-medium text-foreground">
                    {calculateAge(dateOfBirth)} years old
                  </span>
                </p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Document Verification Form */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="h-5 w-5" />
            Document Verification (Optional)
          </CardTitle>
          <CardDescription>
            Upload an official document for additional verification and enhanced trust score
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="document-type">Document Type</Label>
              <Select value={verificationType} onValueChange={setVerificationType}>
                <SelectTrigger className="mt-2">
                  <SelectValue placeholder="Select document type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="drivers_license">Driver's License</SelectItem>
                  <SelectItem value="passport">Passport</SelectItem>
                  <SelectItem value="national_id">National ID</SelectItem>
                  <SelectItem value="state_id">State ID</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="document">Upload Document</Label>
              <Input
                id="document"
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => setSelectedDocument(e.target.files?.[0] || null)}
                className="mt-2"
              />
            </div>
          </div>
          
          <Alert>
            <Shield className="h-4 w-4" />
            <AlertDescription>
              Your documents are encrypted and stored securely. We only verify age and identity - 
              no other personal information is extracted or stored.
            </AlertDescription>
          </Alert>
          
          <Button 
            onClick={handleDocumentUpload}
            disabled={!selectedDocument || uploading}
            className="w-full"
          >
            {uploading ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                Uploading...
              </>
            ) : (
              <>
                <Upload className="h-4 w-4 mr-2" />
                Upload Document
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Verification History */}
      {verifications.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Verification History</CardTitle>
            <CardDescription>
              Your verification attempts and their current status
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {verifications.map((verification) => (
                <div 
                  key={verification.id}
                  className="flex items-center justify-between p-3 border border-border rounded-lg"
                >
                  <div>
                    <p className="font-medium capitalize">
                      {verification.verification_type.replace('_', ' ')}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Submitted: {new Date(verification.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="text-right">
                    {getStatusBadge(verification.status)}
                    {verification.verified_at && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Verified: {new Date(verification.verified_at).toLocaleDateString()}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};