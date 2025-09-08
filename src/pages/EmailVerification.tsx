import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, XCircle, Loader2, Mail } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function EmailVerification() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [status, setStatus] = useState<'loading' | 'success' | 'error' | 'no_token'>('loading');
  const [message, setMessage] = useState('');

  useEffect(() => {
    document.title = "Email Verification | AmorifyAI";
    
    // Sanitize URL from email params but keep verification tokens
    const url = new URL(window.location.href);
    if (url.searchParams.has('email')) {
      url.searchParams.delete('email');
      window.history.replaceState({}, '', url.toString());
    }
    
    // One-time cleanup of any debug email data
    localStorage.removeItem('debug:last_email');
    localStorage.removeItem('debug_last_email');
    localStorage.removeItem('rememberEmail');
    localStorage.removeItem('last_email');
    
    const verifyEmail = async () => {
      try {
        console.log('[EmailVerification] Starting verification process');
        
        // Extract tokens from URL hash (modern Supabase flow)
        const hashParams = new URLSearchParams(window.location.hash.substring(1));
        const accessToken = hashParams.get('access_token');
        const refreshToken = hashParams.get('refresh_token');
        const type = hashParams.get('type');
        
        // Also check URL params for legacy tokens
        const token = searchParams.get('token');
        const tokenHash = searchParams.get('token_hash');
        
        console.log('[EmailVerification] Verification type:', type, 'Has modern tokens:', !!accessToken, 'Has legacy tokens:', !!token);

        if (accessToken && refreshToken) {
          // Modern token-based verification
          const { data, error } = await supabase.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken
          });

          if (error) {
            throw error;
          }

          if (data.session) {
            console.log('[EmailVerification] Email verified successfully with tokens');
            setStatus('success');
            setMessage('Your email has been verified successfully! You are now signed in.');
            
            toast({
              title: "Email verified!",
              description: "Welcome to AmorifyAI. You're all set to explore.",
            });

            setTimeout(() => {
              navigate('/subscription');
            }, 3000);
            return;
          }
        }

        if (token && type === 'signup') {
          // Legacy OTP verification
          const { data, error } = await supabase.auth.verifyOtp({
            token_hash: tokenHash || '',
            type: 'signup'
          });

          if (error) {
            throw error;
          }

          if (data.session) {
            console.log('[EmailVerification] Email verified successfully with OTP');
            setStatus('success');
            setMessage('Your email has been verified successfully! You are now signed in.');
            
            toast({
              title: "Email verified!",
              description: "Welcome to AmorifyAI. You're all set to explore.",
            });

            setTimeout(() => {
              navigate('/subscription');
            }, 3000);
            return;
          }
        }

        // No tokens found
        console.log('[EmailVerification] No verification tokens found');
        setStatus('no_token');
        setMessage('No verification token found in the URL. Please check your email and click the correct link.');

      } catch (error) {
        console.error('[EmailVerification] Verification error:', error);
        const errorMessage = error instanceof Error ? error.message : 'Verification failed';
        setStatus('error');
        setMessage(`Verification failed: ${errorMessage}`);
        
        toast({
          title: "Verification failed",
          description: errorMessage,
          variant: "destructive"
        });
      }
    };

    verifyEmail();
  }, [searchParams, navigate, toast]);

  const getIcon = () => {
    switch (status) {
      case 'loading':
        return <Loader2 className="w-16 h-16 animate-spin text-primary" />;
      case 'success':
        return <CheckCircle className="w-16 h-16 text-green-500" />;
      case 'no_token':
        return <Mail className="w-16 h-16 text-blue-500" />;
      default:
        return <XCircle className="w-16 h-16 text-red-500" />;
    }
  };

  const getTitle = () => {
    switch (status) {
      case 'loading':
        return 'Verifying Your Email...';
      case 'success':
        return 'Email Verified!';
      case 'no_token':
        return 'Verification link needed';
      default:
        return 'Verification Failed';
    }
  };

  return (
    <main className="min-h-screen pt-24 pb-12 bg-gradient-to-br from-background via-background/95 to-primary/5">
      <section className="container mx-auto max-w-md">
        <h1 className="sr-only">Email Verification</h1>
        <Card className="border text-center">
          <CardHeader className="pb-4">
            <div className="flex justify-center mb-4">
              {getIcon()}
            </div>
            <CardTitle className="text-2xl">{getTitle()}</CardTitle>
            <CardDescription>
              {status === 'loading' && "Please wait while we verify your email address..."}
              {status === 'success' && "You'll be redirected to choose your subscription plan."}
              {status === 'no_token' && "Please check your email and click the verification link."}
              {status === 'error' && "There was an issue verifying your email address."}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-6">
              {message}
            </p>
            
            {(status === 'error' || status === 'no_token') && (
              <div className="space-y-4">
                <Button 
                  onClick={() => navigate('/signup')} 
                  className="w-full"
                >
                  Try Signing Up Again
                </Button>
                <Button 
                  onClick={() => navigate('/login')} 
                  variant="outline" 
                  className="w-full"
                >
                  Already Have an Account? Sign In
                </Button>
              </div>
            )}
            
            {status === 'success' && (
              <Button 
                onClick={() => navigate('/subscription')} 
                className="w-full"
              >
                Continue to Subscription
              </Button>
            )}
          </CardContent>
        </Card>
      </section>
    </main>
  );
}