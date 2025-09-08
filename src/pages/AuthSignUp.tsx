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
import HCaptcha from "react-hcaptcha";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { isValidEmail, validatePassword, isRateLimited, sanitizeText } from "@/lib/security";
import { sanitizeAuthRoute } from "@/utils/sanitizeAuthRoute";

const formSchema = z
  .object({
    email: z.string().email("Enter a valid email"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirm: z.string().min(8, "Confirm password is required"),
  })
  .refine((data) => data.password === data.confirm, {
    path: ["confirm"],
    message: "Passwords do not match",
  });

type FormValues = z.infer<typeof formSchema>;

export default function AuthSignUp() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [siteKey, setSiteKey] = useState<string | null>(null);
  const [captchaError, setCaptchaError] = useState<boolean>(false);

  const form = useForm<FormValues>({ 
    resolver: zodResolver(formSchema), 
    defaultValues: { email: "", password: "", confirm: "" },
    mode: 'onSubmit'
  });

  useEffect(() => {
    document.title = "Create account | AmorifyAI";
    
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
      form.reset({ email: "", password: "", confirm: "" });
      form.clearErrors();
    }, 0);
    
    // Additional periodic cleanup for aggressive browsers
    const cleanup = setInterval(() => {
      form.reset({ email: "", password: "", confirm: "" });
    }, 1000);
    
    // Cleanup function
    return () => {
      clearInterval(cleanup);
      form.reset({ email: "", password: "", confirm: "" });
      // Final cleanup of any storage
      localStorage.removeItem('debug:last_email');
      sessionStorage.removeItem('email');
    };
  }, [form]);

  useEffect(() => {
    let isMounted = true;
    console.log('Fetching hCaptcha config...');
    supabase.functions.invoke('auth-captcha-config')
      .then(({ data, error }) => {
        console.log('hCaptcha config response:', { data, error });
        if (isMounted && data?.siteKey) {
          console.log('Setting site key:', data.siteKey);
          setSiteKey(data.siteKey);
        } else {
          console.log('No site key received or error occurred');
          setCaptchaError(true);
        }
      })
      .catch((err) => {
        console.error('hCaptcha config fetch failed:', err);
        setCaptchaError(true);
      });
    return () => { isMounted = false; };
  }, []);

const onSubmit = async (values: FormValues) => {
    // Rate limiting check
    if (isRateLimited(`signup_${values.email}`, 3, 600000)) { // 3 attempts per 10 minutes
      toast({
        title: "Too many attempts",
        description: "Please wait before trying again",
        variant: "destructive"
      });
      return;
    }

    // Temporarily disable captcha requirement to test signup
    // if (siteKey && !captchaError && !captchaToken) {
    //   toast({
    //     title: "Please verify you are human",
    //     description: "Complete the captcha to continue.",
    //     variant: "destructive"
    //   });
    //   return;
    // }

    setLoading(true);
    
    // Sanitize inputs
    const sanitizedEmail = sanitizeText(values.email).toLowerCase();
    const sanitizedPassword = values.password; // Don't sanitize passwords, just validate
    
    const { data, error } = await supabase.auth.signUp({
      email: sanitizedEmail,
      password: sanitizedPassword,
      options: {
        emailRedirectTo: `${window.location.origin}/email-verification`,
        captchaToken: captchaToken ?? undefined
      }
    });
    setLoading(false);

    if (error) {
      toast({ title: "Signup failed", description: error.message, variant: "destructive" });
      return;
    }

    toast({ 
      title: "Check your email", 
      description: "We sent you a confirmation link. Click it to verify your account and access all features.",
      duration: 6000
    });
    
    // Redirect to the verification page with a parameter to show instructions
    navigate('/email-verification?from=signup');
  };

  return (
    <main className="min-h-screen pt-24 pb-12">
      <section className="container mx-auto max-w-md">
        <h1 className="sr-only">Create an AmorifyAI account</h1>
        <Card className="border">
          <CardHeader>
            <CardTitle>Create account</CardTitle>
            <CardDescription>Join and get personalized matches</CardDescription>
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
                data-form-type="signup"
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
                          name="signup-email" 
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
                          placeholder="Create a password"
                          name="signup-password" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="confirm"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirm password</FormLabel>
                      <FormControl>
                        <HardenedInput 
                          type="password" 
                          fieldType="password"
                          placeholder="Repeat your password"
                          name="signup-confirm" 
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {siteKey && (
                  <div className="pt-2">
                    <HCaptcha
                      sitekey={siteKey}
                      onVerify={(token) => { setCaptchaToken(token); setCaptchaError(false); }}
                      onExpire={() => setCaptchaToken(null)}
                      onError={() => { setCaptchaError(true); setCaptchaToken(null); }}
                    />
                    {captchaError && (
                      <p className="text-sm text-destructive mt-2">
                        Captcha temporarily unavailable due to site key config. You can still sign up.
                      </p>
                    )}
                  </div>
                )}
                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? "Creating account..." : "Create account"}
                </Button>
              </form>
            </Form>
            <p className="mt-4 text-sm text-muted-foreground">
              Already have an account? <Link to="/login" className="underline hover:text-foreground">Sign in</Link>
            </p>
          </CardContent>
        </Card>
      </section>
    </main>
  );
}
