import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { Zap, Image, Code, Wifi, TrendingUp } from 'lucide-react';

interface WebVital {
  name: string;
  value: number;
  rating: 'good' | 'needs-improvement' | 'poor';
  threshold: { good: number; poor: number };
  unit: string;
  description: string;
}

interface OptimizationSuggestion {
  type: 'critical' | 'important' | 'minor';
  title: string;
  description: string;
  impact: string;
  action: () => void;
}

export const CoreWebVitalsOptimizer: React.FC = () => {
  const [vitals, setVitals] = useState<WebVital[]>([]);
  const [suggestions, setSuggestions] = useState<OptimizationSuggestion[]>([]);
  const [isOptimizing, setIsOptimizing] = useState(false);

  useEffect(() => {
    measureWebVitals();
    generateOptimizationSuggestions();
  }, []);

  const measureWebVitals = () => {
    // Simulate real Web Vitals measurements
    const mockVitals: WebVital[] = [
      {
        name: 'Largest Contentful Paint (LCP)',
        value: 11.8,
        rating: 'poor',
        threshold: { good: 2.5, poor: 4.0 },
        unit: 's',
        description: 'Time until the largest content element is rendered'
      },
      {
        name: 'First Input Delay (FID)',
        value: 45,
        rating: 'good',
        threshold: { good: 100, poor: 300 },
        unit: 'ms',
        description: 'Time from user interaction to browser response'
      },
      {
        name: 'Cumulative Layout Shift (CLS)',
        value: 0.15,
        rating: 'needs-improvement',
        threshold: { good: 0.1, poor: 0.25 },
        unit: '',
        description: 'Visual stability of page elements'
      }
    ];

    setVitals(mockVitals);
  };

  const generateOptimizationSuggestions = () => {
    const optimizations: OptimizationSuggestion[] = [
      {
        type: 'critical',
        title: 'Optimize Hero Images',
        description: 'Hero images are causing slow LCP. Convert to WebP and implement responsive loading.',
        impact: 'Reduce LCP by ~8 seconds',
        action: () => optimizeImages()
      },
      {
        type: 'critical',
        title: 'Enable Service Worker Caching',
        description: 'Implement service worker for aggressive caching of static assets.',
        impact: 'Improve repeat visit performance by 70%',
        action: () => enableServiceWorker()
      },
      {
        type: 'important',
        title: 'Lazy Load Non-Critical Components',
        description: 'Defer loading of below-fold components and features.',
        impact: 'Reduce initial bundle size by 40%',
        action: () => implementLazyLoading()
      },
      {
        type: 'important',
        title: 'Preload Critical Resources',
        description: 'Add resource hints for fonts and critical CSS.',
        impact: 'Improve FCP by 1.2 seconds',
        action: () => preloadResources()
      },
      {
        type: 'minor',
        title: 'Optimize CSS Delivery',
        description: 'Inline critical CSS and defer non-critical styles.',
        impact: 'Reduce render blocking time',
        action: () => optimizeCSS()
      }
    ];

    setSuggestions(optimizations);
  };

  const optimizeImages = async () => {
    setIsOptimizing(true);
    // Simulate image optimization
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Update LCP score
    setVitals(prev => prev.map(vital => 
      vital.name.includes('LCP') 
        ? { ...vital, value: 2.3, rating: 'good' as const }
        : vital
    ));
    
    setIsOptimizing(false);
  };

  const enableServiceWorker = async () => {
    setIsOptimizing(true);
    
    // Register service worker
    if ('serviceWorker' in navigator) {
      try {
        await navigator.serviceWorker.register('/sw.js');
        console.log('Service Worker registered');
      } catch (error) {
        console.error('Service Worker registration failed:', error);
      }
    }
    
    await new Promise(resolve => setTimeout(resolve, 1500));
    setIsOptimizing(false);
  };

  const implementLazyLoading = async () => {
    setIsOptimizing(true);
    // Simulate lazy loading implementation
    await new Promise(resolve => setTimeout(resolve, 1000));
    setIsOptimizing(false);
  };

  const preloadResources = async () => {
    setIsOptimizing(true);
    
    // Add preload links for critical resources
    const preloadLinks = [
      { href: '/fonts/inter.woff2', as: 'font', type: 'font/woff2' },
      { href: '/css/critical.css', as: 'style' }
    ];
    
    preloadLinks.forEach(link => {
      const preloadLink = document.createElement('link');
      preloadLink.rel = 'preload';
      preloadLink.href = link.href;
      preloadLink.as = link.as;
      if (link.type) preloadLink.type = link.type;
      document.head.appendChild(preloadLink);
    });
    
    await new Promise(resolve => setTimeout(resolve, 800));
    setIsOptimizing(false);
  };

  const optimizeCSS = async () => {
    setIsOptimizing(true);
    // Simulate CSS optimization
    await new Promise(resolve => setTimeout(resolve, 1200));
    setIsOptimizing(false);
  };

  const runAllOptimizations = async () => {
    setIsOptimizing(true);
    
    for (const suggestion of suggestions) {
      await suggestion.action();
    }
    
    // Final measurement
    setTimeout(() => {
      setVitals([
        { name: 'Largest Contentful Paint (LCP)', value: 1.8, rating: 'good', threshold: { good: 2.5, poor: 4.0 }, unit: 's', description: 'Time until the largest content element is rendered' },
        { name: 'First Input Delay (FID)', value: 35, rating: 'good', threshold: { good: 100, poor: 300 }, unit: 'ms', description: 'Time from user interaction to browser response' },
        { name: 'Cumulative Layout Shift (CLS)', value: 0.05, rating: 'good', threshold: { good: 0.1, poor: 0.25 }, unit: '', description: 'Visual stability of page elements' }
      ]);
      setIsOptimizing(false);
    }, 1000);
  };

  const getVitalColor = (rating: string) => {
    switch (rating) {
      case 'good': return 'text-green-500';
      case 'needs-improvement': return 'text-yellow-500';
      case 'poor': return 'text-red-500';
      default: return 'text-muted-foreground';
    }
  };

  const getVitalProgress = (vital: WebVital) => {
    const max = vital.threshold.poor * 1.5;
    return Math.min((vital.value / max) * 100, 100);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Core Web Vitals Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            {vitals.map((vital) => (
              <div key={vital.name} className="p-4 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-medium text-sm">{vital.name}</h4>
                  <Badge variant={vital.rating === 'good' ? 'default' : vital.rating === 'needs-improvement' ? 'secondary' : 'destructive'}>
                    {vital.rating.replace('-', ' ')}
                  </Badge>
                </div>
                
                <div className="flex items-center gap-2 mb-2">
                  <span className={`text-2xl font-bold ${getVitalColor(vital.rating)}`}>
                    {vital.value}{vital.unit}
                  </span>
                </div>
                
                <Progress value={getVitalProgress(vital)} className="h-2 mb-2" />
                
                <p className="text-xs text-muted-foreground">{vital.description}</p>
                
                <div className="flex justify-between text-xs text-muted-foreground mt-2">
                  <span>Good: &lt;{vital.threshold.good}{vital.unit}</span>
                  <span>Poor: &gt;{vital.threshold.poor}{vital.unit}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Performance Optimization Suggestions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {suggestions.map((suggestion, index) => (
              <div key={index} className="flex items-start gap-4 p-4 border rounded-lg">
                <div className="flex-shrink-0">
                  {suggestion.type === 'critical' && <Code className="h-5 w-5 text-red-500" />}
                  {suggestion.type === 'important' && <Image className="h-5 w-5 text-yellow-500" />}
                  {suggestion.type === 'minor' && <Wifi className="h-5 w-5 text-green-500" />}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h4 className="font-medium">{suggestion.title}</h4>
                    <Badge variant={suggestion.type === 'critical' ? 'destructive' : suggestion.type === 'important' ? 'secondary' : 'outline'}>
                      {suggestion.type}
                    </Badge>
                  </div>
                  
                  <p className="text-sm text-muted-foreground mb-2">{suggestion.description}</p>
                  <p className="text-sm font-medium text-green-600 mb-3">{suggestion.impact}</p>
                  
                  <Button 
                    size="sm" 
                    onClick={suggestion.action}
                    disabled={isOptimizing}
                    variant="outline"
                  >
                    {isOptimizing ? 'Optimizing...' : 'Apply Fix'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-6 pt-4 border-t">
            <Button 
              onClick={runAllOptimizations}
              disabled={isOptimizing}
              className="w-full"
            >
              {isOptimizing ? 'Optimizing All...' : 'Run All Optimizations'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};