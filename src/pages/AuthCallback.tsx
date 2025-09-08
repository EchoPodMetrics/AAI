import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { CheckCircle, AlertCircle, Loader2 } from 'lucide-react';

export default function AuthCallback() {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { toast } = useToast();

  useEffect(() => {
    document.title = "Authentication | AmorifyAI";
  }, []);

  useEffect(() => {
    const handleAuthCallback = async () => {
      try {
        console.log('[AuthCallback] Processing auth callback');
        
        // Check for error in URL parameters first
        const errorParam = searchParams.get('error');
        const errorDescription = searchParams.get('error_description');
        
        if (errorParam) {
          throw new Error(errorDescription || errorParam);
        }

        // Extract tokens from URL hash (for email confirmations)
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');
        const type = hashParams.get('type');

        console.log('[AuthCallback] Auth type:', type, 'Has tokens:', !!accessToken);

        if (accessToken && refreshToken) {
          // Set session with tokens from URL
          const { data, error: sessionError } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken
          });
          
          if (sessionError) {
            throw sessionError;
          }

          if (data.session) {
            console.log('[AuthCallback] Session established from tokens');
            setSuccess(true);
            
            toast({
              title: "Authentication successful!",
              description: "Welcome to AmorifyAI. Redirecting you now.",
            });
            
            // Redirect after a brief delay
            setTimeout(() => {
              navigate('/subscription');
            }, 2000);
            return;
          }
        }

        // Fallback: check for existing session
        const { data: userData, error: userError } = await supabase.auth.getUser();
        
        if (userError) {
          throw userError;
        }

        if (userData.user) {
          console.log('[AuthCallback] User found via getUser');
          setSuccess(true);
          
          toast({
            title: "Authentication successful!",
            description: "Welcome to AmorifyAI. Redirecting you now.",
          });
          
          setTimeout(() => {
            navigate('/subscription');
          }, 2000);
        } else {
          throw new Error('No valid session or user found');
        }
      } catch (err) {
        console.error('[AuthCallback] Error:', err);
        const errorMessage = err instanceof Error ? err.message : 'Authentication failed';
        setError(errorMessage);
        
        toast({
          title: "Authentication error",
          description: errorMessage,
          variant: "destructive"
        });
        
        // Redirect to login after error
        setTimeout(() => {
          navigate('/login');
        }, 3000);
      } finally {
        setLoading(false);
      }
    };

    handleAuthCallback();
  }, [searchParams, navigate, toast]);

  const getIcon = () => {
    if (loading) return <Loader2 className="h-12 w-12 animate-spin text-primary" />;
    if (success) return <CheckCircle className="h-12 w-12 text-green-500" />;
    return <AlertCircle className="h-12 w-12 text-red-500" />;
  };

  const getTitle = () => {
    if (loading) return "Processing authentication...";
    if (success) return "Authentication successful!";
    return "Authentication failed";
  };

  const getDescription = () => {
    if (loading) return "Please wait while we complete your authentication.";
    if (success) return "You're now signed in. Redirecting you to your profile.";
    return error || "Something went wrong during authentication.";
  };

  return (
    <main className="min-h-screen pt-24 pb-12 flex items-center justify-center">
      <div className="container mx-auto max-w-md">
        <Card className="border text-center">
          <CardHeader>
            <div className="flex justify-center mb-4">
              {getIcon()}
            </div>
            <CardTitle>{getTitle()}</CardTitle>
            <CardDescription>{getDescription()}</CardDescription>
          </CardHeader>
          {!loading && (
            <CardContent>
              <p className="text-sm text-muted-foreground">
                {success ? (
                  "You'll be redirected automatically in a few seconds."
                ) : (
                  "Redirecting you back to the login page..."
                )}
              </p>
            </CardContent>
          )}
        </Card>
      </div>
    </main>
  );
}