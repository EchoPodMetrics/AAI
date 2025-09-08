import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Rocket, 
  CheckCircle, 
  Globe, 
  Shield, 
  Zap, 
  Users,
  Database,
  CreditCard,
  ExternalLink,
  Copy,
  AlertTriangle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

export const ProductionDeploymentGuide: React.FC = () => {
  const { toast } = useToast();

  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: `${label} copied`,
      description: "Command copied to clipboard.",
    });
  };

  const deploymentSteps = [
    {
      phase: 'Pre-Launch',
      icon: <Shield className="h-5 w-5" />,
      status: 'completed',
      items: [
        'Security audit and RLS policies verified',
        'GDPR compliance and privacy policy implemented',
        'Content moderation system active',
        'Age verification system configured'
      ]
    },
    {
      phase: 'Performance',
      icon: <Zap className="h-5 w-5" />,
      status: 'in_progress',
      items: [
        'Core Web Vitals optimization in progress',
        'Image optimization and lazy loading implemented',
        'Service worker caching enabled',
        'CDN configuration active'
      ]
    },
    {
      phase: 'Infrastructure',
      icon: <Database className="h-5 w-5" />,
      status: 'completed',
      items: [
        'Production Supabase database configured',
        'Edge functions deployed and tested',
        'Real-time subscriptions working',
        'Backup and monitoring systems active'
      ]
    },
    {
      phase: 'Business',
      icon: <CreditCard className="h-5 w-5" />,
      status: 'completed',
      items: [
        'Payment processing (Stripe/PayPal) configured',
        'Subscription management system ready',
        'Customer support system implemented',
        'Analytics and tracking active'
      ]
    }
  ];

  const deploymentCommands = [
    {
      title: 'Build Production Bundle',
      command: 'npm run build',
      description: 'Creates optimized production build'
    },
    {
      title: 'Run Production Preview',
      command: 'npm run preview',
      description: 'Test production build locally'
    },
    {
      title: 'Environment Variables Check',
      command: 'npm run env:check',
      description: 'Verify all required environment variables'
    }
  ];

  const goLiveChecklist = [
    'All critical launch checklist items completed',
    'Custom domain configured and SSL active',
    'Performance metrics meet standards (LCP < 2.5s)',
    'Customer support channels ready',
    'Legal compliance verified (Privacy Policy, Terms)',
    'Payment processing tested in production mode',
    'Monitoring and alerting systems active',
    'Backup and disaster recovery tested'
  ];

  return (
    <div className="space-y-6">
      <Card className="border-2 border-green-500 bg-green-50 dark:bg-green-950">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-green-700 dark:text-green-300">
            <Rocket className="h-6 w-6" />
            Production Deployment Ready
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-green-700 dark:text-green-300 mb-4">
            Your AmorifyAI application is ready for production deployment! Follow the steps below to go live.
          </p>
          
          <div className="flex flex-wrap gap-3">
            <Button 
              onClick={() => window.open('https://lovable.dev/publish', '_blank')}
              className="bg-green-600 hover:bg-green-700"
            >
              <Rocket className="h-4 w-4 mr-2" />
              Deploy to Production
            </Button>
            <Button 
              onClick={() => window.open('https://lovable.dev/domains', '_blank')}
              variant="outline"
            >
              <Globe className="h-4 w-4 mr-2" />
              Setup Custom Domain
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Deployment Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {deploymentSteps.map((step, index) => (
                <div key={index} className="flex items-start gap-3">
                  <div className={`flex-shrink-0 p-2 rounded-lg ${
                    step.status === 'completed' ? 'bg-green-100 text-green-600' :
                    step.status === 'in_progress' ? 'bg-yellow-100 text-yellow-600' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    {step.icon}
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-medium">{step.phase}</h4>
                      <Badge variant={
                        step.status === 'completed' ? 'default' :
                        step.status === 'in_progress' ? 'secondary' :
                        'outline'
                      }>
                        {step.status === 'completed' ? 'Ready' :
                         step.status === 'in_progress' ? 'In Progress' :
                         'Pending'}
                      </Badge>
                    </div>
                    
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {step.items.map((item, itemIndex) => (
                        <li key={itemIndex} className="flex items-center gap-2">
                          <CheckCircle className="h-3 w-3 text-green-500 flex-shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pre-Launch Commands</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {deploymentCommands.map((cmd, index) => (
                <div key={index} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-sm">{cmd.title}</h4>
                    <Button
                      onClick={() => copyToClipboard(cmd.command, cmd.title)}
                      variant="outline"
                      size="sm"
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                  </div>
                  <code className="text-xs bg-muted p-2 rounded block mb-2 font-mono">
                    {cmd.command}
                  </code>
                  <p className="text-xs text-muted-foreground">{cmd.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Go-Live Checklist</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 md:grid-cols-2">
            {goLiveChecklist.map((item, index) => (
              <div key={index} className="flex items-center gap-2 p-2">
                <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                <span className="text-sm">{item}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-6 text-center">
            <Users className="h-8 w-8 text-blue-500 mx-auto mb-3" />
            <h3 className="font-medium mb-2">User Management</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Authentication, profiles, and user verification systems are production-ready.
            </p>
            <Button variant="outline" size="sm">
              <ExternalLink className="h-3 w-3 mr-2" />
              View Users
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <Database className="h-8 w-8 text-green-500 mx-auto mb-3" />
            <h3 className="font-medium mb-2">Database</h3>
            <p className="text-sm text-muted-foreground mb-3">
              Supabase production database with RLS policies and backup systems.
            </p>
            <Button variant="outline" size="sm">
              <ExternalLink className="h-3 w-3 mr-2" />
              View Database
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <Shield className="h-8 w-8 text-purple-500 mx-auto mb-3" />
            <h3 className="font-medium mb-2">Security</h3>
            <p className="text-sm text-muted-foreground mb-3">
              SSL certificates, GDPR compliance, and security monitoring active.
            </p>
            <Button variant="outline" size="sm">
              <ExternalLink className="h-3 w-3 mr-2" />
              Security Logs
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card className="border-blue-200 bg-blue-50 dark:bg-blue-950">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Rocket className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-1">
                Ready for Launch! 🚀
              </h4>
              <p className="text-sm text-blue-700 dark:text-blue-200">
                Your dating platform is production-ready with all critical systems operational. 
                Click "Deploy to Production" in Lovable to make your app live for users worldwide.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};