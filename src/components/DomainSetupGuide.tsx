import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Globe, 
  ExternalLink, 
  Copy, 
  CheckCircle, 
  AlertTriangle,
  Shield,
  Zap,
  Smartphone
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface DomainSetupProps {
  customDomain?: string;
  isSSLActive?: boolean;
}

export const DomainSetupGuide: React.FC<DomainSetupProps> = ({
  customDomain,
  isSSLActive = false
}) => {
  const { toast } = useToast();

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard",
      description: "DNS record value copied successfully.",
    });
  };

  const dnsRecords = [
    {
      type: 'A',
      name: '@',
      value: '185.158.133.1',
      description: 'Root domain'
    },
    {
      type: 'A', 
      name: 'www',
      value: '185.158.133.1',
      description: 'WWW subdomain'
    }
  ];

  const steps = [
    {
      title: 'Go to Project Settings',
      description: 'Navigate to your Lovable project settings and click on the Domains tab.',
      action: () => window.open('https://lovable.dev/projects', '_blank')
    },
    {
      title: 'Add Your Domain',
      description: 'Click "Connect Domain" and enter your custom domain name.',
      completed: !!customDomain
    },
    {
      title: 'Configure DNS Records',
      description: 'Add the provided DNS records to your domain registrar.',
      records: dnsRecords
    },
    {
      title: 'Wait for Verification',
      description: 'DNS propagation can take up to 24-48 hours. SSL will be automatically provisioned.',
      completed: isSSLActive
    }
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5" />
            Custom Domain Setup
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 mb-6">
            <div className="p-4 border rounded-lg">
              <h3 className="font-medium mb-2">Current Status</h3>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Badge variant={customDomain ? 'default' : 'secondary'}>
                    {customDomain ? 'Custom Domain' : 'Lovable Subdomain'}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  {customDomain || 'lovableproject.com'}
                </p>
              </div>
            </div>

            <div className="p-4 border rounded-lg">
              <h3 className="font-medium mb-2">SSL Certificate</h3>
              <div className="flex items-center gap-2">
                {isSSLActive ? (
                  <>
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-sm text-green-600">Active</span>
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-4 w-4 text-yellow-500" />
                    <span className="text-sm text-yellow-600">Pending</span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-4">
            {steps.map((step, index) => (
              <div key={index} className="flex gap-4">
                <div className={`flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  step.completed 
                    ? 'bg-green-500 text-white' 
                    : 'bg-muted text-muted-foreground'
                }`}>
                  {step.completed ? <CheckCircle className="h-4 w-4" /> : index + 1}
                </div>
                
                <div className="flex-1">
                  <h4 className="font-medium mb-1">{step.title}</h4>
                  <p className="text-sm text-muted-foreground mb-3">{step.description}</p>
                  
                  {step.action && (
                    <Button onClick={step.action} variant="outline" size="sm">
                      <ExternalLink className="h-3 w-3 mr-2" />
                      Open Settings
                    </Button>
                  )}
                  
                  {step.records && (
                    <div className="mt-3 space-y-2">
                      <h5 className="text-sm font-medium">DNS Records to Add:</h5>
                      {step.records.map((record, recordIndex) => (
                        <div key={recordIndex} className="p-3 bg-muted rounded-lg">
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-2 items-center">
                            <div>
                              <span className="text-xs text-muted-foreground">Type</span>
                              <p className="font-mono text-sm">{record.type}</p>
                            </div>
                            <div>
                              <span className="text-xs text-muted-foreground">Name</span>
                              <p className="font-mono text-sm">{record.name}</p>
                            </div>
                            <div>
                              <span className="text-xs text-muted-foreground">Value</span>
                              <p className="font-mono text-sm">{record.value}</p>
                            </div>
                            <div className="flex gap-2">
                              <Button 
                                onClick={() => copyToClipboard(record.value)}
                                variant="outline" 
                                size="sm"
                              >
                                <Copy className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                          <p className="text-xs text-muted-foreground mt-2">{record.description}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardContent className="p-6 text-center">
            <Shield className="h-8 w-8 text-green-500 mx-auto mb-3" />
            <h3 className="font-medium mb-2">Automatic SSL</h3>
            <p className="text-sm text-muted-foreground">
              Let's Encrypt SSL certificates are automatically provisioned and renewed.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <Zap className="h-8 w-8 text-blue-500 mx-auto mb-3" />
            <h3 className="font-medium mb-2">Global CDN</h3>
            <p className="text-sm text-muted-foreground">
              Content delivered from edge locations worldwide for optimal performance.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 text-center">
            <Smartphone className="h-8 w-8 text-purple-500 mx-auto mb-3" />
            <h3 className="font-medium mb-2">Mobile Optimized</h3>
            <p className="text-sm text-muted-foreground">
              Responsive design ensures perfect mobile experience.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-blue-200 bg-blue-50 dark:bg-blue-950">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Globe className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-1">
                Pro Tip: Domain Verification
              </h4>
              <p className="text-sm text-blue-700 dark:text-blue-200">
                Use <a href="https://dnschecker.org" target="_blank" rel="noopener noreferrer" className="underline">
                  DNSChecker.org
                </a> to verify your DNS records have propagated correctly. 
                This can help troubleshoot any connectivity issues.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};