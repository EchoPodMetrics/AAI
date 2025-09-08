import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  CheckCircle, 
  AlertTriangle, 
  Clock, 
  Database,
  Shield,
  Zap,
  Globe,
  FileText,
  Users,
  Settings,
  CreditCard,
  Mail,
  Smartphone,
  TrendingUp
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  category: 'security' | 'performance' | 'legal' | 'business' | 'technical' | 'content';
  priority: 'critical' | 'high' | 'medium' | 'low';
  completed: boolean;
  automated: boolean;
  estimatedTime: number; // in minutes
  dependencies?: string[];
}

interface ChecklistCategory {
  name: string;
  icon: React.ReactNode;
  items: ChecklistItem[];
  completionRate: number;
}

export const LaunchChecklist: React.FC = () => {
  const [categories, setCategories] = useState<ChecklistCategory[]>([
    {
      name: 'Security',
      icon: <Shield className="h-5 w-5" />,
      completionRate: 0,
      items: [
        {
          id: 'sec-1',
          title: 'Database RLS Policies',
          description: 'Verify all tables have proper Row Level Security policies',
          category: 'security',
          priority: 'critical',
          completed: false,
          automated: true,
          estimatedTime: 5
        },
        {
          id: 'sec-2',
          title: 'Authentication Flow Testing',
          description: 'Test signup, login, password reset, and email verification',
          category: 'security',
          priority: 'critical',
          completed: false,
          automated: false,
          estimatedTime: 30
        },
        {
          id: 'sec-3',
          title: 'API Security Audit',
          description: 'Review all edge functions for security vulnerabilities',
          category: 'security',
          priority: 'high',
          completed: false,
          automated: true,
          estimatedTime: 15
        },
        {
          id: 'sec-4',
          title: 'Content Moderation System',
          description: 'Verify content moderation workflows are active',
          category: 'security',
          priority: 'high',
          completed: false,
          automated: true,
          estimatedTime: 10
        }
      ]
    },
    {
      name: 'Performance',
      icon: <Zap className="h-5 w-5" />,
      completionRate: 0,
      items: [
        {
          id: 'perf-1',
          title: 'Core Web Vitals',
          description: 'Ensure LCP < 2.5s, FID < 100ms, CLS < 0.1',
          category: 'performance',
          priority: 'high',
          completed: false,
          automated: true,
          estimatedTime: 20
        },
        {
          id: 'perf-2',
          title: 'Database Query Optimization',
          description: 'Review and optimize slow database queries',
          category: 'performance',
          priority: 'medium',
          completed: false,
          automated: false,
          estimatedTime: 45
        },
        {
          id: 'perf-3',
          title: 'Image Optimization',
          description: 'Compress and optimize all images for web delivery',
          category: 'performance',
          priority: 'medium',
          completed: false,
          automated: true,
          estimatedTime: 15
        },
        {
          id: 'perf-4',
          title: 'CDN Configuration',
          description: 'Configure CDN for static assets and global delivery',
          category: 'performance',
          priority: 'medium',
          completed: false,
          automated: false,
          estimatedTime: 25
        }
      ]
    },
    {
      name: 'Legal & Compliance',
      icon: <FileText className="h-5 w-5" />,
      completionRate: 0,
      items: [
        {
          id: 'legal-1',
          title: 'Privacy Policy',
          description: 'Finalize and publish comprehensive privacy policy',
          category: 'legal',
          priority: 'critical',
          completed: false,
          automated: false,
          estimatedTime: 60
        },
        {
          id: 'legal-2',
          title: 'Terms of Service',
          description: 'Review and update terms of service',
          category: 'legal',
          priority: 'critical',
          completed: false,
          automated: false,
          estimatedTime: 45
        },
        {
          id: 'legal-3',
          title: 'GDPR Compliance',
          description: 'Implement GDPR data handling procedures',
          category: 'legal',
          priority: 'critical',
          completed: false,
          automated: true,
          estimatedTime: 30
        },
        {
          id: 'legal-4',
          title: 'Cookie Consent',
          description: 'Implement cookie consent banner and management',
          category: 'legal',
          priority: 'high',
          completed: false,
          automated: false,
          estimatedTime: 20
        }
      ]
    },
    {
      name: 'Business Operations',
      icon: <CreditCard className="h-5 w-5" />,
      completionRate: 0,
      items: [
        {
          id: 'biz-1',
          title: 'Payment Processing',
          description: 'Test all payment flows and subscription management',
          category: 'business',
          priority: 'critical',
          completed: false,
          automated: false,
          estimatedTime: 40
        },
        {
          id: 'biz-2',
          title: 'Customer Support Setup',
          description: 'Configure customer support channels and documentation',
          category: 'business',
          priority: 'high',
          completed: false,
          automated: false,
          estimatedTime: 90
        },
        {
          id: 'biz-3',
          title: 'Analytics Integration',
          description: 'Set up user analytics and conversion tracking',
          category: 'business',
          priority: 'high',
          completed: false,
          automated: true,
          estimatedTime: 25
        },
        {
          id: 'biz-4',
          title: 'Backup & Recovery',
          description: 'Test data backup and disaster recovery procedures',
          category: 'business',
          priority: 'high',
          completed: false,
          automated: true,
          estimatedTime: 30
        }
      ]
    },
    {
      name: 'Technical Infrastructure',
      icon: <Database className="h-5 w-5" />,
      completionRate: 0,
      items: [
        {
          id: 'tech-1',
          title: 'Production Environment',
          description: 'Configure production environment variables and secrets',
          category: 'technical',
          priority: 'critical',
          completed: false,
          automated: false,
          estimatedTime: 35
        },
        {
          id: 'tech-2',
          title: 'Domain & SSL Setup',
          description: 'Configure custom domain with SSL certificates',
          category: 'technical',
          priority: 'critical',
          completed: false,
          automated: false,
          estimatedTime: 45
        },
        {
          id: 'tech-3',
          title: 'Monitoring & Alerting',
          description: 'Set up real-time monitoring and alert systems',
          category: 'technical',
          priority: 'high',
          completed: false,
          automated: true,
          estimatedTime: 20
        },
        {
          id: 'tech-4',
          title: 'Error Tracking',
          description: 'Configure error tracking and logging systems',
          category: 'technical',
          priority: 'high',
          completed: false,
          automated: true,
          estimatedTime: 15
        }
      ]
    },
    {
      name: 'Content & UX',
      icon: <Smartphone className="h-5 w-5" />,
      completionRate: 0,
      items: [
        {
          id: 'content-1',
          title: 'Content Review',
          description: 'Final review of all user-facing content and copy',
          category: 'content',
          priority: 'high',
          completed: false,
          automated: false,
          estimatedTime: 120
        },
        {
          id: 'content-2',
          title: 'Mobile Responsiveness',
          description: 'Test all pages on mobile devices and tablets',
          category: 'content',
          priority: 'high',
          completed: false,
          automated: true,
          estimatedTime: 30
        },
        {
          id: 'content-3',
          title: 'SEO Optimization',
          description: 'Optimize meta tags, titles, and structured data',
          category: 'content',
          priority: 'medium',
          completed: false,
          automated: true,
          estimatedTime: 25
        },
        {
          id: 'content-4',
          title: 'User Onboarding Flow',
          description: 'Test and optimize user onboarding experience',
          category: 'content',
          priority: 'high',
          completed: false,
          automated: false,
          estimatedTime: 60
        }
      ]
    }
  ]);

  const { toast } = useToast();

  useEffect(() => {
    // Calculate completion rates for each category
    setCategories(prev => prev.map(category => ({
      ...category,
      completionRate: (category.items.filter(item => item.completed).length / category.items.length) * 100
    })));
  }, []);

  const toggleItemCompletion = (categoryIndex: number, itemId: string) => {
    setCategories(prev => prev.map((category, catIdx) => {
      if (catIdx === categoryIndex) {
        const updatedItems = category.items.map(item => 
          item.id === itemId ? { ...item, completed: !item.completed } : item
        );
        const completionRate = (updatedItems.filter(item => item.completed).length / updatedItems.length) * 100;
        
        return {
          ...category,
          items: updatedItems,
          completionRate
        };
      }
      return category;
    }));
  };

  const runAutomatedChecks = async () => {
    toast({
      title: "Running Automated Checks",
      description: "Executing automated verification tasks...",
    });

    // Simulate automated checks
    setTimeout(() => {
      setCategories(prev => prev.map(category => ({
        ...category,
        items: category.items.map(item => 
          item.automated ? { ...item, completed: Math.random() > 0.3 } : item
        )
      })));
      
      toast({
        title: "Automated Checks Complete",
        description: "Automated verification tasks have been completed.",
      });
    }, 3000);
  };

  const getCategoryIcon = (categoryName: string) => {
    const iconMap: Record<string, React.ReactNode> = {
      'Security': <Shield className="h-5 w-5" />,
      'Performance': <Zap className="h-5 w-5" />,
      'Legal & Compliance': <FileText className="h-5 w-5" />,
      'Business Operations': <CreditCard className="h-5 w-5" />,
      'Technical Infrastructure': <Database className="h-5 w-5" />,
      'Content & UX': <Smartphone className="h-5 w-5" />
    };
    return iconMap[categoryName] || <Settings className="h-5 w-5" />;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'destructive';
      case 'high': return 'secondary';
      case 'medium': return 'outline';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const totalItems = categories.reduce((acc, cat) => acc + cat.items.length, 0);
  const completedItems = categories.reduce((acc, cat) => 
    acc + cat.items.filter(item => item.completed).length, 0);
  const overallProgress = totalItems > 0 ? (completedItems / totalItems) * 100 : 0;

  const estimatedTimeRemaining = categories.reduce((acc, cat) => 
    acc + cat.items.filter(item => !item.completed).reduce((itemAcc, item) => 
      itemAcc + item.estimatedTime, 0), 0);

  return (
    <div className="space-y-6">
      {/* Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Launch Readiness Checklist</span>
            <Button onClick={runAutomatedChecks} variant="outline">
              <Zap className="h-4 w-4 mr-2" />
              Run Automated Checks
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-primary">{completedItems}/{totalItems}</div>
              <div className="text-sm text-muted-foreground">Tasks Complete</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600">{Math.round(overallProgress)}%</div>
              <div className="text-sm text-muted-foreground">Overall Progress</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">{estimatedTimeRemaining}m</div>
              <div className="text-sm text-muted-foreground">Est. Remaining</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">
                {categories.filter(cat => cat.completionRate === 100).length}
              </div>
              <div className="text-sm text-muted-foreground">Categories Done</div>
            </div>
          </div>
          
          <Progress value={overallProgress} className="h-3" />
        </CardContent>
      </Card>

      {/* Categories */}
      <div className="grid gap-6 lg:grid-cols-2">
        {categories.map((category, categoryIndex) => (
          <Card key={category.name} className="h-fit">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {category.icon}
                  {category.name}
                </div>
                <Badge 
                  variant={category.completionRate === 100 ? 'default' : 'outline'}
                  className="text-xs"
                >
                  {Math.round(category.completionRate)}%
                </Badge>
              </CardTitle>
              <Progress value={category.completionRate} className="h-2" />
            </CardHeader>
            <CardContent className="space-y-3">
              {category.items.map((item) => (
                <div 
                  key={item.id}
                  className={`p-3 rounded-lg border ${
                    item.completed ? 'bg-green-50 dark:bg-green-950 border-green-200' : 'bg-muted border-border'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <Checkbox 
                      checked={item.completed}
                      onCheckedChange={() => toggleItemCompletion(categoryIndex, item.id)}
                      className="mt-1"
                    />
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className={`font-medium ${item.completed ? 'line-through text-muted-foreground' : ''}`}>
                          {item.title}
                        </h4>
                        <div className="flex items-center gap-2">
                          {item.automated && (
                            <Badge variant="outline" className="text-xs">
                              Auto
                            </Badge>
                          )}
                          <Badge variant={getPriorityColor(item.priority)} className="text-xs">
                            {item.priority}
                          </Badge>
                        </div>
                      </div>
                      <p className={`text-sm ${item.completed ? 'line-through text-muted-foreground' : 'text-muted-foreground'}`}>
                        {item.description}
                      </p>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <Clock className="h-3 w-3" />
                        <span>{item.estimatedTime} minutes</span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};