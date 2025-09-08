import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { HardenedInput } from '@/components/ui/hardened-input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { AlertCircle, CheckCircle } from 'lucide-react';
import { sanitizeAuthRoute } from '@/utils/sanitizeAuthRoute';

const formSchema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters'),
  confirmPassword: z.string()
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

type FormValues = z.infer<typeof formSchema>;

export default function ResetPassword() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchParams] = useSearchParams();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      password: '',
      confirmPassword: ''
    },
    mode: 'onSubmit'
  });

  useEffect(() => {
    document.title = "Reset Password | AmorifyAI";
    
    // Sanitize URL and prevent email prefill
    sanitizeAuthRoute();
    
    // Multi-stage cleanup of all email storage
    localStorage.removeItem('debug:last_email');
    localStorage.removeItem('debug_last_email');
    localStorage.removeItem('rememberEmail');
    localStorage.removeItem('last_email');
    localStorage.removeItem('lastUserEmail');
    sessionStorage.removeItem('email');
    sessionStorage.removeItem('lastEmail');
    sessionStorage.removeItem('user_email');
    
    // Force React Hook Form reset after cleanup
    setTimeout(() => {
      form.reset({ password: "", confirmPassword: "" });
      form.clearErrors();
    }, 0);
    
    // Check if there's an access token in the URL hash or search params
    const checkSession = async () => {
      const { data, error } = await supabase.auth.getSession();
      if (error) {
        console.error('[ResetPassword] Session error:', error);
        setError('Invalid or expired reset link. Please request a new password reset.');
      } else if (!data.session) {
        setError('No valid session found. Please request a new password reset.');
      }
    };

    checkSession();
    
    // Additional periodic cleanup for aggressive browsers
    const cleanup = setInterval(() => {
      form.reset({ password: "", confirmPassword: "" });
    }, 1000);
    
    // Cleanup function
    return () => {
      clearInterval(cleanup);
      form.reset({ password: "", confirmPassword: "" });
      // Final cleanup of any storage
      localStorage.removeItem('debug:last_email');
      sessionStorage.removeItem('email');
    };
  }, [form]);

  const onSubmit = async (values: FormValues) => {
    setLoading(true);
    setError(null);

    try {
      console.log('[ResetPassword] Updating password');
      
      const { error } = await supabase.auth.updateUser({
        password: values.password
      });

      if (error) {
        throw error;
      }

      console.log('[ResetPassword] Password updated successfully');
      setSuccess(true);
      
      toast({
        title: "Password updated!",
        description: "Your password has been successfully changed. You can now sign in with your new password.",
      });

      // Redirect to login after success
      setTimeout(() => {
        navigate('/login');
      }, 3000);
      
    } catch (err) {
      console.error('[ResetPassword] Update error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to update password';
      setError(errorMessage);
      
      toast({
        title: "Password update failed",
        description: errorMessage,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const requestNewReset = async () => {
    toast({
      title: "Reset link needed",
      description: "Please go to the login page and use the 'Forgot password?' link to request a new reset.",
      variant: "default"
    });
    navigate('/login');
  };

  if (success) {
    return (
      <main className="min-h-screen pt-24 pb-12 flex items-center justify-center">
        <div className="container mx-auto max-w-md">
          <Card className="border text-center">
            <CardHeader>
              <div className="flex justify-center mb-4">
                <CheckCircle className="h-12 w-12 text-green-500" />
              </div>
              <CardTitle>Password Updated!</CardTitle>
              <CardDescription>
                Your password has been successfully changed. You can now sign in with your new password.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-muted-foreground">
                Redirecting you to the login page...
              </p>
            </CardContent>
          </Card>
        </div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="min-h-screen pt-24 pb-12 flex items-center justify-center">
        <div className="container mx-auto max-w-md">
          <Card className="border text-center">
            <CardHeader>
              <div className="flex justify-center mb-4">
                <AlertCircle className="h-12 w-12 text-red-500" />
              </div>
              <CardTitle>Reset Link Invalid</CardTitle>
              <CardDescription>{error}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button 
                onClick={requestNewReset}
                variant="outline"
                className="w-full"
              >
                Request New Reset Link
              </Button>
              <Button 
                onClick={() => navigate('/login')}
                className="w-full"
              >
                Back to Login
              </Button>
            </CardContent>
          </Card>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen pt-24 pb-12">
      <section className="container mx-auto max-w-md">
        <h1 className="sr-only">Reset Password | AmorifyAI</h1>
        <Card className="border">
          <CardHeader>
            <CardTitle>Set New Password</CardTitle>
            <CardDescription>Enter your new password below</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form 
                onSubmit={form.handleSubmit(onSubmit)} 
                className="space-y-4"
                autoComplete="off"
                aria-autocomplete="none"
                autoCapitalize="none"
                data-lpignore="true"
                data-form-type="password-reset"
                noValidate
              >
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>New Password</FormLabel>
                      <FormControl>
                        <HardenedInput 
                          type="password" 
                          fieldType="password"
                          placeholder="••••••••"
                          name="reset-password" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirm Password</FormLabel>
                      <FormControl>
                        <HardenedInput 
                          type="password" 
                          fieldType="password"
                          placeholder="••••••••"
                          name="reset-confirm" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Updating..." : "Update Password"}
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}