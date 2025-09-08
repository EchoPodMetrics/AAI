import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Server, 
  Globe, 
  Database, 
  Zap, 
  Cloud, 
  Shield, 
  TrendingUp,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  Clock,
  Monitor,
  Users,
  Gauge,
  HardDrive,
  Cpu,
  Wifi,
  MapPin,
  Activity,
  RefreshCw,
  Settings,
  BarChart3,
  Network
} from "lucide-react";

interface InfrastructureRegion {
  name: string;
  code: string;
  status: 'active' | 'degraded' | 'down' | 'maintenance';
  capacity: number;
  usage: number;
  latency: number;
  uptime: number;
  servers: number;
  activeServers: number;
  bandwidth: string;
  lastUpdate: string;
  healthChecks: {
    api: boolean;
    database: boolean;
    cdn: boolean;
    cache: boolean;
    storage: boolean;
  };
}

interface ScalingMetric {
  name: string;
  current: number;
  target: number;
  maximum: number;
  unit: string;
  status: 'optimal' | 'warning' | 'critical';
  autoscaling: boolean;
  threshold: number;
  lastScaleEvent: string;
}

interface CDNEndpoint {
  region: string;
  endpoint: string;
  status: 'healthy' | 'degraded' | 'down';
  hitRatio: number;
  bandwidth: number;
  requests: number;
  latency: number;
  errorRate: number;
  lastCheck: string;
}

interface BackupSystem {
  type: 'database' | 'files' | 'configuration' | 'logs';
  status: 'healthy' | 'warning' | 'error';
  lastBackup: string;
  nextBackup: string;
  retention: string;
  size: string;
  location: string;
  verified: boolean;
  encryption: boolean;
}

interface LoadBalancer {
  name: string;
  status: 'healthy' | 'degraded' | 'down';
  activeConnections: number;
  maxConnections: number;
  throughput: number;
  algorithm: string;
  healthyBackends: number;
  totalBackends: number;
  responseTime: number;
  errorRate: number;
}

export function LaunchInfrastructure() {
  const [regions, setRegions] = useState<InfrastructureRegion[]>([
    {
      name: 'US East (Virginia)',
      code: 'us-east-1',
      status: 'active',
      capacity: 100,
      usage: 45,
      latency: 12,
      uptime: 99.98,
      servers: 24,
      activeServers: 24,
      bandwidth: '10 Gbps',
      lastUpdate: '30 seconds ago',
      healthChecks: {
        api: true,
        database: true,
        cdn: true,
        cache: true,
        storage: true
      }
    },
    {
      name: 'EU West (Ireland)',
      code: 'eu-west-1',
      status: 'active',
      capacity: 100,
      usage: 38,
      latency: 8,
      uptime: 99.95,
      servers: 20,
      activeServers: 20,
      bandwidth: '8 Gbps',
      lastUpdate: '45 seconds ago',
      healthChecks: {
        api: true,
        database: true,
        cdn: true,
        cache: true,
        storage: true
      }
    },
    {
      name: 'Asia Pacific (Tokyo)',
      code: 'ap-northeast-1',
      status: 'active',
      capacity: 100,
      usage: 52,
      latency: 15,
      uptime: 99.97,
      servers: 18,
      activeServers: 18,
      bandwidth: '6 Gbps',
      lastUpdate: '1 minute ago',
      healthChecks: {
        api: true,
        database: true,
        cdn: true,
        cache: false,
        storage: true
      }
    },
    {
      name: 'Canada (Central)',
      code: 'ca-central-1',
      status: 'degraded',
      capacity: 80,
      usage: 65,
      latency: 22,
      uptime: 99.85,
      servers: 12,
      activeServers: 10,
      bandwidth: '4 Gbps',
      lastUpdate: '2 minutes ago',
      healthChecks: {
        api: true,
        database: false,
        cdn: true,
        cache: true,
        storage: true
      }
    },
    {
      name: 'South America (São Paulo)',
      code: 'sa-east-1',
      status: 'active',
      capacity: 100,
      usage: 28,
      latency: 18,
      uptime: 99.92,
      servers: 8,
      activeServers: 8,
      bandwidth: '3 Gbps',
      lastUpdate: '1 minute ago',
      healthChecks: {
        api: true,
        database: true,
        cdn: true,
        cache: true,
        storage: true
      }
    }
  ]);

  const [scalingMetrics, setScalingMetrics] = useState<ScalingMetric[]>([
    {
      name: 'CPU Usage',
      current: 45,
      target: 70,
      maximum: 90,
      unit: '%',
      status: 'optimal',
      autoscaling: true,
      threshold: 75,
      lastScaleEvent: '2024-01-30 14:22:00'
    },
    {
      name: 'Memory Usage',
      current: 62,
      target: 80,
      maximum: 95,
      unit: '%',
      status: 'optimal',
      autoscaling: true,
      threshold: 85,
      lastScaleEvent: '2024-01-29 09:15:00'
    },
    {
      name: 'Active Connections',
      current: 1847,
      target: 5000,
      maximum: 10000,
      unit: '',
      status: 'optimal',
      autoscaling: true,
      threshold: 7500,
      lastScaleEvent: '2024-01-28 16:30:00'
    },
    {
      name: 'Database Connections',
      current: 156,
      target: 500,
      maximum: 1000,
      unit: '',
      status: 'optimal',
      autoscaling: false,
      threshold: 800,
      lastScaleEvent: 'Never'
    },
    {
      name: 'Storage Usage',
      current: 2.8,
      target: 10,
      maximum: 50,
      unit: 'TB',
      status: 'optimal',
      autoscaling: true,
      threshold: 40,
      lastScaleEvent: '2024-01-25 11:45:00'
    },
    {
      name: 'API Requests/sec',
      current: 2340,
      target: 10000,
      maximum: 50000,
      unit: 'rps',
      status: 'optimal',
      autoscaling: true,
      threshold: 35000,
      lastScaleEvent: '2024-01-30 20:12:00'
    }
  ]);

  const [cdnEndpoints, setCdnEndpoints] = useState<CDNEndpoint[]>([
    {
      region: 'North America',
      endpoint: 'cdn-na.amorifyai.com',
      status: 'healthy',
      hitRatio: 94.2,
      bandwidth: 2.8,
      requests: 45600,
      latency: 23,
      errorRate: 0.02,
      lastCheck: '30 seconds ago'
    },
    {
      region: 'Europe',
      endpoint: 'cdn-eu.amorifyai.com',
      status: 'healthy',
      hitRatio: 91.7,
      bandwidth: 2.1,
      requests: 32400,
      latency: 18,
      errorRate: 0.01,
      lastCheck: '45 seconds ago'
    },
    {
      region: 'Asia Pacific',
      endpoint: 'cdn-ap.amorifyai.com',
      status: 'degraded',
      hitRatio: 87.3,
      bandwidth: 1.9,
      requests: 28900,
      latency: 45,
      errorRate: 0.08,
      lastCheck: '2 minutes ago'
    },
    {
      region: 'South America',
      endpoint: 'cdn-sa.amorifyai.com',
      status: 'healthy',
      hitRatio: 92.8,
      bandwidth: 1.2,
      requests: 15600,
      latency: 28,
      errorRate: 0.03,
      lastCheck: '1 minute ago'
    }
  ]);

  const [backupSystems, setBackupSystems] = useState<BackupSystem[]>([
    {
      type: 'database',
      status: 'healthy',
      lastBackup: '2024-02-01 02:00:00',
      nextBackup: '2024-02-02 02:00:00',
      retention: '30 days',
      size: '2.4 GB',
      location: 'Multi-region',
      verified: true,
      encryption: true
    },
    {
      type: 'files',
      status: 'healthy',
      lastBackup: '2024-02-01 01:30:00',
      nextBackup: '2024-02-02 01:30:00',
      retention: '90 days',
      size: '847 MB',
      location: 'Cross-region',
      verified: true,
      encryption: true
    },
    {
      type: 'configuration',
      status: 'warning',
      lastBackup: '2024-01-31 23:45:00',
      nextBackup: '2024-02-01 23:45:00',
      retention: '365 days',
      size: '15 MB',
      location: 'Multi-region',
      verified: false,
      encryption: true
    },
    {
      type: 'logs',
      status: 'healthy',
      lastBackup: '2024-02-01 00:15:00',
      nextBackup: '2024-02-01 12:15:00',
      retention: '7 days',
      size: '1.2 GB',
      location: 'Single region',
      verified: true,
      encryption: true
    }
  ]);

  const [loadBalancers, setLoadBalancers] = useState<LoadBalancer[]>([
    {
      name: 'Primary ALB',
      status: 'healthy',
      activeConnections: 2847,
      maxConnections: 10000,
      throughput: 1.2,
      algorithm: 'Round Robin',
      healthyBackends: 8,
      totalBackends: 8,
      responseTime: 45,
      errorRate: 0.01
    },
    {
      name: 'API Gateway LB',
      status: 'healthy',
      activeConnections: 1923,
      maxConnections: 5000,
      throughput: 0.8,
      algorithm: 'Least Connections',
      healthyBackends: 6,
      totalBackends: 6,
      responseTime: 32,
      errorRate: 0.02
    },
    {
      name: 'Database LB',
      status: 'degraded',
      activeConnections: 234,
      maxConnections: 1000,
      throughput: 0.3,
      algorithm: 'IP Hash',
      healthyBackends: 2,
      totalBackends: 3,
      responseTime: 78,
      errorRate: 0.15
    }
  ]);

  const [isMonitoring, setIsMonitoring] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      // Simulate real-time infrastructure updates
      setRegions(prev => prev.map(region => ({
        ...region,
        usage: Math.max(0, Math.min(100, region.usage + (Math.random() - 0.5) * 5)),
        latency: Math.max(1, region.latency + (Math.random() - 0.5) * 3)
      })));

      setScalingMetrics(prev => prev.map(metric => ({
        ...metric,
        current: Math.max(0, Math.min(metric.maximum, metric.current + (Math.random() - 0.5) * (metric.maximum * 0.02)))
      })));
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
      case 'healthy':
      case 'optimal':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'degraded':
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'down':
      case 'error':
      case 'critical':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'maintenance':
        return <Clock className="w-4 h-4 text-blue-500" />;
      default:
        return <Activity className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'healthy':
      case 'optimal':
        return 'bg-green-500/10 text-green-700 border-green-200';
      case 'degraded':
      case 'warning':
        return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
      case 'down':
      case 'error':
      case 'critical':
        return 'bg-red-500/10 text-red-700 border-red-200';
      case 'maintenance':
        return 'bg-blue-500/10 text-blue-700 border-blue-200';
      default:
        return 'bg-gray-500/10 text-gray-700 border-gray-200';
    }
  };

  const runInfrastructureCheck = async () => {
    setIsMonitoring(true);
    await new Promise(resolve => setTimeout(resolve, 3000));
    setIsMonitoring(false);
  };

  const getOverallHealth = () => {
    const healthyRegions = regions.filter(r => r.status === 'active').length;
    return Math.round((healthyRegions / regions.length) * 100);
  };

  const getAverageLatency = () => {
    const totalLatency = regions.reduce((sum, region) => sum + region.latency, 0);
    return Math.round(totalLatency / regions.length);
  };

  const getTotalServers = () => {
    return regions.reduce((sum, region) => sum + region.servers, 0);
  };

  const getActiveServers = () => {
    return regions.reduce((sum, region) => sum + region.activeServers, 0);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold">Global Infrastructure</h2>
          <p className="text-muted-foreground">
            Worldwide infrastructure monitoring, scaling, and performance optimization
          </p>
        </div>
        <Button 
          onClick={runInfrastructureCheck} 
          disabled={isMonitoring}
          className="flex items-center gap-2"
        >
          <Monitor className={`w-4 h-4 ${isMonitoring ? 'animate-spin' : ''}`} />
          Health Check
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Global Health</CardTitle>
            <Globe className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getOverallHealth()}%</div>
            <p className="text-xs text-muted-foreground">
              Infrastructure uptime
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Global Latency</CardTitle>
            <Zap className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getAverageLatency()}ms</div>
            <p className="text-xs text-muted-foreground">
              Average response time
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Servers</CardTitle>
            <Server className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getActiveServers()}/{getTotalServers()}</div>
            <p className="text-xs text-muted-foreground">
              Servers operational
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">CDN Performance</CardTitle>
            <Cloud className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {Math.round(cdnEndpoints.reduce((sum, cdn) => sum + cdn.hitRatio, 0) / cdnEndpoints.length)}%
            </div>
            <p className="text-xs text-muted-foreground">
              Average hit ratio
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="regions" className="w-full">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="regions">Global Regions</TabsTrigger>
          <TabsTrigger value="scaling">Auto Scaling</TabsTrigger>
          <TabsTrigger value="cdn">CDN Performance</TabsTrigger>
          <TabsTrigger value="backups">Backup Systems</TabsTrigger>
          <TabsTrigger value="load-balancing">Load Balancing</TabsTrigger>
          <TabsTrigger value="capacity">Capacity Planning</TabsTrigger>
        </TabsList>

        <TabsContent value="regions">
          <div className="space-y-4">
            {regions.map(region => (
              <Card key={region.code}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4" />
                      <span>{region.name}</span>
                      <Badge variant="outline">{region.code}</Badge>
                    </div>
                    <Badge className={getStatusColor(region.status)}>
                      {getStatusIcon(region.status)}
                      {region.status}
                    </Badge>
                  </CardTitle>
                  <CardDescription>
                    {region.activeServers}/{region.servers} servers | {region.bandwidth} bandwidth
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold">{region.usage}%</div>
                      <div className="text-xs text-muted-foreground">Capacity Usage</div>
                      <Progress value={region.usage} className="h-2 mt-1" />
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{region.latency}ms</div>
                      <div className="text-xs text-muted-foreground">Latency</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{region.uptime}%</div>
                      <div className="text-xs text-muted-foreground">Uptime</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{region.activeServers}</div>
                      <div className="text-xs text-muted-foreground">Active Servers</div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Health Checks</h4>
                    <div className="grid grid-cols-5 gap-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Zap className="w-3 h-3" />
                        API: {region.healthChecks.api ? 
                          <CheckCircle2 className="w-3 h-3 text-green-500" /> : 
                          <XCircle className="w-3 h-3 text-red-500" />
                        }
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Database className="w-3 h-3" />
                        DB: {region.healthChecks.database ? 
                          <CheckCircle2 className="w-3 h-3 text-green-500" /> : 
                          <XCircle className="w-3 h-3 text-red-500" />
                        }
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Cloud className="w-3 h-3" />
                        CDN: {region.healthChecks.cdn ? 
                          <CheckCircle2 className="w-3 h-3 text-green-500" /> : 
                          <XCircle className="w-3 h-3 text-red-500" />
                        }
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Gauge className="w-3 h-3" />
                        Cache: {region.healthChecks.cache ? 
                          <CheckCircle2 className="w-3 h-3 text-green-500" /> : 
                          <XCircle className="w-3 h-3 text-red-500" />
                        }
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <HardDrive className="w-3 h-3" />
                        Storage: {region.healthChecks.storage ? 
                          <CheckCircle2 className="w-3 h-3 text-green-500" /> : 
                          <XCircle className="w-3 h-3 text-red-500" />
                        }
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-muted-foreground mt-4">
                    Last updated: {region.lastUpdate}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="scaling">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {scalingMetrics.map(metric => (
              <Card key={metric.name}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <span>{metric.name}</span>
                    <div className="flex items-center gap-2">
                      {metric.autoscaling && (
                        <Badge variant="secondary" className="text-xs">
                          <Settings className="w-3 h-3 mr-1" />
                          Auto
                        </Badge>
                      )}
                      <Badge className={getStatusColor(metric.status)}>
                        {getStatusIcon(metric.status)}
                        {metric.status}
                      </Badge>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Current Usage</span>
                      <span>{typeof metric.current === 'number' ? metric.current.toFixed(metric.unit === '%' ? 0 : 1) : metric.current}{metric.unit}</span>
                    </div>
                    <Progress 
                      value={(metric.current / metric.maximum) * 100} 
                      className="h-3" 
                    />
                    <div className="flex justify-between text-xs text-muted-foreground">
                      <span>Target: {metric.target}{metric.unit}</span>
                      <span>Max: {metric.maximum}{metric.unit}</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <strong>Threshold:</strong>
                      <div>{metric.threshold}{metric.unit}</div>
                    </div>
                    <div>
                      <strong>Last Scale:</strong>
                      <div>{metric.lastScaleEvent}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="cdn">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cdnEndpoints.map(cdn => (
              <Card key={cdn.region}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <span>{cdn.region}</span>
                    <Badge className={getStatusColor(cdn.status)}>
                      {getStatusIcon(cdn.status)}
                      {cdn.status}
                    </Badge>
                  </CardTitle>
                  <CardDescription>{cdn.endpoint}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold">{cdn.hitRatio}%</div>
                      <div className="text-xs text-muted-foreground">Hit Ratio</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{cdn.latency}ms</div>
                      <div className="text-xs text-muted-foreground">Latency</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{cdn.bandwidth.toFixed(1)} GB</div>
                      <div className="text-xs text-muted-foreground">Bandwidth</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{(cdn.requests / 1000).toFixed(1)}K</div>
                      <div className="text-xs text-muted-foreground">Requests</div>
                    </div>
                  </div>
                  
                  <div className="text-sm">
                    <div className="flex justify-between">
                      <span>Error Rate:</span>
                      <span className={cdn.errorRate > 0.05 ? 'text-red-600' : 'text-green-600'}>
                        {cdn.errorRate.toFixed(2)}%
                      </span>
                    </div>
                  </div>
                  
                  <div className="text-xs text-muted-foreground">
                    Last checked: {cdn.lastCheck}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="backups">
          <div className="space-y-4">
            {backupSystems.map(backup => (
              <Card key={backup.type}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <div className="flex items-center gap-2 capitalize">
                      <HardDrive className="w-4 h-4" />
                      {backup.type} Backup
                    </div>
                    <div className="flex items-center gap-2">
                      {backup.encryption && (
                        <Badge variant="secondary" className="text-xs">
                          <Shield className="w-3 h-3 mr-1" />
                          Encrypted
                        </Badge>
                      )}
                      <Badge className={getStatusColor(backup.status)}>
                        {getStatusIcon(backup.status)}
                        {backup.status}
                      </Badge>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                    <div>
                      <strong>Last Backup:</strong>
                      <div>{backup.lastBackup}</div>
                    </div>
                    <div>
                      <strong>Next Backup:</strong>
                      <div>{backup.nextBackup}</div>
                    </div>
                    <div>
                      <strong>Retention:</strong>
                      <div>{backup.retention}</div>
                    </div>
                    <div>
                      <strong>Size:</strong>
                      <div>{backup.size}</div>
                    </div>
                    <div>
                      <strong>Location:</strong>
                      <div>{backup.location}</div>
                    </div>
                    <div>
                      <strong>Verified:</strong>
                      <div className="flex items-center gap-1">
                        {backup.verified ? 
                          <CheckCircle2 className="w-3 h-3 text-green-500" /> : 
                          <XCircle className="w-3 h-3 text-red-500" />
                        }
                        {backup.verified ? 'Yes' : 'No'}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="load-balancing">
          <div className="space-y-4">
            {loadBalancers.map(lb => (
              <Card key={lb.name}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      <Network className="w-4 h-4" />
                      {lb.name}
                    </div>
                    <Badge className={getStatusColor(lb.status)}>
                      {getStatusIcon(lb.status)}
                      {lb.status}
                    </Badge>
                  </CardTitle>
                  <CardDescription>
                    {lb.algorithm} | {lb.healthyBackends}/{lb.totalBackends} healthy backends
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold">{lb.activeConnections.toLocaleString()}</div>
                      <div className="text-xs text-muted-foreground">Active Connections</div>
                      <Progress value={(lb.activeConnections / lb.maxConnections) * 100} className="h-2 mt-1" />
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{lb.throughput.toFixed(1)} GB/s</div>
                      <div className="text-xs text-muted-foreground">Throughput</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{lb.responseTime}ms</div>
                      <div className="text-xs text-muted-foreground">Response Time</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold">{lb.errorRate.toFixed(2)}%</div>
                      <div className="text-xs text-muted-foreground">Error Rate</div>
                    </div>
                  </div>
                  
                  <div className="text-sm text-muted-foreground">
                    Max connections: {lb.maxConnections.toLocaleString()}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="capacity">
          <Card>
            <CardHeader>
              <CardTitle>Capacity Planning & Projections</CardTitle>
              <CardDescription>Infrastructure scaling projections for global launch</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-3xl font-bold text-blue-600">500K</div>
                    <div className="text-sm text-muted-foreground">Expected Daily Active Users</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-3xl font-bold text-green-600">50K</div>
                    <div className="text-sm text-muted-foreground">Peak Concurrent Users</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-3xl font-bold text-purple-600">10M</div>
                    <div className="text-sm text-muted-foreground">Daily API Requests</div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Regional Capacity Allocation</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">North America (40%)</span>
                        <span className="text-sm font-medium">200K users</span>
                      </div>
                      <Progress value={40} className="h-2" />
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Europe (30%)</span>
                        <span className="text-sm font-medium">150K users</span>
                      </div>
                      <Progress value={30} className="h-2" />
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Asia Pacific (20%)</span>
                        <span className="text-sm font-medium">100K users</span>
                      </div>
                      <Progress value={20} className="h-2" />
                      
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Other Regions (10%)</span>
                        <span className="text-sm font-medium">50K users</span>
                      </div>
                      <Progress value={10} className="h-2" />
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Scaling Triggers & Actions</h4>
                    <div className="space-y-3">
                      <div className="p-3 border rounded-lg">
                        <div className="font-medium text-sm">High Traffic Alert ({'>'}75% capacity)</div>
                        <div className="text-xs text-muted-foreground">Auto-scale servers, activate CDN boost, increase database connections</div>
                      </div>
                      <div className="p-3 border rounded-lg">
                        <div className="font-medium text-sm">Critical Load ({'>'}90% capacity)</div>
                        <div className="text-xs text-muted-foreground">Emergency scaling, queue management, load shedding if necessary</div>
                      </div>
                      <div className="p-3 border rounded-lg">
                        <div className="font-medium text-sm">Regional Failover</div>
                        <div className="text-xs text-muted-foreground">Redirect traffic to healthy regions, activate disaster recovery protocols</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}