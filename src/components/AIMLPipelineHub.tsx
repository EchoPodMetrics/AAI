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
  Brain,
  Cpu,
  Database,
  TrendingUp,
  Target,
  Zap,
  Activity,
  BarChart3,
  Settings,
  Play,
  Pause,
  RotateCcw,
  Eye,
  GitBranch,
  Clock,
  CheckCircle,
  AlertTriangle,
  Sparkles,
  LineChart,
  PieChart,
  Code
} from 'lucide-react';

interface MLModel {
  id: string;
  name: string;
  type: 'matching' | 'recommendation' | 'moderation' | 'personalization';
  status: 'training' | 'deployed' | 'testing' | 'retired';
  version: string;
  accuracy: number;
  performance: number;
  lastTrained: string;
  trainingData: number;
  predictions: number;
}

interface ExperimentResult {
  id: string;
  name: string;
  model: string;
  status: 'running' | 'completed' | 'failed';
  startDate: string;
  endDate?: string;
  participants: number;
  conversionRate: number;
  confidenceLevel: number;
  winner?: 'control' | 'variant';
}

interface DataPipeline {
  id: string;
  name: string;
  type: 'ingestion' | 'processing' | 'training' | 'inference';
  status: 'running' | 'stopped' | 'error' | 'scheduled';
  lastRun: string;
  nextRun?: string;
  recordsProcessed: number;
  successRate: number;
}

export const AIMLPipelineHub: React.FC = () => {
  const [selectedModelType, setSelectedModelType] = useState('all');
  const { toast } = useToast();

  // Mock data
  const mlModels: MLModel[] = [
    {
      id: '1',
      name: 'Smart Matching Algorithm v3.2',
      type: 'matching',
      status: 'deployed',
      version: '3.2.1',
      accuracy: 94.5,
      performance: 89.2,
      lastTrained: '2024-01-14T10:30:00Z',
      trainingData: 2450000,
      predictions: 1250000
    },
    {
      id: '2',
      name: 'Content Moderation AI',
      type: 'moderation',
      status: 'deployed',
      version: '2.1.0',
      accuracy: 97.8,
      performance: 92.4,
      lastTrained: '2024-01-13T15:45:00Z',
      trainingData: 890000,
      predictions: 567000
    },
    {
      id: '3',
      name: 'Personalization Engine',
      type: 'personalization',
      status: 'testing',
      version: '4.0.0-beta',
      accuracy: 91.2,
      performance: 87.6,
      lastTrained: '2024-01-15T08:20:00Z',
      trainingData: 1890000,
      predictions: 0
    },
    {
      id: '4',
      name: 'Advanced Recommendations',
      type: 'recommendation',
      status: 'training',
      version: '1.5.0',
      accuracy: 0,
      performance: 0,
      lastTrained: '2024-01-15T12:00:00Z',
      trainingData: 3200000,
      predictions: 0
    }
  ];

  const experiments: ExperimentResult[] = [
    {
      id: '1',
      name: 'Matching Algorithm A/B Test',
      model: 'Smart Matching v3.2 vs v4.0',
      status: 'running',
      startDate: '2024-01-10T00:00:00Z',
      participants: 5000,
      conversionRate: 23.4,
      confidenceLevel: 87.5
    },
    {
      id: '2',
      name: 'Personalization Feature Test',
      model: 'Personalization Engine v4.0',
      status: 'completed',
      startDate: '2024-01-01T00:00:00Z',
      endDate: '2024-01-08T00:00:00Z',
      participants: 2500,
      conversionRate: 18.9,
      confidenceLevel: 95.2,
      winner: 'variant'
    },
    {
      id: '3',
      name: 'Content Filtering Optimization',
      model: 'Content Moderation AI v2.1',
      status: 'completed',
      startDate: '2023-12-20T00:00:00Z',
      endDate: '2023-12-27T00:00:00Z',
      participants: 10000,
      conversionRate: 31.2,
      confidenceLevel: 98.7,
      winner: 'variant'
    }
  ];

  const dataPipelines: DataPipeline[] = [
    {
      id: '1',
      name: 'User Behavior Data Ingestion',
      type: 'ingestion',
      status: 'running',
      lastRun: '2024-01-15T14:30:00Z',
      nextRun: '2024-01-15T15:00:00Z',
      recordsProcessed: 1250000,
      successRate: 99.8
    },
    {
      id: '2',
      name: 'Photo Analysis Pipeline',
      type: 'processing',
      status: 'running',
      lastRun: '2024-01-15T14:25:00Z',
      nextRun: '2024-01-15T14:55:00Z',
      recordsProcessed: 45600,
      successRate: 98.2
    },
    {
      id: '3',
      name: 'Model Training Pipeline',
      type: 'training',
      status: 'scheduled',
      lastRun: '2024-01-14T02:00:00Z',
      nextRun: '2024-01-16T02:00:00Z',
      recordsProcessed: 2890000,
      successRate: 96.5
    },
    {
      id: '4',
      name: 'Real-time Inference',
      type: 'inference',
      status: 'running',
      lastRun: '2024-01-15T14:35:00Z',
      recordsProcessed: 567890,
      successRate: 99.9
    }
  ];

  const handleDeployModel = (modelId: string) => {
    toast({
      title: "Model Deployment",
      description: "Model deployment has been initiated. This may take several minutes."
    });
  };

  const handleStartExperiment = () => {
    toast({
      title: "Experiment Started",
      description: "New A/B test experiment has been started successfully."
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'deployed': case 'running': case 'completed': return 'bg-green-100 text-green-800';
      case 'training': case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'testing': return 'bg-yellow-100 text-yellow-800';
      case 'retired': case 'stopped': return 'bg-gray-100 text-gray-800';
      case 'error': case 'failed': return 'bg-red-100 text-red-800';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  const getModelTypeColor = (type: string) => {
    switch (type) {
      case 'matching': return 'bg-pink-500 text-white';
      case 'recommendation': return 'bg-purple-500 text-white';
      case 'moderation': return 'bg-orange-500 text-white';
      case 'personalization': return 'bg-blue-500 text-white';
      default: return 'bg-secondary text-secondary-foreground';
    }
  };

  const getPipelineTypeIcon = (type: string) => {
    switch (type) {
      case 'ingestion': return <Database className="h-4 w-4" />;
      case 'processing': return <Cpu className="h-4 w-4" />;
      case 'training': return <Brain className="h-4 w-4" />;
      case 'inference': return <Zap className="h-4 w-4" />;
      default: return <Settings className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold mb-2">AI/ML Pipeline Hub</h1>
          <p className="text-muted-foreground">
            Manage machine learning models, experiments, and data pipelines
          </p>
        </div>
        <Button onClick={handleStartExperiment}>
          <Sparkles className="h-4 w-4 mr-2" />
          New Experiment
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Brain className="h-5 w-5 text-blue-500" />
              <div>
                <div className="text-2xl font-bold">{mlModels.length}</div>
                <div className="text-sm text-muted-foreground">ML Models</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Activity className="h-5 w-5 text-green-500" />
              <div>
                <div className="text-2xl font-bold">{mlModels.filter(m => m.status === 'deployed').length}</div>
                <div className="text-sm text-muted-foreground">Deployed</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <GitBranch className="h-5 w-5 text-purple-500" />
              <div>
                <div className="text-2xl font-bold">{experiments.filter(e => e.status === 'running').length}</div>
                <div className="text-sm text-muted-foreground">Active Tests</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <TrendingUp className="h-5 w-5 text-orange-500" />
              <div>
                <div className="text-2xl font-bold">94.2%</div>
                <div className="text-sm text-muted-foreground">Avg Accuracy</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="models" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="models">ML Models</TabsTrigger>
          <TabsTrigger value="experiments">A/B Testing</TabsTrigger>
          <TabsTrigger value="pipelines">Data Pipelines</TabsTrigger>
          <TabsTrigger value="monitoring">Model Monitoring</TabsTrigger>
        </TabsList>

        <TabsContent value="models" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Machine Learning Models</CardTitle>
              <CardDescription>
                Manage and deploy ML models for various platform features
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mlModels.map((model) => (
                  <div key={model.id} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between mb-3">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold">{model.name}</h3>
                          <Badge className={getModelTypeColor(model.type)}>
                            {model.type}
                          </Badge>
                          <Badge className={getStatusColor(model.status)}>
                            {model.status}
                          </Badge>
                          <span className="text-sm text-muted-foreground">v{model.version}</span>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          Last trained: {new Date(model.lastTrained).toLocaleString()}
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        {model.status === 'testing' && (
                          <Button size="sm" onClick={() => handleDeployModel(model.id)}>
                            <Play className="h-4 w-4 mr-1" />
                            Deploy
                          </Button>
                        )}
                        <Button size="sm" variant="outline">
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                      <div>
                        <div className="text-muted-foreground">Accuracy</div>
                        <div className="font-semibold">{model.accuracy}%</div>
                        {model.accuracy > 0 && (
                          <Progress value={model.accuracy} className="h-1 mt-1" />
                        )}
                      </div>
                      <div>
                        <div className="text-muted-foreground">Performance</div>
                        <div className="font-semibold">{model.performance}%</div>
                        {model.performance > 0 && (
                          <Progress value={model.performance} className="h-1 mt-1" />
                        )}
                      </div>
                      <div>
                        <div className="text-muted-foreground">Training Data</div>
                        <div className="font-semibold">{(model.trainingData / 1000000).toFixed(1)}M</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Predictions</div>
                        <div className="font-semibold">{(model.predictions / 1000).toFixed(0)}K</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Status</div>
                        <div className="font-semibold capitalize">{model.status}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="experiments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>A/B Testing Experiments</CardTitle>
              <CardDescription>
                Run controlled experiments to test model improvements
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {experiments.map((experiment) => (
                  <div key={experiment.id} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between mb-3">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <h3 className="font-semibold">{experiment.name}</h3>
                          <Badge className={getStatusColor(experiment.status)}>
                            {experiment.status}
                          </Badge>
                          {experiment.winner && (
                            <Badge className="bg-green-500 text-white">
                              Winner: {experiment.winner}
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {experiment.model}
                        </p>
                        <div className="text-sm text-muted-foreground">
                          Started: {new Date(experiment.startDate).toLocaleDateString()}
                          {experiment.endDate && (
                            <> • Ended: {new Date(experiment.endDate).toLocaleDateString()}</>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <div className="text-muted-foreground">Participants</div>
                        <div className="font-semibold">{experiment.participants.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Conversion Rate</div>
                        <div className="font-semibold">{experiment.conversionRate}%</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Confidence Level</div>
                        <div className="font-semibold">{experiment.confidenceLevel}%</div>
                        <Progress value={experiment.confidenceLevel} className="h-1 mt-1" />
                      </div>
                      <div>
                        <div className="text-muted-foreground">Status</div>
                        <div className="font-semibold capitalize">{experiment.status}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pipelines" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Data Pipelines</CardTitle>
              <CardDescription>
                Monitor data ingestion, processing, and model training pipelines
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {dataPipelines.map((pipeline) => (
                  <div key={pipeline.id} className="p-4 border rounded-lg">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <div className="flex items-center justify-center w-8 h-8 bg-secondary rounded-lg">
                          {getPipelineTypeIcon(pipeline.type)}
                        </div>
                        <div className="space-y-1">
                          <h3 className="font-semibold">{pipeline.name}</h3>
                          <div className="flex items-center space-x-2">
                            <Badge variant="outline" className="capitalize">
                              {pipeline.type}
                            </Badge>
                            <Badge className={getStatusColor(pipeline.status)}>
                              {pipeline.status}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <div className="text-muted-foreground">Records Processed</div>
                        <div className="font-semibold">{pipeline.recordsProcessed.toLocaleString()}</div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Success Rate</div>
                        <div className="font-semibold">{pipeline.successRate}%</div>
                        <Progress value={pipeline.successRate} className="h-1 mt-1" />
                      </div>
                      <div>
                        <div className="text-muted-foreground">Last Run</div>
                        <div className="font-semibold">
                          {new Date(pipeline.lastRun).toLocaleString()}
                        </div>
                      </div>
                      <div>
                        <div className="text-muted-foreground">Next Run</div>
                        <div className="font-semibold">
                          {pipeline.nextRun 
                            ? new Date(pipeline.nextRun).toLocaleString()
                            : 'Manual'
                          }
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="monitoring" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Target className="h-5 w-5 text-blue-500" />
                  <h3 className="font-semibold">Model Accuracy</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Smart Matching:</span>
                    <span className="font-semibold">94.5%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Content Moderation:</span>
                    <span className="font-semibold">97.8%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Personalization:</span>
                    <span className="font-semibold">91.2%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Clock className="h-5 w-5 text-green-500" />
                  <h3 className="font-semibold">Response Times</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Matching API:</span>
                    <span className="font-semibold">45ms</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Recommendation:</span>
                    <span className="font-semibold">23ms</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Content Analysis:</span>
                    <span className="font-semibold">156ms</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <BarChart3 className="h-5 w-5 text-purple-500" />
                  <h3 className="font-semibold">Prediction Volume</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Today:</span>
                    <span className="font-semibold">1.25M</span>
                  </div>
                  <div className="flex justify-between">
                    <span>This Week:</span>
                    <span className="font-semibold">8.7M</span>
                  </div>
                  <div className="flex justify-between">
                    <span>This Month:</span>
                    <span className="font-semibold">34.2M</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <AlertTriangle className="h-5 w-5 text-orange-500" />
                  <h3 className="font-semibold">Model Drift Detection</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Smart Matching:</span>
                    <span className="text-green-600 font-semibold">Stable</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Recommendations:</span>
                    <span className="text-yellow-600 font-semibold">Minor Drift</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Moderation:</span>
                    <span className="text-green-600 font-semibold">Stable</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <h3 className="font-semibold">Model Health</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Overall Score:</span>
                    <span className="text-green-600 font-semibold">98.2%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Error Rate:</span>
                    <span className="font-semibold">0.3%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Uptime:</span>
                    <span className="font-semibold">99.9%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Cpu className="h-5 w-5 text-pink-500" />
                  <h3 className="font-semibold">Resource Usage</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>GPU Utilization:</span>
                    <span className="font-semibold">67%</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Memory Usage:</span>
                    <span className="font-semibold">4.2GB</span>
                  </div>
                  <div className="flex justify-between">
                    <span>CPU Load:</span>
                    <span className="font-semibold">23%</span>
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