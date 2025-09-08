import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { 
  Server, 
  Zap, 
  Shield, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle, 
  Activity,
  Globe,
  Cpu,
  HardDrive
} from "lucide-react";

interface ServerNode {
  id: string;
  name: string;
  region: string;
  status: 'healthy' | 'warning' | 'critical';
  cpu: number;
  memory: number;
  disk: number;
  connections: number;
  responseTime: number;
  load: number;
}

interface LoadBalancerRule {
  id: string;
  name: string;
  algorithm: string;
  enabled: boolean;
  priority: number;
  description: string;
}

export function AdvancedLoadBalancer() {
  const [systemLoad, setSystemLoad] = useState(67.3);
  const [activeConnections, setActiveConnections] = useState(142856);
  const [isAutoScaling, setIsAutoScaling] = useState(true);

  const serverNodes: ServerNode[] = [
    { id: '1', name: 'Web-01-US-East', region: 'US East', status: 'healthy', cpu: 45, memory: 62, disk: 34, connections: 23400, responseTime: 89, load: 0.67 },
    { id: '2', name: 'Web-02-US-East', region: 'US East', status: 'healthy', cpu: 52, memory: 58, disk: 41, connections: 21800, responseTime: 95, load: 0.71 },
    { id: '3', name: 'Web-01-US-West', region: 'US West', status: 'healthy', cpu: 38, memory: 51, disk: 29, connections: 19200, responseTime: 76, load: 0.54 },
    { id: '4', name: 'Web-02-US-West', region: 'US West', status: 'warning', cpu: 78, memory: 82, disk: 56, connections: 31600, responseTime: 134, load: 0.89 },
    { id: '5', name: 'Web-01-EU', region: 'Europe', status: 'healthy', cpu: 41, memory: 47, disk: 38, connections: 17900, responseTime: 82, load: 0.61 },
    { id: '6', name: 'Web-02-EU', region: 'Europe', status: 'healthy', cpu: 48, memory: 53, disk: 42, connections: 20100, responseTime: 91, load: 0.65 },
    { id: '7', name: 'Web-01-APAC', region: 'Asia Pacific', status: 'critical', cpu: 92, memory: 96, disk: 78, connections: 8700, responseTime: 298, load: 0.98 },
    { id: '8', name: 'Web-02-APAC', region: 'Asia Pacific', status: 'healthy', cpu: 33, memory: 39, disk: 31, connections: 12400, responseTime: 73, load: 0.48 },
  ];

  const loadBalancerRules: LoadBalancerRule[] = [
    { id: '1', name: 'Round Robin Primary', algorithm: 'Round Robin', enabled: true, priority: 1, description: 'Distribute requests evenly across healthy servers' },
    { id: '2', name: 'Least Connections', algorithm: 'Least Connections', enabled: true, priority: 2, description: 'Route to server with fewest active connections' },
    { id: '3', name: 'Weighted Response Time', algorithm: 'Weighted', enabled: true, priority: 3, description: 'Favor servers with faster response times' },
    { id: '4', name: 'Geographic Proximity', algorithm: 'Geo-based', enabled: true, priority: 4, description: 'Route users to nearest regional server' },
    { id: '5', name: 'Health-based Routing', algorithm: 'Health Check', enabled: true, priority: 5, description: 'Avoid overloaded or unhealthy servers' },
    { id: '6', name: 'Failover Backup', algorithm: 'Failover', enabled: false, priority: 6, description: 'Emergency routing for critical failures' },
  ];

  const autoScalingMetrics = [
    { name: 'CPU Threshold', current: 67, target: 70, unit: '%', status: 'normal' },
    { name: 'Memory Usage', current: 54, target: 80, unit: '%', status: 'normal' },
    { name: 'Response Time', current: 95, target: 200, unit: 'ms', status: 'normal' },
    { name: 'Queue Length', current: 12, target: 50, unit: 'requests', status: 'normal' },
    { name: 'Error Rate', current: 0.02, target: 1.0, unit: '%', status: 'normal' },
    { name: 'Throughput', current: 2340, target: 5000, unit: 'req/s', status: 'normal' },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'bg-green-500';
      case 'warning': return 'bg-yellow-500';
      case 'critical': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'warning': return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'critical': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default: return <Activity className="h-4 w-4 text-gray-500" />;
    }
  };

  const triggerAutoScale = () => {
    // Simulate auto-scaling trigger
    console.log('Auto-scaling triggered');
  };

  const rebalanceTraffic = () => {
    // Simulate traffic rebalancing
    console.log('Traffic rebalanced');
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          Advanced Load Balancer
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Intelligent traffic distribution with auto-scaling, health monitoring, and global server management
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-0 bg-gradient-to-br from-blue-500/10 to-blue-600/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Servers</CardTitle>
            <Server className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {serverNodes.filter(s => s.status === 'healthy').length}
            </div>
            <p className="text-xs text-muted-foreground">of {serverNodes.length} total</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-green-500/10 to-green-600/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Load</CardTitle>
            <Activity className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{systemLoad}%</div>
            <p className="text-xs text-muted-foreground">Optimal range</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-purple-500/10 to-purple-600/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Connections</CardTitle>
            <Globe className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activeConnections.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Active connections</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-orange-500/10 to-orange-600/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Response Time</CardTitle>
            <Zap className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">95ms</div>
            <p className="text-xs text-muted-foreground">Average response</p>
          </CardContent>
        </Card>
      </div>

      {/* Control Panel */}
      <div className="flex gap-4 justify-center items-center">
        <Button onClick={rebalanceTraffic} size="lg" className="bg-gradient-to-r from-primary to-secondary">
          Rebalance Traffic
        </Button>
        <Button onClick={triggerAutoScale} variant="outline" size="lg">
          Trigger Auto-Scale
        </Button>
        <div className="flex items-center gap-2">
          <Switch 
            checked={isAutoScaling} 
            onCheckedChange={setIsAutoScaling}
          />
          <span className="text-sm font-medium">Auto-Scaling</span>
        </div>
      </div>

      <Tabs defaultValue="servers" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="servers">Server Nodes</TabsTrigger>
          <TabsTrigger value="rules">Load Balancer Rules</TabsTrigger>
          <TabsTrigger value="scaling">Auto-Scaling</TabsTrigger>
          <TabsTrigger value="monitoring">Monitoring</TabsTrigger>
        </TabsList>

        <TabsContent value="servers" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {serverNodes.map((server) => (
              <Card key={server.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{server.name}</CardTitle>
                      <CardDescription>{server.region}</CardDescription>
                    </div>
                    {getStatusIcon(server.status)}
                  </div>
                  <Badge variant={server.status === 'healthy' ? 'default' : 'destructive'}>
                    {server.status.toUpperCase()}
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="flex items-center gap-1">
                        <Cpu className="h-3 w-3" />
                        <span className="text-muted-foreground">CPU</span>
                      </div>
                      <div className="font-medium">{server.cpu}%</div>
                      <Progress value={server.cpu} className="h-1 mt-1" />
                    </div>
                    <div>
                      <div className="flex items-center gap-1">
                        <HardDrive className="h-3 w-3" />
                        <span className="text-muted-foreground">Memory</span>
                      </div>
                      <div className="font-medium">{server.memory}%</div>
                      <Progress value={server.memory} className="h-1 mt-1" />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Connections</span>
                      <span className="font-medium">{server.connections.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Response Time</span>
                      <span className="font-medium">{server.responseTime}ms</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Load Average</span>
                      <span className="font-medium">{server.load}</span>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="flex-1">
                      Details
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      Restart
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="rules" className="space-y-6">
          <div className="space-y-4">
            {loadBalancerRules.map((rule) => (
              <Card key={rule.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="text-2xl font-bold text-muted-foreground">
                        {rule.priority}
                      </div>
                      <div>
                        <div className="font-medium text-lg">{rule.name}</div>
                        <div className="text-sm text-muted-foreground">{rule.description}</div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <Badge variant="outline">{rule.algorithm}</Badge>
                      <Switch checked={rule.enabled} />
                      <Button variant="outline" size="sm">
                        Configure
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="scaling" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {autoScalingMetrics.map((metric, index) => (
              <Card key={index}>
                <CardHeader>
                  <CardTitle className="text-lg">{metric.name}</CardTitle>
                  <Badge variant={metric.status === 'normal' ? 'default' : 'destructive'}>
                    {metric.status.toUpperCase()}
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="text-center">
                    <div className="text-3xl font-bold">
                      {metric.current}{metric.unit}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Target: {metric.target}{metric.unit}
                    </div>
                  </div>
                  
                  <Progress 
                    value={(metric.current / metric.target) * 100} 
                    className="h-2"
                  />
                  
                  <div className="text-xs text-center text-muted-foreground">
                    {metric.current < metric.target * 0.7 ? 'Scale Down Ready' :
                     metric.current > metric.target * 0.9 ? 'Scale Up Triggered' :
                     'Normal Operating Range'}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Real-Time Metrics</CardTitle>
                <CardDescription>Live system performance</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-2xl font-bold text-green-500">99.97%</div>
                    <div className="text-sm text-muted-foreground">Uptime</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-blue-500">2.1M</div>
                    <div className="text-sm text-muted-foreground">Requests/hour</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-purple-500">0.02%</div>
                    <div className="text-sm text-muted-foreground">Error Rate</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-orange-500">4.2GB</div>
                    <div className="text-sm text-muted-foreground">Bandwidth/min</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Health Checks</CardTitle>
                <CardDescription>Server health monitoring</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Healthy Servers</span>
                    <span className="text-green-500 font-medium">6/8</span>
                  </div>
                  <Progress value={75} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Warning Servers</span>
                    <span className="text-yellow-500 font-medium">1/8</span>
                  </div>
                  <Progress value={12.5} className="h-2" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Critical Servers</span>
                    <span className="text-red-500 font-medium">1/8</span>
                  </div>
                  <Progress value={12.5} className="h-2" />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}