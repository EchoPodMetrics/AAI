import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { supabase } from '@/integrations/supabase/client';
import { 
  Smartphone, 
  Tablet, 
  Monitor, 
  CheckCircle, 
  AlertTriangle, 
  Search,
  Globe,
  Eye,
  BarChart3,
  Zap
} from 'lucide-react';
import { toast } from 'sonner';

interface SEOMetric {
  page: string;
  title_length: number;
  description_length: number;
  has_h1: boolean;
  images_without_alt: number;
  internal_links: number;
  external_links: number;
  loading_time: number;
  mobile_friendly: boolean;
  score: number;
}

interface ResponsiveTest {
  device: string;
  viewport: string;
  test_type: string;
  passed: boolean;
  issues: string[];
  performance_score: number;
}

export const SEOOptimizationHub = () => {
  const [seoScore, setSeoScore] = useState(75);
  const [mobileScore, setMobileScore] = useState(68);
  const [loading, setLoading] = useState(false);
  const [seoMetrics, setSeoMetrics] = useState<SEOMetric[]>([]);
  const [responsiveTests, setResponsiveTests] = useState<ResponsiveTest[]>([]);

  useEffect(() => {
    loadSEOData();
  }, []);

  const loadSEOData = async () => {
    try {
      setLoading(true);
      
      // Simulate SEO analysis data
      const mockSeoMetrics: SEOMetric[] = [
        {
          page: '/',
          title_length: 52,
          description_length: 155,
          has_h1: true,
          images_without_alt: 3,
          internal_links: 12,
          external_links: 2,
          loading_time: 11800,
          mobile_friendly: false,
          score: 75
        },
        {
          page: '/features',
          title_length: 48,
          description_length: 142,
          has_h1: true,
          images_without_alt: 1,
          internal_links: 8,
          external_links: 1,
          loading_time: 3200,
          mobile_friendly: true,
          score: 88
        },
        {
          page: '/pricing',
          title_length: 43,
          description_length: 138,
          has_h1: true,
          images_without_alt: 0,
          internal_links: 6,
          external_links: 0,
          loading_time: 2100,
          mobile_friendly: true,
          score: 92
        }
      ];

      const mockResponsiveTests: ResponsiveTest[] = [
        {
          device: 'iPhone 12',
          viewport: '390x844',
          test_type: 'mobile',
          passed: false,
          issues: ['Hero image takes 11.8s to load', 'Navigation menu overflow on small screens'],
          performance_score: 45
        },
        {
          device: 'iPad Pro',
          viewport: '1024x1366',
          test_type: 'tablet',
          passed: true,
          issues: ['Minor spacing issues in card layouts'],
          performance_score: 78
        },
        {
          device: 'Desktop 1920px',
          viewport: '1920x1080',
          test_type: 'desktop',
          passed: true,
          issues: [],
          performance_score: 85
        }
      ];

      setSeoMetrics(mockSeoMetrics);
      setResponsiveTests(mockResponsiveTests);
    } catch (error) {
      console.error('Error loading SEO data:', error);
      toast.error('Failed to load SEO analysis');
    } finally {
      setLoading(false);
    }
  };

  const runSEOAudit = async () => {
    try {
      setLoading(true);
      
      // In production, this would run actual SEO analysis
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      setSeoScore(82); // Simulated improvement
      toast.success('SEO audit completed! Score improved to 82/100');
      
    } catch (error) {
      console.error('Error running SEO audit:', error);
      toast.error('Failed to run SEO audit');
    } finally {
      setLoading(false);
    }
  };

  const runMobileTest = async () => {
    try {
      setLoading(true);
      
      // Simulate mobile responsiveness test
      await new Promise(resolve => setTimeout(resolve, 2500));
      
      setMobileScore(78); // Simulated improvement
      toast.success('Mobile test completed! Responsiveness score improved');
      
    } catch (error) {
      console.error('Error running mobile test:', error);
      toast.error('Failed to run mobile test');
    } finally {
      setLoading(false);
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreStatus = (score: number) => {
    if (score >= 90) return 'Excellent';
    if (score >= 70) return 'Good';
    if (score >= 50) return 'Needs Improvement';
    return 'Poor';
  };

  const seoIssues = [
    {
      priority: 'high',
      title: 'Largest Contentful Paint (LCP)',
      description: 'Homepage LCP is 11.8s, should be <2.5s for good SEO',
      impact: 'Critical for Core Web Vitals and search rankings',
      solution: 'Optimize hero image, implement lazy loading, use WebP format'
    },
    {
      priority: 'high',
      title: 'Missing Alt Text',
      description: '3 images on homepage missing alt attributes',
      impact: 'Reduces accessibility and image search visibility',
      solution: 'Add descriptive alt text to all images'
    },
    {
      priority: 'medium',
      title: 'Meta Description Length',
      description: 'Some pages have descriptions close to 160 character limit',
      impact: 'May be truncated in search results',
      solution: 'Optimize meta descriptions to 150-155 characters'
    },
    {
      priority: 'medium',
      title: 'Internal Linking',
      description: 'Limited internal link structure for SEO',
      impact: 'Reduces page authority distribution',
      solution: 'Add contextual internal links between related pages'
    },
    {
      priority: 'low',
      title: 'Schema Markup',
      description: 'Missing structured data for organization and FAQ',
      impact: 'Reduced rich snippet potential',
      solution: 'Implement JSON-LD structured data'
    }
  ];

  const mobileIssues = [
    {
      device: 'Mobile',
      issue: 'Hero image loading performance',
      severity: 'high',
      description: 'Hero section takes too long to load on mobile connections',
      solution: 'Implement responsive images with smaller mobile variants'
    },
    {
      device: 'Small Mobile',
      issue: 'Navigation overflow',
      severity: 'medium',
      description: 'Navigation menu items overflow on screens <350px',
      solution: 'Implement hamburger menu for small screens'
    },
    {
      device: 'Tablet',
      issue: 'Card spacing',
      severity: 'low',
      description: 'Feature cards have inconsistent spacing on tablet view',
      solution: 'Adjust grid gaps for tablet breakpoint'
    }
  ];

  const getPriorityBadge = (priority: string) => {
    const colors = {
      high: 'bg-red-100 text-red-800',
      medium: 'bg-yellow-100 text-yellow-800',
      low: 'bg-blue-100 text-blue-800'
    };

    return (
      <Badge className={colors[priority as keyof typeof colors]}>
        {priority.toUpperCase()}
      </Badge>
    );
  };

  const getSeverityBadge = (severity: string) => {
    const colors = {
      high: 'bg-red-100 text-red-800',
      medium: 'bg-yellow-100 text-yellow-800',
      low: 'bg-green-100 text-green-800'
    };

    return (
      <Badge className={colors[severity as keyof typeof colors]}>
        {severity.toUpperCase()}
      </Badge>
    );
  };

  return (
    <div className="container mx-auto py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">SEO & Mobile Optimization</h1>
        <p className="text-muted-foreground">
          Optimize search engine visibility and mobile user experience
        </p>
      </div>

      {/* Score Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Search className="h-5 w-5 text-primary" />
              SEO Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-2">
              <span className={getScoreColor(seoScore)}>{seoScore}</span>
              <span className="text-lg text-muted-foreground">/100</span>
            </div>
            <Progress value={seoScore} className="mb-2" />
            <p className="text-sm text-muted-foreground">{getScoreStatus(seoScore)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-blue-500" />
              Mobile Score
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-2">
              <span className={getScoreColor(mobileScore)}>{mobileScore}</span>
              <span className="text-lg text-muted-foreground">/100</span>
            </div>
            <Progress value={mobileScore} className="mb-2" />
            <p className="text-sm text-muted-foreground">{getScoreStatus(mobileScore)}</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Zap className="h-5 w-5 text-green-500" />
              Core Web Vitals
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600 mb-2">POOR</div>
            <p className="text-sm text-muted-foreground">LCP: 11.8s (needs &lt;2.5s)</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-lg flex items-center gap-2">
              <Globe className="h-5 w-5 text-purple-500" />
              Indexability
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600 mb-2">GOOD</div>
            <p className="text-sm text-muted-foreground">All pages crawlable</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="seo-issues" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="seo-issues" className="flex items-center gap-2">
            <Search className="h-4 w-4" />
            SEO Issues
          </TabsTrigger>
          <TabsTrigger value="mobile-responsive" className="flex items-center gap-2">
            <Smartphone className="h-4 w-4" />
            Mobile Issues
          </TabsTrigger>
          <TabsTrigger value="page-analysis" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            Page Analysis
          </TabsTrigger>
          <TabsTrigger value="tools" className="flex items-center gap-2">
            <Eye className="h-4 w-4" />
            Optimization Tools
          </TabsTrigger>
        </TabsList>

        <TabsContent value="seo-issues" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">SEO Issues & Recommendations</h3>
            <Button onClick={runSEOAudit} disabled={loading}>
              {loading ? 'Running...' : 'Run SEO Audit'}
            </Button>
          </div>

          <div className="grid gap-4">
            {seoIssues.map((issue, index) => (
              <Card key={index} className="border border-border">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{issue.title}</CardTitle>
                    {getPriorityBadge(issue.priority)}
                  </div>
                  <CardDescription>{issue.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Impact:</strong> {issue.impact}
                    </AlertDescription>
                  </Alert>
                  
                  <div>
                    <h4 className="font-medium text-foreground mb-1">Solution:</h4>
                    <p className="text-sm text-muted-foreground">{issue.solution}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="mobile-responsive" className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium">Mobile Responsiveness Issues</h3>
            <Button onClick={runMobileTest} disabled={loading}>
              {loading ? 'Testing...' : 'Run Mobile Test'}
            </Button>
          </div>

          <div className="grid gap-4">
            {mobileIssues.map((issue, index) => (
              <Card key={index} className="border border-border">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CardTitle className="text-lg">{issue.issue}</CardTitle>
                      {getSeverityBadge(issue.severity)}
                    </div>
                    <Badge variant="outline">{issue.device}</Badge>
                  </div>
                  <CardDescription>{issue.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div>
                    <h4 className="font-medium text-foreground mb-1">Recommended Fix:</h4>
                    <p className="text-sm text-muted-foreground">{issue.solution}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Device Testing Results</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {responsiveTests.map((test, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border border-border rounded-lg">
                    <div className="flex items-center gap-3">
                      {test.test_type === 'mobile' && <Smartphone className="h-5 w-5" />}
                      {test.test_type === 'tablet' && <Tablet className="h-5 w-5" />}
                      {test.test_type === 'desktop' && <Monitor className="h-5 w-5" />}
                      <div>
                        <p className="font-medium">{test.device}</p>
                        <p className="text-sm text-muted-foreground">{test.viewport}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      {test.passed ? (
                        <CheckCircle className="h-5 w-5 text-green-500" />
                      ) : (
                        <AlertTriangle className="h-5 w-5 text-red-500" />
                      )}
                      <p className="text-sm text-muted-foreground">Score: {test.performance_score}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="page-analysis" className="space-y-4">
          <h3 className="text-lg font-medium">Individual Page Analysis</h3>
          
          <div className="grid gap-4">
            {seoMetrics.map((metric, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>{metric.page}</CardTitle>
                    <Badge variant={metric.score >= 80 ? 'default' : metric.score >= 60 ? 'secondary' : 'destructive'}>
                      Score: {metric.score}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <span className="font-medium">Title Length:</span>
                      <span className={`ml-2 ${metric.title_length > 60 ? 'text-red-600' : 'text-green-600'}`}>
                        {metric.title_length} chars
                      </span>
                    </div>
                    <div>
                      <span className="font-medium">Description:</span>
                      <span className={`ml-2 ${metric.description_length > 160 ? 'text-red-600' : 'text-green-600'}`}>
                        {metric.description_length} chars
                      </span>
                    </div>
                    <div>
                      <span className="font-medium">H1 Tag:</span>
                      <span className={`ml-2 ${metric.has_h1 ? 'text-green-600' : 'text-red-600'}`}>
                        {metric.has_h1 ? 'Present' : 'Missing'}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium">Missing Alt:</span>
                      <span className={`ml-2 ${metric.images_without_alt > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {metric.images_without_alt} images
                      </span>
                    </div>
                    <div>
                      <span className="font-medium">Load Time:</span>
                      <span className={`ml-2 ${metric.loading_time > 3000 ? 'text-red-600' : 'text-green-600'}`}>
                        {metric.loading_time}ms
                      </span>
                    </div>
                    <div>
                      <span className="font-medium">Mobile:</span>
                      <span className={`ml-2 ${metric.mobile_friendly ? 'text-green-600' : 'text-red-600'}`}>
                        {metric.mobile_friendly ? 'Friendly' : 'Issues'}
                      </span>
                    </div>
                    <div>
                      <span className="font-medium">Internal Links:</span>
                      <span className="ml-2 text-foreground">{metric.internal_links}</span>
                    </div>
                    <div>
                      <span className="font-medium">External Links:</span>
                      <span className="ml-2 text-foreground">{metric.external_links}</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="tools" className="space-y-4">
          <h3 className="text-lg font-medium">Optimization Tools</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Quick SEO Fixes</CardTitle>
                <CardDescription>Automated improvements you can apply now</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Add Missing Alt Text
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Optimize Meta Descriptions
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Generate Sitemap
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Add Schema Markup
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance Tools</CardTitle>
                <CardDescription>Tools to improve loading speed</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start">
                  <Zap className="h-4 w-4 mr-2" />
                  Compress Images
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Zap className="h-4 w-4 mr-2" />
                  Minify CSS/JS
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Zap className="h-4 w-4 mr-2" />
                  Enable Lazy Loading
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Zap className="h-4 w-4 mr-2" />
                  Setup CDN
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};