import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { 
  Brain, 
  Heart, 
  Shield, 
  AlertTriangle, 
  CheckCircle,
  BookOpen,
  Target,
  Users,
  MessageCircle,
  TrendingUp,
  Lightbulb,
  Star,
  Flag
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

interface QuestionSuggestion {
  question: string;
  explanation: string;
  healthyResponse: string;
  redFlags: string;
}

interface ResponseAnalysis {
  emotionalIntelligence: string;
  attachmentStyle: string;
  communicationPattern: string;
  overallAssessment: string;
}

interface RedFlagAnalysis {
  redFlags: string[];
  greenFlags: string[];
  safetyRecommendations: string[];
  overallAssessment: string;
}

interface EducationalContent {
  overview: string;
  keyPoints: string[];
  practicalTips: string[];
}

export default function RelationshipIntelligenceHub() {
  const [activeTab, setActiveTab] = useState('questions');
  const [currentStage, setCurrentStage] = useState<'getting_to_know' | 'building_trust' | 'deepening_connection' | 'assessing_compatibility'>('getting_to_know');
  const [partnerResponse, setPartnerResponse] = useState('');
  const [conversationText, setConversationText] = useState('');
  
  const [questionSuggestions, setQuestionSuggestions] = useState<QuestionSuggestion[]>([]);
  const [responseAnalysis, setResponseAnalysis] = useState<ResponseAnalysis | null>(null);
  const [redFlagAnalysis, setRedFlagAnalysis] = useState<RedFlagAnalysis | null>(null);
  const [educationalContent, setEducationalContent] = useState<EducationalContent | null>(null);
  const [compatibilityScore, setCompatibilityScore] = useState<number | null>(null);
  
  const [loading, setLoading] = useState(false);
  
  const { user } = useAuth();
  const { toast } = useToast();

  const stages = [
    { value: 'getting_to_know', label: 'Getting to Know', description: 'Early dating and connection building' },
    { value: 'building_trust', label: 'Building Trust', description: 'Developing deeper trust and vulnerability' },
    { value: 'deepening_connection', label: 'Deepening Connection', description: 'Exploring values and compatibility' },
    { value: 'assessing_compatibility', label: 'Assessing Compatibility', description: 'Evaluating long-term potential' }
  ];

  const getMeaningfulQuestions = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('relationship-intelligence', {
        body: {
          type: 'suggest_questions',
          context: {
            currentStage,
            userId: user.id,
            conversationHistory: []
          }
        }
      });

      if (error) throw error;

      setQuestionSuggestions(data.questions || []);
      toast({
        title: "Questions Generated!",
        description: "Meaningful conversation questions based on relationship psychology",
      });
    } catch (error) {
      console.error('Error getting questions:', error);
      toast({
        title: "Generation Failed",
        description: "Failed to generate questions",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const analyzeResponse = async () => {
    if (!partnerResponse.trim() || !user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('relationship-intelligence', {
        body: {
          type: 'analyze_response',
          context: {
            currentStage,
            partnerResponse,
            userId: user.id
          }
        }
      });

      if (error) throw error;

      setResponseAnalysis(data.responseAnalysis);
      toast({
        title: "Analysis Complete!",
        description: "Response analyzed for relationship indicators",
      });
    } catch (error) {
      console.error('Error analyzing response:', error);
      toast({
        title: "Analysis Failed",
        description: "Failed to analyze response",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const detectRedFlags = async () => {
    if (!conversationText.trim() || !user) return;

    setLoading(true);
    try {
      const mockHistory = conversationText.split('\n').map((line, index) => ({
        sender_id: index % 2 === 0 ? user.id : 'other',
        content: line.trim()
      })).filter(msg => msg.content);

      const { data, error } = await supabase.functions.invoke('relationship-intelligence', {
        body: {
          type: 'detect_red_flags',
          context: {
            currentStage,
            conversationHistory: mockHistory,
            userId: user.id
          }
        }
      });

      if (error) throw error;

      setRedFlagAnalysis(data);
      toast({
        title: "Safety Analysis Complete!",
        description: "Conversation analyzed for relationship safety indicators",
      });
    } catch (error) {
      console.error('Error detecting red flags:', error);
      toast({
        title: "Analysis Failed",
        description: "Failed to analyze conversation safety",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getEducation = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('relationship-intelligence', {
        body: {
          type: 'relationship_education',
          context: {
            currentStage,
            userId: user.id
          }
        }
      });

      if (error) throw error;

      setEducationalContent(data.educationalContent);
      toast({
        title: "Education Loaded!",
        description: "Relationship psychology insights for your current stage",
      });
    } catch (error) {
      console.error('Error getting education:', error);
      toast({
        title: "Load Failed",
        description: "Failed to load educational content",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const assessCompatibility = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const mockHistory = conversationText.split('\n').map((line, index) => ({
        sender_id: index % 2 === 0 ? user.id : 'other',
        content: line.trim()
      })).filter(msg => msg.content);

      const { data, error } = await supabase.functions.invoke('relationship-intelligence', {
        body: {
          type: 'compatibility_assessment',
          context: {
            currentStage,
            conversationHistory: mockHistory,
            userId: user.id
          }
        }
      });

      if (error) throw error;

      setCompatibilityScore(data.compatibilityScore);
      toast({
        title: "Compatibility Assessed!",
        description: `Compatibility score: ${data.compatibilityScore}/10`,
      });
    } catch (error) {
      console.error('Error assessing compatibility:', error);
      toast({
        title: "Assessment Failed",
        description: "Failed to assess compatibility",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied!",
      description: "Question copied to clipboard",
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-4">
          Relationship Intelligence
        </h1>
        <p className="text-muted-foreground text-lg max-w-3xl mx-auto">
          AI-powered relationship guidance based on psychology research. Learn what questions to ask, 
          identify healthy patterns, and recognize red flags for building meaningful connections.
        </p>
      </div>

      {/* Stage Selector */}
      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5 text-primary" />
            Current Relationship Stage
          </CardTitle>
          <CardDescription>Select your current dating stage for personalized guidance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
            {stages.map((stage) => (
              <Button
                key={stage.value}
                variant={currentStage === stage.value ? "default" : "outline"}
                onClick={() => setCurrentStage(stage.value as any)}
                className="h-auto p-4 flex flex-col items-start"
              >
                <div className="font-medium text-sm">{stage.label}</div>
                <div className="text-xs text-muted-foreground text-left">{stage.description}</div>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="questions" className="flex items-center gap-2">
            <MessageCircle className="w-4 h-4" />
            Questions
          </TabsTrigger>
          <TabsTrigger value="analyze" className="flex items-center gap-2">
            <Brain className="w-4 h-4" />
            Analyze
          </TabsTrigger>
          <TabsTrigger value="safety" className="flex items-center gap-2">
            <Shield className="w-4 h-4" />
            Safety
          </TabsTrigger>
          <TabsTrigger value="education" className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            Education
          </TabsTrigger>
          <TabsTrigger value="compatibility" className="flex items-center gap-2">
            <Heart className="w-4 h-4" />
            Compatibility
          </TabsTrigger>
        </TabsList>

        {/* Meaningful Questions Tab */}
        <TabsContent value="questions">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageCircle className="w-5 h-5 text-primary" />
                  Psychology-Based Questions
                </CardTitle>
                <CardDescription>
                  Meaningful questions that reveal character, values, and relationship readiness
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button 
                  onClick={getMeaningfulQuestions}
                  disabled={loading}
                  className="w-full"
                >
                  {loading ? "Generating..." : "Get Meaningful Questions"}
                </Button>

                {questionSuggestions.map((q, index) => (
                  <Card key={index} className="p-4">
                    <div className="space-y-3">
                      <div className="flex items-start justify-between">
                        <h4 className="font-medium text-primary">{q.question}</h4>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => copyToClipboard(q.question)}
                        >
                          Copy
                        </Button>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div>
                          <Badge variant="secondary" className="mr-2">What it reveals</Badge>
                          <span className="text-muted-foreground">{q.explanation}</span>
                        </div>
                        
                        <div>
                          <Badge variant="default" className="mr-2">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Healthy response
                          </Badge>
                          <span className="text-muted-foreground">{q.healthyResponse}</span>
                        </div>
                        
                        <div>
                          <Badge variant="destructive" className="mr-2">
                            <AlertTriangle className="w-3 h-3 mr-1" />
                            Red flags
                          </Badge>
                          <span className="text-muted-foreground">{q.redFlags}</span>
                        </div>
                      </div>
                    </div>
                  </Card>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-primary" />
                  Psychology Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 bg-primary/5 rounded-lg">
                    <h4 className="font-medium text-sm mb-1">🧠 Research-Based</h4>
                    <p className="text-xs text-muted-foreground">
                      Questions based on Gottman's research and attachment theory
                    </p>
                  </div>
                  <div className="p-3 bg-primary/5 rounded-lg">
                    <h4 className="font-medium text-sm mb-1">💝 Build Connection</h4>
                    <p className="text-xs text-muted-foreground">
                      Designed to create emotional intimacy safely and gradually
                    </p>
                  </div>
                  <div className="p-3 bg-primary/5 rounded-lg">
                    <h4 className="font-medium text-sm mb-1">🚩 Identify Red Flags</h4>
                    <p className="text-xs text-muted-foreground">
                      Learn to recognize concerning patterns early
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Response Analysis Tab */}
        <TabsContent value="analyze">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-primary" />
                Response Analysis
              </CardTitle>
              <CardDescription>
                Analyze their responses for emotional intelligence and attachment patterns
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Their Response</label>
                <Textarea
                  value={partnerResponse}
                  onChange={(e) => setPartnerResponse(e.target.value)}
                  placeholder="Paste their response here to get psychological insights..."
                  className="min-h-[100px]"
                />
              </div>

              <Button 
                onClick={analyzeResponse}
                disabled={loading || !partnerResponse.trim()}
              >
                {loading ? "Analyzing..." : "Analyze Response"}
              </Button>

              {responseAnalysis && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="p-4">
                    <h4 className="font-medium mb-2 flex items-center gap-2">
                      <Brain className="w-4 h-4" />
                      Emotional Intelligence
                    </h4>
                    <p className="text-sm text-muted-foreground">{responseAnalysis.emotionalIntelligence}</p>
                  </Card>
                  
                  <Card className="p-4">
                    <h4 className="font-medium mb-2 flex items-center gap-2">
                      <Heart className="w-4 h-4" />
                      Attachment Style
                    </h4>
                    <p className="text-sm text-muted-foreground">{responseAnalysis.attachmentStyle}</p>
                  </Card>
                  
                  <Card className="p-4 md:col-span-2">
                    <h4 className="font-medium mb-2 flex items-center gap-2">
                      <MessageCircle className="w-4 h-4" />
                      Communication Pattern
                    </h4>
                    <p className="text-sm text-muted-foreground">{responseAnalysis.communicationPattern}</p>
                  </Card>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Safety Analysis Tab */}
        <TabsContent value="safety">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                Safety & Red Flag Detection
              </CardTitle>
              <CardDescription>
                Analyze conversations for concerning patterns and safety indicators
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Conversation History</label>
                <Textarea
                  value={conversationText}
                  onChange={(e) => setConversationText(e.target.value)}
                  placeholder="Paste your conversation here (one message per line)..."
                  className="min-h-[150px]"
                />
              </div>

              <Button 
                onClick={detectRedFlags}
                disabled={loading || !conversationText.trim()}
              >
                {loading ? "Analyzing..." : "Analyze for Red Flags"}
              </Button>

              {redFlagAnalysis && (
                <div className="space-y-4">
                  {redFlagAnalysis.redFlags.length > 0 && (
                    <Card className="p-4 border-destructive/20">
                      <h4 className="font-medium mb-2 flex items-center gap-2 text-destructive">
                        <Flag className="w-4 h-4" />
                        Red Flags Detected
                      </h4>
                      <div className="space-y-1">
                        {redFlagAnalysis.redFlags.map((flag, index) => (
                          <div key={index} className="text-sm text-muted-foreground">
                            • {flag}
                          </div>
                        ))}
                      </div>
                    </Card>
                  )}

                  {redFlagAnalysis.greenFlags.length > 0 && (
                    <Card className="p-4 border-primary/20">
                      <h4 className="font-medium mb-2 flex items-center gap-2 text-primary">
                        <CheckCircle className="w-4 h-4" />
                        Positive Indicators
                      </h4>
                      <div className="space-y-1">
                        {redFlagAnalysis.greenFlags.map((flag, index) => (
                          <div key={index} className="text-sm text-muted-foreground">
                            • {flag}
                          </div>
                        ))}
                      </div>
                    </Card>
                  )}

                  <Card className="p-4">
                    <h4 className="font-medium mb-2">Safety Recommendations</h4>
                    <div className="space-y-1">
                      {redFlagAnalysis.safetyRecommendations.map((rec, index) => (
                        <div key={index} className="text-sm text-muted-foreground">
                          • {rec}
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Education Tab */}
        <TabsContent value="education">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-primary" />
                Relationship Education
              </CardTitle>
              <CardDescription>
                Learn about healthy relationship patterns and psychology insights
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Button 
                onClick={getEducation}
                disabled={loading}
                className="w-full"
              >
                {loading ? "Loading..." : `Get Education for ${stages.find(s => s.value === currentStage)?.label} Stage`}
              </Button>

              {educationalContent && (
                <div className="space-y-4">
                  <Card className="p-4">
                    <h4 className="font-medium mb-2">Overview</h4>
                    <p className="text-sm text-muted-foreground">{educationalContent.overview}</p>
                  </Card>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Card className="p-4">
                      <h4 className="font-medium mb-2 flex items-center gap-2">
                        <Star className="w-4 h-4" />
                        Key Insights
                      </h4>
                      <div className="space-y-1">
                        {educationalContent.keyPoints.map((point, index) => (
                          <div key={index} className="text-sm text-muted-foreground">
                            • {point}
                          </div>
                        ))}
                      </div>
                    </Card>

                    <Card className="p-4">
                      <h4 className="font-medium mb-2 flex items-center gap-2">
                        <Target className="w-4 h-4" />
                        Practical Tips
                      </h4>
                      <div className="space-y-1">
                        {educationalContent.practicalTips.map((tip, index) => (
                          <div key={index} className="text-sm text-muted-foreground">
                            • {tip}
                          </div>
                        ))}
                      </div>
                    </Card>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Compatibility Assessment Tab */}
        <TabsContent value="compatibility">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-primary" />
                Compatibility Assessment
              </CardTitle>
              <CardDescription>
                Comprehensive relationship potential analysis based on your interactions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Conversation Data</label>
                <Textarea
                  value={conversationText}
                  onChange={(e) => setConversationText(e.target.value)}
                  placeholder="Share key conversations or insights about this person..."
                  className="min-h-[150px]"
                />
              </div>

              <Button 
                onClick={assessCompatibility}
                disabled={loading || !conversationText.trim()}
              >
                {loading ? "Assessing..." : "Assess Compatibility"}
              </Button>

              {compatibilityScore !== null && (
                <Card className="p-6 text-center">
                  <div className="space-y-4">
                    <div>
                      <h3 className="text-2xl font-bold text-primary">{compatibilityScore}/10</h3>
                      <p className="text-muted-foreground">Compatibility Score</p>
                    </div>
                    
                    <Progress value={compatibilityScore * 10} className="w-full" />
                    
                    <div className="text-sm text-muted-foreground">
                      {compatibilityScore >= 8 && "Excellent long-term potential"}
                      {compatibilityScore >= 6 && compatibilityScore < 8 && "Good compatibility with some areas to explore"}
                      {compatibilityScore >= 4 && compatibilityScore < 6 && "Moderate compatibility - proceed with awareness"}
                      {compatibilityScore < 4 && "Significant compatibility challenges identified"}
                    </div>
                  </div>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card className="mt-8 border-primary/20 bg-gradient-to-br from-background via-background/95 to-primary/5">
        <CardHeader className="text-center">
          <CardTitle className="flex items-center justify-center gap-2">
            <Users className="w-5 h-5 text-primary" />
            Research-Based Relationship Guidance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center text-sm">
            <div>
              <div className="font-medium mb-1">🧠 Psychology-Based</div>
              <div className="text-muted-foreground">Guidance based on Gottman, attachment theory, and EFT research</div>
            </div>
            <div>
              <div className="font-medium mb-1">🛡️ Safety First</div>
              <div className="text-muted-foreground">Early detection of concerning patterns and red flags</div>
            </div>
            <div>
              <div className="font-medium mb-1">💝 Build Healthy Love</div>
              <div className="text-muted-foreground">Learn to create secure, lasting relationships</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}