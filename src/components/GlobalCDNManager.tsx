import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Globe, Zap, Shield, TrendingUp, Server, Activity, Clock, MapPin } from "lucide-react";

interface CDNNode {
  id: string;
  location: string;
  status: 'active' | 'degraded' | 'offline';
  latency: number;
  bandwidth: string;
  requests: number;
  cacheHitRate: number;
}

interface CDNMetrics {
  totalRequests: number;
  globalLatency: number;
  cacheHitRate: number;
  bandwidthSaved: string;
}

export function GlobalCDNManager() {
  const [cdnMetrics, setCdnMetrics] = useState<CDNMetrics>({
    totalRequests: 45600000,
    globalLatency: 89,
    cacheHitRate: 94.7,
    bandwidthSaved: "2.1 TB"
  });

  const [isOptimizing, setIsOptimizing] = useState(false);

  const cdnNodes: CDNNode[] = [
    { id: '1', location: 'North America (East)', status: 'active', latency: 45, bandwidth: '500 Gbps', requests: 12500000, cacheHitRate: 96.2 },
    { id: '2', location: 'North America (West)', status: 'active', latency: 52, bandwidth: '450 Gbps', requests: 10800000, cacheHitRate: 95.1 },
    { id: '3', location: 'Europe (London)', status: 'active', latency: 38, bandwidth: '600 Gbps', requests: 8900000, cacheHitRate: 97.3 },
    { id: '4', location: 'Europe (Frankfurt)', status: 'active', latency: 41, bandwidth: '550 Gbps', requests: 7200000, cacheHitRate: 94.8 },
    { id: '5', location: 'Asia Pacific (Tokyo)', status: 'active', latency: 67, bandwidth: '400 Gbps', requests: 3800000, cacheHitRate: 93.2 },
    { id: '6', location: 'Asia Pacific (Singapore)', status: 'degraded', latency: 89, bandwidth: '350 Gbps', requests: 2400000, cacheHitRate: 91.5 },
  ];

  const performanceOptimizations = [
    { name: 'Smart Caching', description: 'AI-powered cache optimization', enabled: true, impact: '+23% performance' },
    { name: 'Edge Computing', description: 'Process data at edge locations', enabled: true, impact: '+34% speed' },
    { name: 'Image Optimization', description: 'Real-time image compression', enabled: true, impact: '+45% bandwidth savings' },
    { name: 'Content Prefetching', description: 'Predictive content loading', enabled: false, impact: '+18% user experience' },
    { name: 'Dynamic Routing', description: 'Intelligent traffic routing', enabled: true, impact: '+28% reliability' },
    { name: 'Compression', description: 'Advanced content compression', enabled: true, impact: '+52% data reduction' },
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'degraded': return 'bg-yellow-500';
      case 'offline': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const optimizeCDN = async () => {
    setIsOptimizing(true);
    // Simulate optimization
    await new Promise(resolve => setTimeout(resolve, 3000));
    setCdnMetrics(prev => ({
      ...prev,
      globalLatency: prev.globalLatency - 15,
      cacheHitRate: Math.min(prev.cacheHitRate + 2.1, 99.9),
      bandwidthSaved: "2.8 TB"
    }));
    setIsOptimizing(false);
  };

  return (
    <div className="space-y-6">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
          Global CDN Command Center
        </h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Ultra-high performance content delivery network with global edge optimization and intelligent traffic routing
        </p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="border-0 bg-gradient-to-br from-blue-500/10 to-blue-600/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Global Requests</CardTitle>
            <Globe className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{cdnMetrics.totalRequests.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">+18.2% from last hour</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-green-500/10 to-green-600/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Global Latency</CardTitle>
            <Zap className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{cdnMetrics.globalLatency}ms</div>
            <p className="text-xs text-muted-foreground">-5ms from last hour</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-purple-500/10 to-purple-600/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cache Hit Rate</CardTitle>
            <Shield className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{cdnMetrics.cacheHitRate}%</div>
            <p className="text-xs text-muted-foreground">+1.2% from last hour</p>
          </CardContent>
        </Card>

        <Card className="border-0 bg-gradient-to-br from-orange-500/10 to-orange-600/10">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Bandwidth Saved</CardTitle>
            <TrendingUp className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{cdnMetrics.bandwidthSaved}</div>
            <p className="text-xs text-muted-foreground">Today's savings</p>
          </CardContent>
        </Card>
      </div>

      {/* Management Controls */}
      <div className="flex gap-4 justify-center">
        <Button onClick={optimizeCDN} disabled={isOptimizing} size="lg" className="bg-gradient-to-r from-primary to-secondary">
          {isOptimizing ? "Optimizing..." : "Optimize Global CDN"}
        </Button>
        <Button variant="outline" size="lg">
          Deploy New Edge Node
        </Button>
        <Button variant="outline" size="lg">
          Configure Routing
        </Button>
      </div>

      <Tabs defaultValue="nodes" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="nodes">Edge Nodes</TabsTrigger>
          <TabsTrigger value="optimization">Optimization</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="settings">Settings</TabsTrigger>
        </TabsList>

        <TabsContent value="nodes" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {cdnNodes.map((node) => (
              <Card key={node.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{node.location}</CardTitle>
                    <div className={`w-3 h-3 rounded-full ${getStatusColor(node.status)}`} />
                  </div>
                  <Badge variant={node.status === 'active' ? 'default' : 'secondary'}>
                    {node.status.toUpperCase()}
                  </Badge>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-3 w-3" />
                        <span className="text-muted-foreground">Latency</span>
                      </div>
                      <div className="font-medium">{node.latency}ms</div>
                    </div>
                    <div>
                      <div className="flex items-center gap-1">
                        <Activity className="h-3 w-3" />
                        <span className="text-muted-foreground">Bandwidth</span>
                      </div>
                      <div className="font-medium">{node.bandwidth}</div>
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span>Cache Hit Rate</span>
                      <span>{node.cacheHitRate}%</span>
                    </div>
                    <Progress value={node.cacheHitRate} className="h-2" />
                  </div>
                  <div className="text-sm">
                    <span className="text-muted-foreground">Requests: </span>
                    <span className="font-medium">{node.requests.toLocaleString()}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="optimization" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {performanceOptimizations.map((optimization, index) => (
              <Card key={index}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{optimization.name}</CardTitle>
                    <Badge variant={optimization.enabled ? "default" : "secondary"}>
                      {optimization.enabled ? "Enabled" : "Disabled"}
                    </Badge>
                  </div>
                  <CardDescription>{optimization.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-green-500">{optimization.impact}</span>
                    <Button variant="outline" size="sm">
                      {optimization.enabled ? "Configure" : "Enable"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Traffic Distribution</CardTitle>
                <CardDescription>Request distribution by region</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>North America</span>
                    <span>51.2%</span>
                  </div>
                  <Progress value={51.2} />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Europe</span>
                    <span>35.4%</span>
                  </div>
                  <Progress value={35.4} />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Asia Pacific</span>
                    <span>13.4%</span>
                  </div>
                  <Progress value={13.4} />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
                <CardDescription>Key performance indicators</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-2xl font-bold text-green-500">99.9%</div>
                    <div className="text-sm text-muted-foreground">Uptime</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-blue-500">2.1s</div>
                    <div className="text-sm text-muted-foreground">TTFB</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-purple-500">94.7%</div>
                    <div className="text-sm text-muted-foreground">Cache Hit</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-orange-500">8.2TB</div>
                    <div className="text-sm text-muted-foreground">Data Served</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>CDN Configuration</CardTitle>
              <CardDescription>Global content delivery settings</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button className="w-full">Configure SSL/TLS</Button>
              <Button className="w-full" variant="outline">Setup Custom Domains</Button>
              <Button className="w-full" variant="outline">Configure WAF Rules</Button>
              <Button className="w-full" variant="outline">Manage API Keys</Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}