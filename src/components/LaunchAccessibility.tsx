import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Eye, 
  Ear, 
  Hand, 
  Brain, 
  Keyboard, 
  Volume2, 
  Contrast, 
  MousePointer,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  Scan,
  RefreshCw,
  Users,
  Zap,
  Monitor,
  Speaker,
  Mic,
  Settings,
  Shield,
  Globe
} from "lucide-react";

interface AccessibilityFeature {
  id: string;
  category: 'visual' | 'auditory' | 'motor' | 'cognitive' | 'speech' | 'assistive';
  name: string;
  description: string;
  status: 'implemented' | 'partial' | 'missing' | 'not_applicable';
  priority: 'critical' | 'high' | 'medium' | 'low';
  wcagLevel: 'A' | 'AA' | 'AAA';
  assistiveTech: string[];
  testingMethod: string;
  compliance: boolean;
}

interface AccessibilityStandard {
  name: string;
  version: string;
  level: string;
  compliance: number;
  status: 'compliant' | 'partial' | 'non_compliant';
  requirements: number;
  passed: number;
  failed: number;
  lastAudit: string;
}

interface AssistiveDevice {
  type: 'screen_reader' | 'voice_control' | 'eye_tracking' | 'switch_control' | 'braille_display' | 'hearing_aid' | 'magnifier';
  name: string;
  compatibility: 'full' | 'partial' | 'none' | 'untested';
  integration: string[];
  notes: string;
}

export function LaunchAccessibility() {
  const [features, setFeatures] = useState<AccessibilityFeature[]>([
    {
      id: 'screen-reader',
      category: 'visual',
      name: 'Screen Reader Support',
      description: 'Full compatibility with NVDA, JAWS, VoiceOver, and TalkBack',
      status: 'implemented',
      priority: 'critical',
      wcagLevel: 'A',
      assistiveTech: ['NVDA', 'JAWS', 'VoiceOver', 'TalkBack'],
      testingMethod: 'Manual testing with multiple screen readers',
      compliance: true
    },
    {
      id: 'keyboard-navigation',
      category: 'motor',
      name: 'Keyboard Navigation',
      description: 'Complete keyboard accessibility without mouse dependency',
      status: 'implemented',
      priority: 'critical',
      wcagLevel: 'A',
      assistiveTech: ['Switch controls', 'Mouth stick', 'Eye gaze'],
      testingMethod: 'Tab order testing and keyboard-only navigation',
      compliance: true
    },
    {
      id: 'voice-control',
      category: 'speech',
      name: 'Voice Control Integration',
      description: 'Dragon NaturallySpeaking and browser voice control support',
      status: 'partial',
      priority: 'high',
      wcagLevel: 'AA',
      assistiveTech: ['Dragon NaturallySpeaking', 'Voice Control (macOS)', 'Speech Recognition (Windows)'],
      testingMethod: 'Voice command testing across platforms',
      compliance: false
    },
    {
      id: 'high-contrast',
      category: 'visual',
      name: 'High Contrast Mode',
      description: 'Enhanced contrast ratios and custom color schemes',
      status: 'implemented',
      priority: 'high',
      wcagLevel: 'AA',
      assistiveTech: ['ZoomText', 'Windows Magnifier', 'macOS Zoom'],
      testingMethod: 'Contrast ratio analysis and visual testing',
      compliance: true
    },
    {
      id: 'captions-transcripts',
      category: 'auditory',
      name: 'Captions & Transcripts',
      description: 'Real-time captions for voice features and audio content',
      status: 'partial',
      priority: 'critical',
      wcagLevel: 'A',
      assistiveTech: ['Hearing aids with Bluetooth', 'Cochlear implants', 'Live Caption'],
      testingMethod: 'Accuracy testing with deaf and hard-of-hearing users',
      compliance: false
    },
    {
      id: 'sign-language',
      category: 'auditory',
      name: 'Sign Language Support',
      description: 'ASL interpretation for video content and customer support',
      status: 'missing',
      priority: 'medium',
      wcagLevel: 'AAA',
      assistiveTech: ['Video relay services', 'SignTime apps'],
      testingMethod: 'Testing with ASL interpreters and deaf community',
      compliance: false
    },
    {
      id: 'switch-control',
      category: 'motor',
      name: 'Switch Control Support',
      description: 'Single-switch and multi-switch device compatibility',
      status: 'partial',
      priority: 'high',
      wcagLevel: 'A',
      assistiveTech: ['Sip-and-puff switches', 'Head switches', 'Foot switches'],
      testingMethod: 'Testing with various switch devices',
      compliance: false
    },
    {
      id: 'cognitive-assistance',
      category: 'cognitive',
      name: 'Cognitive Assistance',
      description: 'Simple language, clear instructions, and reading assistance',
      status: 'implemented',
      priority: 'high',
      wcagLevel: 'AAA',
      assistiveTech: ['Read&Write', 'Grammarly', 'Voice Dream Reader'],
      testingMethod: 'Usability testing with cognitive disability consultants',
      compliance: true
    },
    {
      id: 'eye-tracking',
      category: 'motor',
      name: 'Eye Tracking Integration',
      description: 'Tobii Dynavox and other eye-gaze system compatibility',
      status: 'missing',
      priority: 'medium',
      wcagLevel: 'AA',
      assistiveTech: ['Tobii Dynavox', 'EyeMobile Plus', 'PCEye Mini'],
      testingMethod: 'Integration testing with eye-tracking devices',
      compliance: false
    },
    {
      id: 'braille-display',
      category: 'visual',
      name: 'Braille Display Support',
      description: 'Compatible with refreshable braille displays',
      status: 'implemented',
      priority: 'high',
      wcagLevel: 'A',
      assistiveTech: ['Focus Blue', 'BrailleNote Touch', 'Orbit Reader'],
      testingMethod: 'Testing with braille display users',
      compliance: true
    }
  ]);

  const [standards, setStandards] = useState<AccessibilityStandard[]>([
    {
      name: 'WCAG 2.1',
      version: '2.1',
      level: 'AA',
      compliance: 78,
      status: 'partial',
      requirements: 50,
      passed: 39,
      failed: 11,
      lastAudit: '2 weeks ago'
    },
    {
      name: 'ADA Section 508',
      version: '2018',
      level: 'Standard',
      compliance: 82,
      status: 'partial',
      requirements: 38,
      passed: 31,
      failed: 7,
      lastAudit: '2 weeks ago'
    },
    {
      name: 'EN 301 549',
      version: '3.2.1',
      level: 'European Standard',
      compliance: 75,
      status: 'partial',
      requirements: 42,
      passed: 32,
      failed: 10,
      lastAudit: '3 weeks ago'
    },
    {
      name: 'AODA',
      version: '2.0',
      level: 'AA',
      compliance: 80,
      status: 'partial',
      requirements: 35,
      passed: 28,
      failed: 7,
      lastAudit: '2 weeks ago'
    }
  ]);

  const [assistiveDevices, setAssistiveDevices] = useState<AssistiveDevice[]>([
    {
      type: 'screen_reader',
      name: 'NVDA',
      compatibility: 'full',
      integration: ['ARIA labels', 'Semantic HTML', 'Live regions'],
      notes: 'Fully tested and compatible'
    },
    {
      type: 'screen_reader',
      name: 'JAWS',
      compatibility: 'full',
      integration: ['ARIA labels', 'Semantic HTML', 'Virtual cursor'],
      notes: 'Compatible with latest version'
    },
    {
      type: 'voice_control',
      name: 'Dragon NaturallySpeaking',
      compatibility: 'partial',
      integration: ['Voice commands', 'Text input'],
      notes: 'Form filling needs improvement'
    },
    {
      type: 'eye_tracking',
      name: 'Tobii Dynavox',
      compatibility: 'none',
      integration: [],
      notes: 'Not yet implemented - planned for Q2'
    },
    {
      type: 'switch_control',
      name: 'Switch Control (iOS)',
      compatibility: 'partial',
      integration: ['Basic navigation', 'Button activation'],
      notes: 'Some complex interactions not yet supported'
    },
    {
      type: 'braille_display',
      name: 'Focus Blue',
      compatibility: 'full',
      integration: ['Braille output', 'Navigation keys'],
      notes: 'Fully compatible with screen readers'
    },
    {
      type: 'hearing_aid',
      name: 'Bluetooth Hearing Aids',
      compatibility: 'partial',
      integration: ['Audio streaming'],
      notes: 'Basic audio support, advanced features pending'
    },
    {
      type: 'magnifier',
      name: 'ZoomText',
      compatibility: 'full',
      integration: ['High contrast', 'Text enhancement'],
      notes: 'Fully compatible with magnification software'
    }
  ]);

  const [isAuditing, setIsAuditing] = useState(false);

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'visual':
        return <Eye className="w-5 h-5" />;
      case 'auditory':
        return <Ear className="w-5 h-5" />;
      case 'motor':
        return <Hand className="w-5 h-5" />;
      case 'cognitive':
        return <Brain className="w-5 h-5" />;
      case 'speech':
        return <Mic className="w-5 h-5" />;
      case 'assistive':
        return <Settings className="w-5 h-5" />;
      default:
        return <Users className="w-5 h-5" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'implemented':
      case 'compliant':
      case 'full':
        return <CheckCircle2 className="w-4 h-4 text-green-500" />;
      case 'partial':
        return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'missing':
      case 'non_compliant':
      case 'none':
        return <XCircle className="w-4 h-4 text-red-500" />;
      case 'untested':
        return <Scan className="w-4 h-4 text-gray-500" />;
      default:
        return <AlertTriangle className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'implemented':
      case 'compliant':
      case 'full':
        return 'bg-green-500/10 text-green-700 border-green-200';
      case 'partial':
        return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
      case 'missing':
      case 'non_compliant':
      case 'none':
        return 'bg-red-500/10 text-red-700 border-red-200';
      case 'untested':
        return 'bg-gray-500/10 text-gray-700 border-gray-200';
      default:
        return 'bg-blue-500/10 text-blue-700 border-blue-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'bg-red-500/10 text-red-700 border-red-200';
      case 'high':
        return 'bg-orange-500/10 text-orange-700 border-orange-200';
      case 'medium':
        return 'bg-yellow-500/10 text-yellow-700 border-yellow-200';
      case 'low':
        return 'bg-blue-500/10 text-blue-700 border-blue-200';
      default:
        return 'bg-gray-500/10 text-gray-700 border-gray-200';
    }
  };

  const runAccessibilityAudit = async () => {
    setIsAuditing(true);
    // Simulate audit process
    await new Promise(resolve => setTimeout(resolve, 3000));
    setIsAuditing(false);
  };

  const getOverallCompliance = () => {
    const totalFeatures = features.length;
    const implementedFeatures = features.filter(f => f.status === 'implemented').length;
    return Math.round((implementedFeatures / totalFeatures) * 100);
  };

  const getCriticalIssues = () => {
    return features.filter(f => f.priority === 'critical' && f.status !== 'implemented').length;
  };

  const getDeviceIcon = (type: string) => {
    switch (type) {
      case 'screen_reader':
        return <Volume2 className="w-4 h-4" />;
      case 'voice_control':
        return <Mic className="w-4 h-4" />;
      case 'eye_tracking':
        return <Eye className="w-4 h-4" />;
      case 'switch_control':
        return <MousePointer className="w-4 h-4" />;
      case 'braille_display':
        return <Keyboard className="w-4 h-4" />;
      case 'hearing_aid':
        return <Ear className="w-4 h-4" />;
      case 'magnifier':
        return <Monitor className="w-4 h-4" />;
      default:
        return <Settings className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-start">
        <div>
          <h2 className="text-2xl font-bold">Accessibility Compliance</h2>
          <p className="text-muted-foreground">
            Comprehensive accessibility features for users with disabilities and assistive technologies
          </p>
        </div>
        <Button 
          onClick={runAccessibilityAudit} 
          disabled={isAuditing}
          className="flex items-center gap-2"
        >
          <Scan className={`w-4 h-4 ${isAuditing ? 'animate-spin' : ''}`} />
          Run Audit
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
            <Shield className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getOverallCompliance()}%</div>
            <p className="text-xs text-muted-foreground">
              Overall accessibility compliance
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Issues</CardTitle>
            <AlertTriangle className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{getCriticalIssues()}</div>
            <p className="text-xs text-muted-foreground">
              High-priority accessibility gaps
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Assistive Devices</CardTitle>
            <Users className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {assistiveDevices.filter(d => d.compatibility === 'full').length}/{assistiveDevices.length}
            </div>
            <p className="text-xs text-muted-foreground">
              Fully compatible devices
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">WCAG Level</CardTitle>
            <Globe className="w-4 h-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">AA</div>
            <p className="text-xs text-muted-foreground">
              Current compliance level
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="features" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="features">Features</TabsTrigger>
          <TabsTrigger value="standards">Standards</TabsTrigger>
          <TabsTrigger value="devices">Assistive Devices</TabsTrigger>
          <TabsTrigger value="testing">Testing</TabsTrigger>
        </TabsList>

        <TabsContent value="features">
          <div className="space-y-4">
            {['visual', 'auditory', 'motor', 'cognitive', 'speech', 'assistive'].map(category => (
              <Card key={category}>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 capitalize">
                    {getCategoryIcon(category)}
                    {category} Accessibility
                  </CardTitle>
                  <CardDescription>
                    Features supporting users with {category} disabilities
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {features.filter(f => f.category === category).map(feature => (
                      <div key={feature.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-2">
                          <h4 className="font-medium">{feature.name}</h4>
                          <div className="flex items-center gap-2">
                            <Badge className={getPriorityColor(feature.priority)}>
                              {feature.priority}
                            </Badge>
                            <Badge className={getStatusColor(feature.status)}>
                              {getStatusIcon(feature.status)}
                              {feature.status}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{feature.description}</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <strong>WCAG Level:</strong> {feature.wcagLevel}
                          </div>
                          <div>
                            <strong>Compliance:</strong> {feature.compliance ? 'Yes' : 'No'}
                          </div>
                          <div className="md:col-span-2">
                            <strong>Assistive Technologies:</strong>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {feature.assistiveTech.map(tech => (
                                <Badge key={tech} variant="outline" className="text-xs">
                                  {tech}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <div className="md:col-span-2">
                            <strong>Testing Method:</strong> {feature.testingMethod}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="standards">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {standards.map(standard => (
              <Card key={standard.name}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <span>{standard.name} {standard.version}</span>
                    <Badge className={getStatusColor(standard.status)}>
                      {getStatusIcon(standard.status)}
                      {standard.compliance}%
                    </Badge>
                  </CardTitle>
                  <CardDescription>{standard.level}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Compliance Progress</span>
                      <span>{standard.passed}/{standard.requirements}</span>
                    </div>
                    <Progress value={standard.compliance} className="h-2" />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>Passed:</span>
                        <span className="font-medium text-green-600">{standard.passed}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Failed:</span>
                        <span className="font-medium text-red-600">{standard.failed}</span>
                      </div>
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span>Total:</span>
                        <span className="font-medium">{standard.requirements}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Last Audit:</span>
                        <span className="font-medium">{standard.lastAudit}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="devices">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {assistiveDevices.map(device => (
              <Card key={`${device.type}-${device.name}`}>
                <CardHeader>
                  <CardTitle className="flex justify-between items-center">
                    <div className="flex items-center gap-2">
                      {getDeviceIcon(device.type)}
                      <span>{device.name}</span>
                    </div>
                    <Badge className={getStatusColor(device.compatibility)}>
                      {getStatusIcon(device.compatibility)}
                      {device.compatibility}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div>
                    <strong className="text-sm">Integration Features:</strong>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {device.integration.map(feature => (
                        <Badge key={feature} variant="outline" className="text-xs">
                          {feature}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div className="pt-2 border-t">
                    <p className="text-sm text-muted-foreground">{device.notes}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="testing">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Accessibility Testing Checklist</CardTitle>
                <CardDescription>Essential testing procedures before launch</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-start gap-3 p-3 bg-green-500/10 border border-green-200 rounded-lg">
                    <CheckCircle2 className="w-5 h-5 text-green-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-green-800">Screen Reader Testing</h4>
                      <p className="text-sm text-green-700">
                        Comprehensive testing with NVDA, JAWS, VoiceOver, and TalkBack completed
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-yellow-500/10 border border-yellow-200 rounded-lg">
                    <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-yellow-800">Voice Control Testing</h4>
                      <p className="text-sm text-yellow-700">
                        Dragon NaturallySpeaking testing in progress. Form interactions need refinement.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-red-500/10 border border-red-200 rounded-lg">
                    <XCircle className="w-5 h-5 text-red-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-red-800">Real-time Captioning</h4>
                      <p className="text-sm text-red-700">
                        Live captions for voice features not yet implemented. Critical for deaf users.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-blue-500/10 border border-blue-200 rounded-lg">
                    <Scan className="w-5 h-5 text-blue-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-blue-800">User Testing Sessions</h4>
                      <p className="text-sm text-blue-700">
                        Schedule testing sessions with actual users who rely on assistive technologies.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-3 bg-purple-500/10 border border-purple-200 rounded-lg">
                    <Globe className="w-5 h-5 text-purple-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-purple-800">Legal Compliance Review</h4>
                      <p className="text-sm text-purple-700">
                        Final legal review for ADA, Section 508, and international accessibility standards.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recommended Testing Partners</CardTitle>
                <CardDescription>Organizations and consultants for accessibility validation</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 border rounded-lg">
                    <h4 className="font-medium">National Federation of the Blind (NFB)</h4>
                    <p className="text-sm text-muted-foreground">Screen reader and braille display testing</p>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <h4 className="font-medium">Hearing Loss Association of America (HLAA)</h4>
                    <p className="text-sm text-muted-foreground">Deaf and hard-of-hearing user testing</p>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <h4 className="font-medium">United Spinal Association</h4>
                    <p className="text-sm text-muted-foreground">Motor disability and assistive device testing</p>
                  </div>
                  <div className="p-3 border rounded-lg">
                    <h4 className="font-medium">Disability Rights Advocates</h4>
                    <p className="text-sm text-muted-foreground">Legal compliance and advocacy consultation</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}