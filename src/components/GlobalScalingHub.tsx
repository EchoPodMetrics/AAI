import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { 
  Globe,
  Server,
  Languages,
  DollarSign,
  Users,
  MapPin,
  Clock,
  Shield,
  Zap,
  Database,
  Cloud,
  Network,
  Smartphone,
  Monitor,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Settings,
  Flag
} from 'lucide-react';

interface RegionStatus {
  region: string;
  country: string;
  status: 'active' | 'launching' | 'planned' | 'maintenance';
  users: number;
  revenue: number;
  growth: number;
  latency: number;
  uptime: number;
  currency: string;
  languages: string[];
  flag: string;
}

interface InfrastructureNode {
  id: string;
  location: string;
  type: 'primary' | 'secondary' | 'edge';
  status: 'healthy' | 'warning' | 'critical';
  load: number;
  connections: number;
  latency: number;
  bandwidth: string;
}

interface LocalizationStatus {
  language: string;
  progress: number;
  totalStrings: number;
  translatedStrings: number;
  reviewedStrings: number;
  status: 'completed' | 'in-progress' | 'pending';
  translators: number;
}

export const GlobalScalingHub: React.FC = () => {
  const [selectedRegion, setSelectedRegion] = useState('all');
  const { toast } = useToast();

  // Mock data
  const regions: RegionStatus[] = [
    {
      region: 'North America',
      country: 'United States',
      status: 'active',
      users: 125600,
      revenue: 578000,
      growth: 14.5,
      latency: 45,
      uptime: 99.9,
      currency: 'USD',
      languages: ['English'],
      flag: '🇺🇸'
    },
    {
      region: 'Europe',
      country: 'United Kingdom',
      status: 'active',
      users: 89400,
      revenue: 423000,
      growth: 18.2,
      latency: 38,
      uptime: 99.8,
      currency: 'GBP',
      languages: ['English', 'French', 'German', 'Spanish'],
      flag: '🇬🇧'
    },
    {
      region: 'Asia Pacific',
      country: 'Australia',
      status: 'active',
      users: 45600,
      revenue: 234000,
      growth: 22.1,
      latency: 52,
      uptime: 99.7,
      currency: 'AUD',
      languages: ['English', 'Mandarin', 'Japanese'],
      flag: '🇦🇺'
    },
    {
      region: 'Latin America',
      country: 'Brazil',
      status: 'launching',
      users: 12300,
      revenue: 45000,
      growth: 35.8,
      latency: 89,
      uptime: 98.5,
      currency: 'BRL',
      languages: ['Portuguese', 'Spanish'],
      flag: '🇧🇷'
    },
    {
      region: 'India',
      country: 'India',
      status: 'planned',
      users: 0,
      revenue: 0,
      growth: 0,
      latency: 0,
      uptime: 0,
      currency: 'INR',
      languages: ['Hindi', 'English'],
      flag: '🇮🇳'
    }
  ];

  const infrastructureNodes: InfrastructureNode[] = [
    {
      id: '1',
      location: 'US East (Virginia)',
      type: 'primary',
      status: 'healthy',
      load: 67,
      connections: 45600,
      latency: 12,
      bandwidth: '10 Gbps'
    },
    {
      id: '2',
      location: 'US West (California)',
      type: 'secondary',
      status: 'healthy',
      load: 72,
      connections: 38900,
      latency: 15,
      bandwidth: '10 Gbps'
    },
    {
      id: '3',
      location: 'Europe (Ireland)',
      type: 'primary',
      status: 'healthy',
      load: 58,
      connections: 32400,
      latency: 18,
      bandwidth: '5 Gbps'
    },
    {
      id: '4',
      location: 'Asia Pacific (Singapore)',
      type: 'secondary',
      status: 'warning',
      load: 84,
      connections: 28900,
      latency: 25,
      bandwidth: '5 Gbps'
    },
    {
      id: '5',
      location: 'South America (São Paulo)',
      type: 'edge',
      status: 'healthy',
      load: 45,
      connections: 8900,
      latency: 32,
      bandwidth: '2 Gbps'
    }
  ];

  const localizationStatus: LocalizationStatus[] = [
    {
      language: 'Spanish',
      progress: 95,
      totalStrings: 2847,
      translatedStrings: 2705,
      reviewedStrings: 2698,
      status: 'completed',
      translators: 3
    },
    {
      language: 'French',
      progress: 88,
      totalStrings: 2847,
      translatedStrings: 2505,
      reviewedStrings: 2456,
      status: 'in-progress',
      translators: 2
    },
    {
      language: 'German',
      progress: 92,
      totalStrings: 2847,
      translatedStrings: 2619,
      reviewedStrings: 2590,
      status: 'in-progress',
      translators: 2
    },
    {
      language: 'Portuguese',
      progress: 78,
      totalStrings: 2847,
      translatedStrings: 2220,
      reviewedStrings: 2156,
      status: 'in-progress',
      translators: 1
    },
    {
      language: 'Mandarin',
      progress: 45,
      totalStrings: 2847,
      translatedStrings: 1281,
      reviewedStrings: 1203,
      status: 'in-progress',
      translators: 1
    },
    {
      language: 'Japanese',
      progress: 23,
      totalStrings: 2847,
      translatedStrings: 655,
      reviewedStrings: 589,
      status: 'in-progress',
      translators: 1
    }
  ];

  const handleLaunchRegion = (region: string) => {
    toast({
      title: "Region Launch Initiated",
      description: `Launching AmorifyAI in ${region}. This process may take several hours.`
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-800';
      case 'launching': return 'bg-blue-100 text-blue-800';
      case 'planned': return 'bg-gray-100 text-gray-800';
      case 'maintenance': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  const getNodeStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-600';
      case 'warning': return 'text-yellow-600';
      case 'critical': return 'text-red-600';
      default: return 'text-muted-foreground';
    }
  };

  const getNodeTypeColor = (type: string) => {
    switch (type) {
      case 'primary': return 'bg-blue-500 text-white';
      case 'secondary': return 'bg-purple-500 text-white';
      case 'edge': return 'bg-orange-500 text-white';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  const getLocalizationStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600';
      case 'in-progress': return 'text-blue-600';
      case 'pending': return 'text-gray-600';
      default: return 'text-muted-foreground';
    }
  };

  const totalUsers = regions.reduce((sum, region) => sum + region.users, 0);
  const totalRevenue = regions.reduce((sum, region) => sum + region.revenue, 0);
  const activeRegions = regions.filter(r => r.status === 'active').length;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">Global Scaling Hub</h1>
          <p className="text-muted-foreground">
            Manage global expansion, infrastructure, and localization
          </p>
        </div>
        <Button onClick={() => handleLaunchRegion('New Region')}>
          <Globe className="h-4 w-4 mr-2" />
          Launch New Region
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Globe className="h-5 w-5 text-blue-500" />
              <div>
                <div className="text-2xl font-bold">{activeRegions}</div>
                <div className="text-sm text-muted-foreground">Active Regions</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Users className="h-5 w-5 text-green-500" />
              <div>
                <div className="text-2xl font-bold">{totalUsers.toLocaleString()}</div>
                <div className="text-sm text-muted-foreground">Global Users</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <DollarSign className="h-5 w-5 text-purple-500" />
              <div>
                <div className="text-2xl font-bold">${(totalRevenue / 1000).toFixed(0)}K</div>
                <div className="text-sm text-muted-foreground">Global Revenue</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Languages className="h-5 w-5 text-orange-500" />
              <div>
                <div className="text-2xl font-bold">{localizationStatus.length}</div>
                <div className="text-sm text-muted-foreground">Languages</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="regions" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="regions">Regions</TabsTrigger>
          <TabsTrigger value="infrastructure">Infrastructure</TabsTrigger>
          <TabsTrigger value="localization">Localization</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
        </TabsList>

        <TabsContent value="regions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Regional Status</CardTitle>
              <CardDescription>
                Monitor performance and status across all regions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {regions.map((region, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <span className="text-2xl">{region.flag}</span>
                        <div>
                          <h3 className="font-semibold">{region.region}</h3>
                          <p className="text-sm text-muted-foreground">{region.country}</p>
                        </div>
                        <Badge className={getStatusColor(region.status)}>
                          {region.status}
                        </Badge>
                      </div>
                      {region.status === 'planned' && (
                        <Button size="sm" onClick={() => handleLaunchRegion(region.region)}>
                          Launch
                        </Button>
                      )}
                    </div>
                    
                    {region.status !== 'planned' && (
                      <div className="grid grid-cols-2 md:grid-cols-6 gap-4 text-sm">
                        <div>
                          <div className="text-muted-foreground">Users</div>
                          <div className="font-semibold">{region.users.toLocaleString()}</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Revenue</div>
                          <div className="font-semibold">${(region.revenue / 1000).toFixed(0)}K</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Growth</div>
                          <div className="font-semibold text-green-600">+{region.growth}%</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Latency</div>
                          <div className="font-semibold">{region.latency}ms</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Uptime</div>
                          <div className="font-semibold">{region.uptime}%</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Languages</div>
                          <div className="font-semibold">{region.languages.length}</div>
                        </div>
                      </div>
                    )}
                    
                    {region.status === 'planned' && (
                      <div className="text-sm text-muted-foreground">
                        <div className="mb-2">
                          <strong>Target Currency:</strong> {region.currency}
                        </div>
                        <div>
                          <strong>Target Languages:</strong> {region.languages.join(', ')}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="infrastructure" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Global Infrastructure</CardTitle>
              <CardDescription>
                Monitor server nodes and network performance worldwide
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {infrastructureNodes.map((node) => (
                  <div key={node.id} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center justify-center w-8 h-8 bg-secondary rounded-lg">
                          <Server className="h-4 w-4" />
                        </div>
                        <div>
                          <h3 className="font-semibold">{node.location}</h3>
                          <div className="flex items-center space-x-2">
                            <Badge className={getNodeTypeColor(node.type)}>
                              {node.type}
                            </Badge>
                            <span className={`text-sm font-semibold ${getNodeStatusColor(node.status)}`}>
                              {node.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <div className="text-muted-foreground">Load</div>
                        <div className="font-semibold">{node.load}%</div>
                        <Progress value={node.load} className="h-1 mt-1" />
                      </div>
                      <div>
                        <div className="text-muted-foreground">Connections</div>
                        <div className="font-semibold">{node.connections.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Latency</div>
                        <div className="font-semibold">{node.latency}ms</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Bandwidth</div>
                        <div className="font-semibold">{node.bandwidth}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="localization" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Localization Progress</CardTitle>
              <CardDescription>
                Track translation and localization status for global markets
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {localizationStatus.map((lang, index) => (
                  <div key={index} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <Languages className="h-5 w-5 text-blue-500" />
                        <div>
                          <h3 className="font-semibold">{lang.language}</h3>
                          <p className="text-sm text-muted-foreground">
                            {lang.translators} translator{lang.translators !== 1 ? 's' : ''}
                          </p>
                        </div>
                        <Badge className={`${getLocalizationStatusColor(lang.status)}`} variant="outline">
                          {lang.status.replace('-', ' ')}
                        </Badge>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold">{lang.progress}%</div>
                        <div className="text-sm text-muted-foreground">Complete</div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <Progress value={lang.progress} className="h-2" />
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>Translated: {lang.translatedStrings}/{lang.totalStrings}</span>
                        <span>Reviewed: {lang.reviewedStrings}/{lang.totalStrings}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="compliance" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Regional Compliance</CardTitle>
                <CardDescription>
                  Data protection and privacy compliance by region
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 border rounded">
                    <div className="flex items-center space-x-2">
                      <Flag className="h-4 w-4 text-blue-500" />
                      <span className="font-semibold">GDPR (EU)</span>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Compliant</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded">
                    <div className="flex items-center space-x-2">
                      <Flag className="h-4 w-4 text-blue-500" />
                      <span className="font-semibold">CCPA (California)</span>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Compliant</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded">
                    <div className="flex items-center space-x-2">
                      <Flag className="h-4 w-4 text-blue-500" />
                      <span className="font-semibold">PIPEDA (Canada)</span>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Compliant</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded">
                    <div className="flex items-center space-x-2">
                      <Flag className="h-4 w-4 text-blue-500" />
                      <span className="font-semibold">LGPD (Brazil)</span>
                    </div>
                    <Badge className="bg-yellow-100 text-yellow-800">In Progress</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Security Certifications</CardTitle>
                <CardDescription>
                  Global security and compliance certifications
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 border rounded">
                    <div className="flex items-center space-x-2">
                      <Shield className="h-4 w-4 text-green-500" />
                      <span className="font-semibold">ISO 27001</span>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Certified</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded">
                    <div className="flex items-center space-x-2">
                      <Shield className="h-4 w-4 text-green-500" />
                      <span className="font-semibold">SOC 2 Type II</span>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Certified</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded">
                    <div className="flex items-center space-x-2">
                      <Shield className="h-4 w-4 text-green-500" />
                      <span className="font-semibold">PCI DSS</span>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Compliant</Badge>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded">
                    <div className="flex items-center space-x-2">
                      <Shield className="h-4 w-4 text-yellow-500" />
                      <span className="font-semibold">HIPAA</span>
                    </div>
                    <Badge className="bg-yellow-100 text-yellow-800">Assessment</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};