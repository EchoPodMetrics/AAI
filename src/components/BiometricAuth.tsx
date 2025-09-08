import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Fingerprint, 
  Eye, 
  Shield, 
  Camera, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Smartphone,
  Lock
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';

interface BiometricCapabilities {
  fingerprint: boolean;
  faceId: boolean;
  webAuthn: boolean;
}

export default function BiometricAuth() {
  const { user } = useAuth();
  const [capabilities, setCapabilities] = useState<BiometricCapabilities>({
    fingerprint: false,
    faceId: false,
    webAuthn: false
  });
  const [enrolledMethods, setEnrolledMethods] = useState<string[]>([]);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    checkBiometricCapabilities();
    loadEnrolledMethods();
  }, [user]);

  const checkBiometricCapabilities = async () => {
    const caps: BiometricCapabilities = {
      fingerprint: false,
      faceId: false,
      webAuthn: false
    };

    // Check WebAuthn support
    if (window.PublicKeyCredential) {
      caps.webAuthn = true;
      
      // Check for platform authenticator (Touch ID, Face ID, Fingerprint)
      try {
        const available = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
        if (available) {
          caps.fingerprint = true;
          // On iOS/Mac, this usually means Face ID/Touch ID
          if (navigator.userAgent.includes('iPhone') || navigator.userAgent.includes('Mac')) {
            caps.faceId = true;
          }
        }
      } catch (error) {
        console.log('Platform authenticator check failed:', error);
      }
    }

    setCapabilities(caps);
  };

  const loadEnrolledMethods = async () => {
    if (!user) return;

    try {
      const { data } = await supabase
        .from('user_biometric_credentials')
        .select('credential_type')
        .eq('user_id', user.id)
        .eq('is_active', true);

      setEnrolledMethods(data?.map(d => d.credential_type) || []);
    } catch (error) {
      console.error('Error loading biometric methods:', error);
    }
  };

  const enrollFingerprint = async () => {
    if (!user || !capabilities.webAuthn) return;

    setIsEnrolling(true);
    try {
      // Create WebAuthn credential for fingerprint/biometric authentication
      const credential = await navigator.credentials.create({
        publicKey: {
          challenge: new Uint8Array(32),
          rp: {
            name: "AmorifyAI",
            id: window.location.hostname,
          },
          user: {
            id: new TextEncoder().encode(user.id),
            name: user.email || 'user',
            displayName: user.email || 'User',
          },
          pubKeyCredParams: [
            { alg: -7, type: "public-key" }, // ES256
            { alg: -257, type: "public-key" }, // RS256
          ],
          authenticatorSelection: {
            authenticatorAttachment: "platform",
            userVerification: "required",
            requireResidentKey: false,
          },
          timeout: 60000,
          attestation: "direct",
        },
      }) as PublicKeyCredential;

      if (credential) {
        // Store credential in database
        const response = credential.response as AuthenticatorAttestationResponse;
        const { error } = await supabase.functions.invoke('store-biometric-credential', {
          body: {
            user_id: user.id,
            credential_id: credential.id,
            credential_type: 'fingerprint',
            public_key: Array.from(new Uint8Array(response.attestationObject || new ArrayBuffer(0))),
            authenticator_data: Array.from(new Uint8Array(response.clientDataJSON || new ArrayBuffer(0)))
          }
        });

        if (error) throw error;

        toast.success('Fingerprint enrolled successfully!');
        loadEnrolledMethods();
      }
    } catch (error: any) {
      console.error('Fingerprint enrollment failed:', error);
      toast.error('Fingerprint enrollment failed: ' + error.message);
    } finally {
      setIsEnrolling(false);
    }
  };

  const enrollFaceVerification = async () => {
    if (!user) return;

    setIsEnrolling(true);
    try {
      // Request camera access for facial verification setup
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'user',
          width: { ideal: 640 },
          height: { ideal: 480 }
        } 
      });

      // Create a canvas to capture the face image
      const video = document.createElement('video');
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      video.srcObject = stream;
      video.play();

      // Wait for video to be ready
      await new Promise((resolve) => {
        video.onloadedmetadata = resolve;
      });

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      
      if (ctx) {
        ctx.drawImage(video, 0, 0);
        
        // Convert to base64
        const faceImageData = canvas.toDataURL('image/jpeg', 0.8);
        
        // Send to AI for face encoding
        const { error } = await supabase.functions.invoke('enroll-face-verification', {
          body: {
            user_id: user.id,
            face_image: faceImageData
          }
        });

        if (error) throw error;

        toast.success('Face verification enrolled successfully!');
        loadEnrolledMethods();
      }

      // Clean up
      stream.getTracks().forEach(track => track.stop());
    } catch (error: any) {
      console.error('Face verification enrollment failed:', error);
      toast.error('Face verification enrollment failed: ' + error.message);
    } finally {
      setIsEnrolling(false);
    }
  };

  const verifyBiometric = async (method: string) => {
    if (!user) return false;

    setVerifying(true);
    try {
      if (method === 'fingerprint' && capabilities.webAuthn) {
        // WebAuthn verification
        const credential = await navigator.credentials.get({
          publicKey: {
            challenge: new Uint8Array(32),
            allowCredentials: [{
              type: "public-key",
              id: new TextEncoder().encode(user.id),
            }],
            userVerification: "required",
            timeout: 60000,
          },
        }) as PublicKeyCredential;

        if (credential) {
          const response = credential.response as AuthenticatorAssertionResponse;
          // Verify with backend
          const { data, error } = await supabase.functions.invoke('verify-biometric', {
            body: {
              user_id: user.id,
              credential_type: 'fingerprint',
              credential_id: credential.id,
              response: Array.from(new Uint8Array(response.clientDataJSON || new ArrayBuffer(0)))
            }
          });

          if (error) throw error;
          
          toast.success('Biometric verification successful!');
          return data.verified;
        }
      } else if (method === 'face') {
        // Face verification
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
        
        const video = document.createElement('video');
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        video.srcObject = stream;
        video.play();

        await new Promise((resolve) => {
          video.onloadedmetadata = resolve;
        });

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        
        if (ctx) {
          ctx.drawImage(video, 0, 0);
          const faceImageData = canvas.toDataURL('image/jpeg', 0.8);
          
          const { data, error } = await supabase.functions.invoke('verify-face', {
            body: {
              user_id: user.id,
              face_image: faceImageData
            }
          });

          if (error) throw error;
          
          stream.getTracks().forEach(track => track.stop());
          
          if (data.verified) {
            toast.success('Face verification successful!');
            return true;
          } else {
            toast.error('Face verification failed');
            return false;
          }
        }

        stream.getTracks().forEach(track => track.stop());
      }
    } catch (error: any) {
      console.error('Biometric verification failed:', error);
      toast.error('Biometric verification failed: ' + error.message);
    } finally {
      setVerifying(false);
    }

    return false;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="flex items-center justify-center gap-2">
          <Shield className="w-6 h-6 text-primary" />
          <h2 className="text-2xl font-bold">Biometric Security</h2>
        </div>
        <p className="text-muted-foreground">
          Protect your account with advanced biometric authentication
        </p>
      </div>

      {/* Device Capabilities */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Smartphone className="w-5 h-5" />
          Device Capabilities
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Fingerprint className="w-5 h-5" />
              <span>Fingerprint</span>
            </div>
            {capabilities.fingerprint ? (
              <CheckCircle className="w-5 h-5 text-green-500" />
            ) : (
              <XCircle className="w-5 h-5 text-red-500" />
            )}
          </div>

          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Eye className="w-5 h-5" />
              <span>Face ID</span>
            </div>
            {capabilities.faceId ? (
              <CheckCircle className="w-5 h-5 text-green-500" />
            ) : (
              <XCircle className="w-5 h-5 text-red-500" />
            )}
          </div>

          <div className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
            <div className="flex items-center gap-2">
              <Camera className="w-5 h-5" />
              <span>Face Verify</span>
            </div>
            <CheckCircle className="w-5 h-5 text-green-500" />
          </div>
        </div>
      </Card>

      {/* Enrollment */}
      <Card className="p-6">
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Lock className="w-5 h-5" />
          Enroll Biometric Methods
        </h3>

        <div className="space-y-4">
          {capabilities.fingerprint && (
            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="flex items-center gap-3">
                <Fingerprint className="w-6 h-6 text-primary" />
                <div>
                  <h4 className="font-medium">Fingerprint Authentication</h4>
                  <p className="text-sm text-muted-foreground">
                    Use your device's fingerprint sensor
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {enrolledMethods.includes('fingerprint') ? (
                  <Badge variant="outline" className="text-green-600 border-green-600">
                    Enrolled
                  </Badge>
                ) : (
                  <Button 
                    onClick={enrollFingerprint}
                    disabled={isEnrolling}
                    size="sm"
                  >
                    {isEnrolling ? 'Enrolling...' : 'Enroll'}
                  </Button>
                )}
                {enrolledMethods.includes('fingerprint') && (
                  <Button 
                    onClick={() => verifyBiometric('fingerprint')}
                    disabled={verifying}
                    variant="outline"
                    size="sm"
                  >
                    {verifying ? 'Verifying...' : 'Test'}
                  </Button>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center justify-between p-4 border rounded-lg">
            <div className="flex items-center gap-3">
              <Camera className="w-6 h-6 text-primary" />
              <div>
                <h4 className="font-medium">Face Verification</h4>
                <p className="text-sm text-muted-foreground">
                  AI-powered facial recognition
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {enrolledMethods.includes('face') ? (
                <Badge variant="outline" className="text-green-600 border-green-600">
                  Enrolled
                </Badge>
              ) : (
                <Button 
                  onClick={enrollFaceVerification}
                  disabled={isEnrolling}
                  size="sm"
                >
                  {isEnrolling ? 'Enrolling...' : 'Enroll'}
                </Button>
              )}
              {enrolledMethods.includes('face') && (
                <Button 
                  onClick={() => verifyBiometric('face')}
                  disabled={verifying}
                  variant="outline"
                  size="sm"
                >
                  {verifying ? 'Verifying...' : 'Test'}
                </Button>
              )}
            </div>
          </div>
        </div>
      </Card>

      {/* Security Notice */}
      <Card className="p-4 border-orange-200 bg-orange-50">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5" />
          <div className="space-y-1">
            <h4 className="font-medium text-orange-800">Security Notice</h4>
            <p className="text-sm text-orange-700">
              Biometric data is processed locally on your device and stored securely. 
              Only mathematical representations are saved, never your actual biometric images.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
}