import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Shield, 
  Settings, 
  CreditCard, 
  Users, 
  Rocket, 
  TestTube, 
  TrendingUp, 
  Cog,
  CheckCircle2,
  AlertTriangle,
  Clock
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface LaunchItem {
  id: string;
  title: string;
  description: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  category: string;
  estimatedHours: number;
  dependencies?: string[];
  actionRequired: string;
  verificationSteps: string[];
  completed: boolean;
}

const launchItems: LaunchItem[] = [
  // 🔐 Security & Authentication (Critical)
  {
    id: "security-audit",
    title: "Security Audit Complete",
    description: "Run Supabase linter and fix all RLS policy issues",
    priority: "critical",
    category: "security",
    estimatedHours: 2,
    actionRequired: "Run security scan and fix all issues",
    verificationSteps: ["Zero critical/high security warnings", "All RLS policies properly configured"],
    completed: false
  },
  {
    id: "production-api-keys",
    title: "Production API Keys",
    description: "Set up production keys for OpenAI, ElevenLabs, PayPal, Stripe, etc.",
    priority: "critical",
    category: "security",
    estimatedHours: 1,
    actionRequired: "Replace all development/test API keys with production keys",
    verificationSteps: ["All API keys updated", "Test functionality with production keys"],
    completed: false
  },
  {
    id: "rate-limiting",
    title: "Rate Limiting Implementation",
    description: "Implement proper rate limiting on all edge functions",
    priority: "high",
    category: "security",
    estimatedHours: 3,
    actionRequired: "Add rate limiting to prevent abuse",
    verificationSteps: ["Rate limits configured", "Test rate limiting works"],
    completed: false
  },
  {
    id: "content-moderation",
    title: "Content Moderation System",
    description: "Add automated content filtering for profiles, messages, and images",
    priority: "high",
    category: "security",
    estimatedHours: 8,
    actionRequired: "Implement AI-powered content moderation",
    verificationSteps: ["Content filters active", "Test inappropriate content blocking"],
    completed: false
  },
  {
    id: "fraud-detection",
    title: "Fraud Detection",
    description: "Implement basic fraud detection for fake profiles",
    priority: "medium",
    category: "security",
    estimatedHours: 6,
    actionRequired: "Add fraud detection algorithms",
    verificationSteps: ["Fraud detection active", "Test with suspicious patterns"],
    completed: false
  },

  // 🔧 Technical Infrastructure
  {
    id: "real-data-sources",
    title: "Replace Mock Data",
    description: "Connect real data sources for trending content scanner",
    priority: "high",
    category: "infrastructure",
    estimatedHours: 4,
    actionRequired: "Replace all mock data with real APIs",
    verificationSteps: ["No mock data in production", "All data sources live"],
    completed: false
  },
  {
    id: "production-email",
    title: "Production Email Service",
    description: "Set up production email templates and sending limits",
    priority: "critical",
    category: "infrastructure",
    estimatedHours: 2,
    actionRequired: "Configure Resend/SendGrid for production",
    verificationSteps: ["Email service configured", "Test email delivery"],
    completed: false
  },
  {
    id: "image-storage-cdn",
    title: "Image Storage & CDN",
    description: "Configure Supabase storage buckets with proper CDN",
    priority: "high",
    category: "infrastructure",
    estimatedHours: 2,
    actionRequired: "Optimize image storage and delivery",
    verificationSteps: ["CDN configured", "Image optimization active"],
    completed: false
  },
  {
    id: "error-monitoring",
    title: "Error Monitoring",
    description: "Add Sentry or similar error tracking",
    priority: "high",
    category: "infrastructure",
    estimatedHours: 2,
    actionRequired: "Set up error tracking and alerting",
    verificationSteps: ["Error monitoring active", "Test error reporting"],
    completed: false
  },
  {
    id: "performance-optimization",
    title: "Performance Optimization",
    description: "Implement lazy loading, image optimization",
    priority: "high",
    category: "infrastructure",
    estimatedHours: 6,
    actionRequired: "Optimize app performance for production load",
    verificationSteps: ["Page load times < 3s", "Lighthouse score > 90"],
    completed: false
  },
  {
    id: "mobile-responsiveness",
    title: "Mobile Responsiveness",
    description: "Test and optimize for all device sizes",
    priority: "critical",
    category: "infrastructure",
    estimatedHours: 4,
    actionRequired: "Ensure perfect mobile experience",
    verificationSteps: ["Works on all devices", "Touch interactions optimized"],
    completed: false
  },

  // 💳 Payment & Business Logic
  {
    id: "stripe-production",
    title: "Stripe Production Setup",
    description: "Set up production Stripe account and webhooks",
    priority: "critical",
    category: "payments",
    estimatedHours: 3,
    actionRequired: "Configure live Stripe environment",
    verificationSteps: ["Live Stripe account", "Webhooks configured", "Test payments work"],
    completed: false
  },
  {
    id: "affiliate-program",
    title: "Affiliate Program",
    description: "Implement real affiliate tracking and payouts",
    priority: "medium",
    category: "payments",
    estimatedHours: 8,
    actionRequired: "Build affiliate tracking system",
    verificationSteps: ["Affiliate tracking works", "Payout system functional"],
    completed: false
  },
  {
    id: "subscription-management",
    title: "Subscription Management",
    description: "Test all subscription flows and cancellations",
    priority: "critical",
    category: "payments",
    estimatedHours: 4,
    actionRequired: "Verify all payment flows work perfectly",
    verificationSteps: ["All subscription tiers work", "Cancellation flow tested"],
    completed: false
  },
  {
    id: "paypal-production",
    title: "PayPal Production",
    description: "Switch from sandbox to live PayPal environment",
    priority: "high",
    category: "payments",
    estimatedHours: 1,
    actionRequired: "Activate live PayPal integration",
    verificationSteps: ["Live PayPal configured", "Test PayPal payments"],
    completed: false
  },

  // 📱 User Experience
  {
    id: "onboarding-flow",
    title: "Complete Onboarding Flow",
    description: "Complete user onboarding with profile creation",
    priority: "critical",
    category: "ux",
    estimatedHours: 6,
    actionRequired: "Perfect new user experience",
    verificationSteps: ["Onboarding guides users", "Profile creation smooth"],
    completed: false
  },
  {
    id: "admin-dashboard",
    title: "Admin Dashboard",
    description: "Build admin tools for user management and moderation",
    priority: "high",
    category: "ux",
    estimatedHours: 12,
    actionRequired: "Create comprehensive admin panel",
    verificationSteps: ["Admin can manage users", "Moderation tools work"],
    completed: false
  },
  {
    id: "customer-support",
    title: "Customer Support System",
    description: "Add help center, FAQ, and support ticket system",
    priority: "high",
    category: "ux",
    estimatedHours: 8,
    actionRequired: "Build customer support infrastructure",
    verificationSteps: ["Help center live", "Support tickets work"],
    completed: false
  },
  {
    id: "push-notifications",
    title: "Push Notifications",
    description: "Set up browser/email notifications for matches and messages",
    priority: "high",
    category: "ux",
    estimatedHours: 4,
    actionRequired: "Implement notification system",
    verificationSteps: ["Notifications work", "Users can control preferences"],
    completed: false
  },
  {
    id: "user-analytics",
    title: "User Analytics",
    description: "Implement user behavior tracking and conversion funnels",
    priority: "medium",
    category: "ux",
    estimatedHours: 4,
    actionRequired: "Set up comprehensive analytics",
    verificationSteps: ["Analytics tracking users", "Conversion funnels setup"],
    completed: false
  },

  // 🚀 Launch Preparation
  {
    id: "custom-domain",
    title: "Custom Domain Setup",
    description: "Connect custom domain (requires paid Lovable plan)",
    priority: "critical",
    category: "launch",
    estimatedHours: 1,
    actionRequired: "Configure production domain",
    verificationSteps: ["Custom domain live", "SSL certificate valid"],
    completed: false
  },
  {
    id: "ssl-certificates",
    title: "SSL Certificates",
    description: "Ensure HTTPS is properly configured",
    priority: "critical",
    category: "launch",
    estimatedHours: 1,
    actionRequired: "Verify SSL configuration",
    verificationSteps: ["HTTPS working", "SSL grade A rating"],
    completed: false
  },
  {
    id: "legal-compliance",
    title: "Legal Compliance",
    description: "Review privacy policy, terms of service, GDPR compliance",
    priority: "critical",
    category: "launch",
    estimatedHours: 6,
    actionRequired: "Ensure legal compliance",
    verificationSteps: ["Legal documents reviewed", "GDPR compliant"],
    completed: false
  },
  {
    id: "content-creation",
    title: "Content Creation",
    description: "Add real dating tips, success stories, testimonials",
    priority: "medium",
    category: "launch",
    estimatedHours: 8,
    actionRequired: "Create engaging content",
    verificationSteps: ["Content published", "Success stories added"],
    completed: false
  },
  {
    id: "seo-optimization",
    title: "SEO Optimization",
    description: "Add meta tags, sitemaps, structured data",
    priority: "high",
    category: "launch",
    estimatedHours: 4,
    actionRequired: "Optimize for search engines",
    verificationSteps: ["SEO tags added", "Sitemap submitted"],
    completed: false
  },

  // 🧪 Testing & Quality Assurance
  {
    id: "load-testing",
    title: "Load Testing",
    description: "Test with simulated user load",
    priority: "high",
    category: "testing",
    estimatedHours: 4,
    actionRequired: "Stress test the platform",
    verificationSteps: ["Load test passed", "Performance under load verified"],
    completed: false
  },
  {
    id: "cross-browser-testing",
    title: "Cross-Browser Testing",
    description: "Ensure compatibility across browsers",
    priority: "high",
    category: "testing",
    estimatedHours: 3,
    actionRequired: "Test on all major browsers",
    verificationSteps: ["Chrome/Firefox/Safari/Edge tested", "All features work"],
    completed: false
  },
  {
    id: "security-testing",
    title: "Security Testing",
    description: "Penetration testing for vulnerabilities",
    priority: "critical",
    category: "testing",
    estimatedHours: 8,
    actionRequired: "Professional security audit",
    verificationSteps: ["Penetration test passed", "Vulnerabilities fixed"],
    completed: false
  },
  {
    id: "user-acceptance-testing",
    title: "User Acceptance Testing",
    description: "Beta test with real users",
    priority: "high",
    category: "testing",
    estimatedHours: 16,
    actionRequired: "Run beta test program",
    verificationSteps: ["Beta users recruited", "Feedback incorporated"],
    completed: false
  },
  {
    id: "backup-systems",
    title: "Backup Systems",
    description: "Set up database backups and recovery procedures",
    priority: "critical",
    category: "testing",
    estimatedHours: 2,
    actionRequired: "Implement backup strategy",
    verificationSteps: ["Automated backups", "Recovery tested"],
    completed: false
  },

  // 📊 Marketing & Growth
  {
    id: "analytics-setup",
    title: "Analytics Setup",
    description: "Google Analytics, user conversion tracking",
    priority: "high",
    category: "marketing",
    estimatedHours: 2,
    actionRequired: "Set up marketing analytics",
    verificationSteps: ["Google Analytics live", "Conversion tracking works"],
    completed: false
  },
  {
    id: "social-media-integration",
    title: "Social Media Integration",
    description: "Real social login and sharing features",
    priority: "medium",
    category: "marketing",
    estimatedHours: 4,
    actionRequired: "Implement social features",
    verificationSteps: ["Social login works", "Sharing features active"],
    completed: false
  },
  {
    id: "referral-program",
    title: "Referral Program",
    description: "Build user referral system with rewards",
    priority: "medium",
    category: "marketing",
    estimatedHours: 8,
    actionRequired: "Create referral system",
    verificationSteps: ["Referrals tracked", "Rewards distributed"],
    completed: false
  },
  {
    id: "content-marketing",
    title: "Content Marketing",
    description: "Blog, dating guides, success stories",
    priority: "low",
    category: "marketing",
    estimatedHours: 16,
    actionRequired: "Develop content strategy",
    verificationSteps: ["Blog launched", "Content calendar created"],
    completed: false
  },
  {
    id: "launch-strategy",
    title: "Launch Strategy",
    description: "Soft launch plan with limited users first",
    priority: "high",
    category: "marketing",
    estimatedHours: 4,
    actionRequired: "Plan launch sequence",
    verificationSteps: ["Launch plan ready", "Marketing materials prepared"],
    completed: false
  },

  // 🔄 Ongoing Operations
  {
    id: "customer-support-live",
    title: "Live Customer Support",
    description: "Live chat, email support, knowledge base",
    priority: "high",
    category: "operations",
    estimatedHours: 6,
    actionRequired: "Activate customer support",
    verificationSteps: ["Support team ready", "Response times under 24h"],
    completed: false
  },
  {
    id: "community-guidelines",
    title: "Community Guidelines",
    description: "Clear rules and reporting mechanisms",
    priority: "critical",
    category: "operations",
    estimatedHours: 4,
    actionRequired: "Establish community standards",
    verificationSteps: ["Guidelines published", "Reporting system works"],
    completed: false
  },
  {
    id: "update-pipeline",
    title: "Update Pipeline",
    description: "Plan for feature releases and improvements",
    priority: "medium",
    category: "operations",
    estimatedHours: 4,
    actionRequired: "Set up development pipeline",
    verificationSteps: ["CI/CD pipeline", "Release process documented"],
    completed: false
  },
  {
    id: "age-verification",
    title: "Age Verification",
    description: "Legal compliance for age verification and data protection",
    priority: "critical",
    category: "operations",
    estimatedHours: 6,
    actionRequired: "Implement age verification system",
    verificationSteps: ["Age verification works", "Compliance verified"],
    completed: false
  }
];

const categoryIcons = {
  security: Shield,
  infrastructure: Settings,
  payments: CreditCard,
  ux: Users,
  launch: Rocket,
  testing: TestTube,
  marketing: TrendingUp,
  operations: Cog
};

const priorityColors = {
  critical: "destructive",
  high: "destructive",
  medium: "secondary", 
  low: "outline"
} as const;

export function GlobalLaunchTracker() {
  const [items, setItems] = useState<LaunchItem[]>(launchItems);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const { toast } = useToast();

  const categories = ["all", ...Array.from(new Set(items.map(item => item.category)))];
  
  const filteredItems = selectedCategory === "all" 
    ? items 
    : items.filter(item => item.category === selectedCategory);

  const completedCount = items.filter(item => item.completed).length;
  const totalCount = items.length;
  const completionPercentage = Math.round((completedCount / totalCount) * 100);

  const criticalIncomplete = items.filter(item => item.priority === 'critical' && !item.completed);
  const highIncomplete = items.filter(item => item.priority === 'high' && !item.completed);

  const totalEstimatedHours = items.reduce((sum, item) => sum + item.estimatedHours, 0);
  const remainingHours = items.filter(item => !item.completed).reduce((sum, item) => sum + item.estimatedHours, 0);

  const toggleItemCompletion = (itemId: string) => {
    setItems(prev => prev.map(item => 
      item.id === itemId ? { ...item, completed: !item.completed } : item
    ));
    
    const item = items.find(i => i.id === itemId);
    if (item) {
      toast({
        title: item.completed ? "Item Unchecked" : "Item Completed! 🎉",
        description: item.completed 
          ? `Marked "${item.title}" as incomplete`
          : `"${item.title}" completed successfully`,
      });
    }
  };

  const getCategoryStats = (category: string) => {
    const categoryItems = items.filter(item => item.category === category);
    const completed = categoryItems.filter(item => item.completed).length;
    return { completed, total: categoryItems.length };
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold">🚀 Global Launch Tracker</h1>
        <p className="text-muted-foreground">
          Complete all items below for full global launch readiness
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-primary">{completionPercentage}%</div>
              <div className="text-sm text-muted-foreground">Complete</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-destructive">{criticalIncomplete.length}</div>
              <div className="text-sm text-muted-foreground">Critical Items</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-orange-500">{highIncomplete.length}</div>
              <div className="text-sm text-muted-foreground">High Priority</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <div className="text-2xl font-bold text-blue-500">{remainingHours}h</div>
              <div className="text-sm text-muted-foreground">Remaining Work</div>
            </CardContent>
          </Card>
        </div>

        <Progress value={completionPercentage} className="w-full h-4" />
      </div>

      {criticalIncomplete.length > 0 && (
        <Alert className="border-destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>{criticalIncomplete.length} Critical items</strong> must be completed before launch.
            These are blocking items that prevent going live.
          </AlertDescription>
        </Alert>
      )}

      <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
        <TabsList className="grid w-full grid-cols-9">
          <TabsTrigger value="all">All</TabsTrigger>
          {categories.slice(1).map(category => {
            const Icon = categoryIcons[category as keyof typeof categoryIcons];
            const stats = getCategoryStats(category);
            return (
              <TabsTrigger key={category} value={category} className="flex items-center gap-1">
                <Icon className="h-4 w-4" />
                <span className="hidden sm:inline">{category}</span>
                <Badge variant="outline" className="ml-1">
                  {stats.completed}/{stats.total}
                </Badge>
              </TabsTrigger>
            );
          })}
        </TabsList>

        <TabsContent value={selectedCategory} className="space-y-4">
          <div className="grid gap-4">
            {filteredItems.map(item => {
              const Icon = categoryIcons[item.category as keyof typeof categoryIcons];
              return (
                <Card key={item.id} className={`${item.completed ? 'opacity-75' : ''}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-3">
                        <Checkbox
                          checked={item.completed}
                          onCheckedChange={() => toggleItemCompletion(item.id)}
                          className="mt-1"
                        />
                        <div>
                          <div className="flex items-center gap-2">
                            <Icon className="h-4 w-4" />
                            <CardTitle className={`text-lg ${item.completed ? 'line-through' : ''}`}>
                              {item.title}
                            </CardTitle>
                            <Badge variant={priorityColors[item.priority]}>
                              {item.priority}
                            </Badge>
                            {item.completed && <CheckCircle2 className="h-4 w-4 text-green-500" />}
                          </div>
                          <CardDescription>{item.description}</CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Clock className="h-4 w-4" />
                        {item.estimatedHours}h
                      </div>
                    </div>
                  </CardHeader>
                  
                  {!item.completed && (
                    <CardContent className="pt-0">
                      <div className="space-y-3">
                        <div>
                          <div className="font-medium text-sm mb-1">Action Required:</div>
                          <div className="text-sm text-muted-foreground">{item.actionRequired}</div>
                        </div>
                        
                        <div>
                          <div className="font-medium text-sm mb-1">Verification Steps:</div>
                          <ul className="text-sm text-muted-foreground space-y-1">
                            {item.verificationSteps.map((step, index) => (
                              <li key={index} className="flex items-start gap-2">
                                <span className="text-primary">•</span>
                                {step}
                              </li>
                            ))}
                          </ul>
                        </div>
                        
                        {item.dependencies && (
                          <div>
                            <div className="font-medium text-sm mb-1">Dependencies:</div>
                            <div className="text-sm text-muted-foreground">
                              Requires: {item.dependencies.join(", ")}
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  )}
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>

      {completionPercentage === 100 && (
        <Alert className="border-green-500 bg-green-50">
          <CheckCircle2 className="h-4 w-4 text-green-500" />
          <AlertDescription className="text-green-800">
            <strong>🎉 Congratulations!</strong> All launch items completed. You're ready for global launch!
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}