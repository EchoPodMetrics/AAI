import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Database, 
  Globe, 
  Zap, 
  Shield, 
  Activity, 
  TrendingUp, 
  Server,
  HardDrive,
  Cpu,
  BarChart3,
  AlertTriangle,
  CheckCircle
} from "lucide-react";

interface DataCenter {
  id: string;
  name: string;
  region: string;
  status: 'active' | 'maintenance' | 'offline';
  dataVolume: string;
  throughput: string;
  latency: number;
  uptime: number;
  capacity: number;
  utilizationRate: number;
}

interface DataPipeline {
  id: string;
  name: string;
  source: string;
  destination: string;
  status: 'running' | 'paused' | 'error';
  throughput: string;
  processedRecords: number;
  errorRate: number;
  lastSync: string;
}

interface DataGovernanceMetric {
  name: string;
  value: string;
  status: 'compliant' | 'warning' | 'critical';
  description: string;
  target: string;
}

export function GlobalDataManagement() {
  const [totalDataVolume, setTotalDataVolume] = useState("847.3 TB");
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [globalThroughput, setGlobalThroughput] = useState("2.4 PB/day");

  const dataCenters: DataCenter[] = [
    {
      id: '1',
      name: 'AWS US-East-1',
      region: 'North America',
      status: 'active',
      dataVolume: '234.7 TB',
      throughput: '850 GB/h',
      latency: 12,
      uptime: 99.98,
      capacity: 500,
      utilizationRate: 78
    },
    {
      id: '2',
      name: 'AWS EU-West-1',
      region: 'Europe',
      status: 'active',
      dataVolume: '189.2 TB',
      throughput: '720 GB/h',
      latency: 18,
      uptime: 99.95,
      capacity: 400,
      utilizationRate: 82
    },
    {
      id: '3',
      name: 'AWS AP-Southeast-1',
      region: 'Asia Pacific',
      status: 'active',
      dataVolume: '156.8 TB',
      throughput: '620 GB/h',
      latency: 25,
      uptime: 99.92,
      capacity: 350,
      utilizationRate: 75
    },
    {
      id: '4',
      name: 'GCP US-Central-1',
      region: 'North America',
      status: 'maintenance',
      dataVolume: '134.5 TB',
      throughput: '0 GB/h',
      latency: 0,
      uptime: 99.88,
      capacity: 300,
      utilizationRate: 0
    },
    {
      id: '5',
      name: 'Azure East-US-2',
      region: 'North America',
      status: 'active',
      dataVolume: '132.1 TB',
      throughput: '580 GB/h',
      latency: 15,
      uptime: 99.94,
      capacity: 300,
      utilizationRate: 88
    }
  ];

  const dataPipelines: DataPipeline[] = [
    {
      id: '1',
      name: 'User Analytics Pipeline',
      source: 'Mobile Apps',
      destination: 'Data Warehouse',
      status: 'running',
      throughput: '2.4M events/min',
      processedRecords: 45600000,
      errorRate: 0.02,
      lastSync: '2 minutes ago'
    },
    {
      id: '2',
      name: 'Match Data Processing',
      source: 'Matching Engine',
      destination: 'ML Training Data',
      status: 'running',
      throughput: '890K records/min',
      processedRecords: 23400000,
      errorRate: 0.01,
      lastSync: '1 minute ago'
    },
    {
      id: '3',
      name: 'Payment Processing Stream',
      source: 'Payment Gateway',
      destination: 'Financial DB',
      status: 'running',
      throughput: '145K transactions/min',
      processedRecords: 8900000,
      errorRate: 0.001,
      lastSync: '30 seconds ago'
    },
    {
      id: '4',
      name: 'Content Moderation Feed',
      source: 'User Generated Content',
      destination: 'AI Moderation',
      status: 'error',
      throughput: '0 items/min',
      processedRecords: 12300000,
      errorRate: 15.2,
      lastSync: '12 minutes ago'
    },
    {
      id: '5',
      name: 'Real-time Messaging',
      source: 'Chat Services',
      destination: 'Message Archive',
      status: 'running',
      throughput: '3.2M messages/min',
      processedRecords: 156000000,
      errorRate: 0.005,
      lastSync: '10 seconds ago'
    }
  ];

  const governanceMetrics: DataGovernanceMetric[] = [
    { name: 'Data Quality Score', value: '96.4%', status: 'compliant', description: 'Overall data accuracy and completeness', target: '95%+' },
    { name: 'GDPR Compliance', value: '99.1%', status: 'compliant', description: 'EU data protection compliance rate', target: '100%' },
    { name: 'Data Retention Policy', value: '94.7%', status: 'compliant', description: 'Automated data lifecycle management', target: '95%+' },
    { name: 'Encryption Coverage', value: '100%', status: 'compliant', description: 'Data encryption at rest and in transit', target: '100%' },
    { name: 'Access Control Violations', value: '23', status: 'warning', description: 'Unauthorized access attempts blocked', target: '<10' },
    { name: 'Data Lineage Tracking', value: '87.3%', status: 'warning', description: 'End-to-end data flow visibility', target: '90%+' }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
      case 'running':
      case 'compliant': return 'bg-green-500';
      case 'maintenance':
      case 'paused':
      case 'warning': return 'bg-yellow-500';
      case 'offline':
      case 'error':
      case 'critical': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active':
      case 'running':
      case 'compliant': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'maintenance':
      case 'paused':
      case 'warning': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'offline':
      case 'error':
      case 'critical': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default: return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  const optimizeDataFlow = async () => {
    setIsOptimizing(true);
    // Simulate optimization
    await new Promise(resolve => setTimeout(resolve, 4000));
    setGlobalThroughput("3.1 PB/day");
    setTotalDataVolume("952.6 TB");
    setIsOptimizing(false);
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          Global Data Management System
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Enterprise-scale data orchestration with real-time processing, global distribution, and intelligent governance across all regions
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-0 bg-gradient-to-br from-blue-500/10 to-blue-600/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Global Data Volume</CardTitle>
            <Database className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalDataVolume}</div>
            <p className="text-xs text-muted-foreground">+12.3% from last month</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-green-500/10 to-green-600/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Daily Throughput</CardTitle>
            <Activity className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{globalThroughput}</div>
            <p className="text-xs text-muted-foreground">Peak performance</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-purple-500/10 to-purple-600/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Data Centers</CardTitle>
            <Globe className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {dataCenters.filter(dc => dc.status === 'active').length}
            </div>
            <p className="text-xs text-muted-foreground">of {dataCenters.length} total</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-orange-500/10 to-orange-600/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Data Quality</CardTitle>
            <Shield className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">96.4%</div>
            <p className="text-xs text-muted-foreground">Quality score</p>
          </CardContent>
        </Card>
      </div>

      {/* System Alerts */}
      <div className="space-y-4">
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription>
            <strong>Maintenance Alert:</strong> GCP US-Central-1 is undergoing scheduled maintenance. 
            Traffic automatically rerouted to backup centers.
          </AlertDescription>
        </Alert>
        
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Optimization Complete:</strong> Data compression algorithms updated. 
            Achieved 23% improvement in storage efficiency across all regions.
          </AlertDescription>
        </Alert>
      </div>

      {/* Control Panel */}
      <div className="flex gap-4 justify-center">
        <Button 
          onClick={optimizeDataFlow} 
          disabled={isOptimizing} 
          size="lg" 
          className="bg-gradient-to-r from-primary to-secondary"
        >
          {isOptimizing ? "Optimizing..." : "Optimize Data Flow"}
        </Button>
        <Button variant="outline" size="lg">
          Sync All Regions
        </Button>
        <Button variant="outline" size="lg">
          Generate Report
        </Button>
      </div>

      <Tabs defaultValue="centers" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="centers">Data Centers</TabsTrigger>
          <TabsTrigger value="pipelines">Data Pipelines</TabsTrigger>
          <TabsTrigger value="governance">Governance</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="centers" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {dataCenters.map((center) => (
              <Card key={center.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{center.name}</CardTitle>
                      <CardDescription>{center.region}</CardDescription>
                    </div>
                    {getStatusIcon(center.status)}
                  </div>
                  <Badge variant={center.status === 'active' ? 'default' : 'destructive'}>
                    {center.status.toUpperCase()}
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="flex items-center gap-1">
                        <HardDrive className="h-3 w-3" />
                        <span className="text-muted-foreground">Data Volume</span>
                      </div>
                      <div className="font-medium">{center.dataVolume}</div>
                    </div>
                    <div>
                      <div className="flex items-center gap-1">
                        <Zap className="h-3 w-3" />
                        <span className="text-muted-foreground">Throughput</span>
                      </div>
                      <div className="font-medium">{center.throughput}</div>
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Capacity Utilization</span>
                      <span>{center.utilizationRate}%</span>
                    </div>
                    <Progress value={center.utilizationRate} className="h-2" />
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-muted-foreground">Latency: </span>
                      <span className="font-medium">{center.latency}ms</span>
                    </div>
                    <div>
                      <span className="text-muted-foreground">Uptime: </span>
                      <span className="font-medium">{center.uptime}%</span>
                    </div>
                  </div>

                  <Button className="w-full" variant="outline">
                    Manage Center
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="pipelines" className="space-y-6">
          <div className="space-y-4">
            {dataPipelines.map((pipeline) => (
              <Card key={pipeline.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className={`w-3 h-3 rounded-full ${getStatusColor(pipeline.status)}`} />
                      <div>
                        <div className="font-medium text-lg">{pipeline.name}</div>
                        <div className="text-sm text-muted-foreground">
                          {pipeline.source} → {pipeline.destination}
                        </div>
                      </div>
                    </div>
                    
                    <Badge variant={pipeline.status === 'running' ? 'default' : 'destructive'}>
                      {pipeline.status.toUpperCase()}
                    </Badge>
                  </div>

                  <div className="grid grid-cols-4 gap-4 text-sm">
                    <div>
                      <div className="text-muted-foreground">Throughput</div>
                      <div className="font-medium">{pipeline.throughput}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Processed</div>
                      <div className="font-medium">{pipeline.processedRecords.toLocaleString()}</div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Error Rate</div>
                      <div className={`font-medium ${pipeline.errorRate > 5 ? 'text-red-500' : 'text-green-500'}`}>
                        {pipeline.errorRate}%
                      </div>
                    </div>
                    <div>
                      <div className="text-muted-foreground">Last Sync</div>
                      <div className="font-medium">{pipeline.lastSync}</div>
                    </div>
                  </div>

                  <div className="flex gap-2 mt-4">
                    <Button variant="outline" size="sm">
                      Monitor
                    </Button>
                    <Button variant="outline" size="sm">
                      Configure
                    </Button>
                    {pipeline.status === 'error' && (
                      <Button variant="destructive" size="sm">
                        Restart
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="governance" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {governanceMetrics.map((metric, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{metric.name}</CardTitle>
                    {getStatusIcon(metric.status)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold">{metric.value}</div>
                    <div className="text-sm text-muted-foreground mt-1">
                      Target: {metric.target}
                    </div>
                  </div>
                  
                  <p className="text-sm text-muted-foreground text-center">
                    {metric.description}
                  </p>
                  
                  <Badge 
                    variant={metric.status === 'compliant' ? 'default' : 'destructive'}
                    className="w-full justify-center"
                  >
                    {metric.status.toUpperCase()}
                  </Badge>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Data Processing Trends</CardTitle>
                <CardDescription>24-hour performance metrics</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-2xl font-bold text-green-500">847TB</div>
                    <div className="text-sm text-muted-foreground">Data Processed</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-blue-500">2.4PB</div>
                    <div className="text-sm text-muted-foreground">Daily Throughput</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-purple-500">99.97%</div>
                    <div className="text-sm text-muted-foreground">System Uptime</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-orange-500">0.03%</div>
                    <div className="text-sm text-muted-foreground">Error Rate</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Regional Distribution</CardTitle>
                <CardDescription>Data center performance by region</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>North America</span>
                    <span>45.2%</span>
                  </div>
                  <Progress value={45.2} />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Europe</span>
                    <span>32.8%</span>
                  </div>
                  <Progress value={32.8} />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Asia Pacific</span>
                    <span>22.0%</span>
                  </div>
                  <Progress value={22.0} />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}