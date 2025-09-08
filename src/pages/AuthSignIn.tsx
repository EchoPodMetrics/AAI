import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate, Link } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { HardenedInput } from "@/components/ui/hardened-input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { isValidEmail, isRateLimited, sanitizeText } from "@/lib/security";
import { sanitizeAuthRoute } from "@/utils/sanitizeAuthRoute";

const formSchema = z.object({
  email: z.string().email("Enter a valid email").refine(isValidEmail, "Invalid email format"),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

type FormValues = z.infer<typeof formSchema>;

export default function AuthSignIn() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [forgotPasswordLoading, setForgotPasswordLoading] = useState(false);

  const form = useForm<FormValues>({ 
    resolver: zodResolver(formSchema), 
    defaultValues: { email: "", password: "" },
    mode: 'onSubmit'
  });

  useEffect(() => {
    document.title = "Login | AmorifyAI";
    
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
      form.reset({ email: "", password: "" });
      form.clearErrors();
    }, 0);
    
    // Additional periodic cleanup for aggressive browsers
    const cleanup = setInterval(() => {
      form.reset({ email: "", password: "" });
    }, 1000);
    
    // Cleanup function
    return () => {
      clearInterval(cleanup);
      form.reset({ email: "", password: "" });
      // Final cleanup of any storage
      localStorage.removeItem('debug:last_email');
      sessionStorage.removeItem('email');
    };
  }, [form]);

  const onSubmit = async (values: FormValues) => {
    // Rate limiting check
    if (isRateLimited(`signin_${values.email}`, 5, 900000)) { // 5 attempts per 15 minutes
      toast({
        title: "Too many attempts",
        description: "Please wait before trying again",
        variant: "destructive"
      });
      return;
    }

    setLoading(true);
    
    // Sanitize inputs
    const sanitizedEmail = sanitizeText(values.email).toLowerCase();
    
    const { data, error } = await supabase.auth.signInWithPassword({
      email: sanitizedEmail,
      password: values.password,
    });
    setLoading(false);

      if (error) {
        console.error('[AuthSignIn] Login error:', error);
        
        let errorMessage = "Please check your credentials and try again.";
        let errorTitle = "Login failed";
        
        // Handle specific Supabase auth errors
        if (error.message.includes('Email not confirmed')) {
          errorTitle = "Email verification required";
          errorMessage = "Please check your email and click the confirmation link before signing in.";
        } else if (error.message.includes('Invalid login credentials')) {
          errorMessage = "Invalid email or password. Please try again.";
        } else if (error.message.includes('Too many requests')) {
          errorMessage = "Too many login attempts. Please wait a moment before trying again.";
        } else if (error.message.includes('User not found')) {
          errorMessage = "No account found with this email address.";
        }
        
        toast({
          title: errorTitle,
          description: errorMessage,
          variant: "destructive"
        });
        return;
      }

    toast({ title: "Welcome back!", description: "You're now signed in." });
    navigate("/subscription");
  };

  const handleForgotPassword = async () => {
    const email = form.getValues("email");
    if (!email) {
      toast({
        title: "Email required",
        description: "Please enter your email address first.",
        variant: "destructive"
      });
      return;
    }

    setForgotPasswordLoading(true);
    
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`
      });

      if (error) throw error;

      toast({
        title: "Reset link sent!",
        description: "Check your email for a password reset link.",
      });
    } catch (error) {
      console.error("Forgot password error:", error);
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to send reset email",
        variant: "destructive"
      });
    } finally {
      setForgotPasswordLoading(false);
    }
  };

  return (
    <main className="min-h-screen pt-24 pb-12">
      <section className="container mx-auto max-w-md">
        <h1 className="sr-only">Login to AmorifyAI</h1>
        <Card className="border">
          <CardHeader>
            <CardTitle>Sign in</CardTitle>
            <CardDescription>Access your personalized matches</CardDescription>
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
                data-form-type="login"
                noValidate
              >
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <HardenedInput 
                          type="email" 
                          fieldType="email"
                          placeholder="you@example.com" 
                          name="login-email"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Password</FormLabel>
                      <FormControl>
                        <HardenedInput 
                          type="password" 
                          fieldType="password"
                          placeholder="••••••••" 
                          name="login-password"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Signing in..." : "Sign in"}
                </Button>
              </form>
            </Form>
            
            <div className="mt-4 text-center">
              <Button 
                type="button"
                variant="link" 
                className="text-sm p-0 h-auto"
                onClick={handleForgotPassword}
                disabled={forgotPasswordLoading}
              >
                {forgotPasswordLoading ? "Sending..." : "Forgot password?"}
              </Button>
            </div>
            
            <p className="mt-4 text-sm text-muted-foreground text-center">
              Don't have an account? <Link to="/signup" className="underline hover:text-foreground">Create one</Link>
            </p>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}