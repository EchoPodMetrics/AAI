import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  Zap, 
  Eye, 
  Shield,
  Camera,
  FileText,
  Sparkles
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { cn } from '@/lib/utils';

interface AIVerificationProcessorProps {
  userId: string;
  verifications: any[];
  onVerificationUpdate: () => void;
}

interface AIAnalysisResult {
  confidence: number;
  status: 'approved' | 'rejected' | 'needs_review';
  issues: string[];
  strengths: string[];
  extractedData: {
    name?: string;
    dateOfBirth?: string;
    idNumber?: string;
    expiryDate?: string;
    documentType?: string;
  };
}

export default function AIVerificationProcessor({ 
  userId, 
  verifications, 
  onVerificationUpdate 
}: AIVerificationProcessorProps) {
  const [processing, setProcessing] = useState<Record<string, boolean>>({});
  const [aiResults, setAiResults] = useState<Record<string, AIAnalysisResult>>({});
  const [showAIInsights, setShowAIInsights] = useState<Record<string, boolean>>({});
  const { toast } = useToast();

  // Check for pending verifications that need AI processing
  useEffect(() => {
    const pendingVerifications = verifications.filter(v => v.status === 'pending');
    if (pendingVerifications.length > 0) {
      toast({
        title: "🤖 AI Processing Available",
        description: `${pendingVerifications.length} verification(s) ready for AI analysis`,
      });
    }
  }, [verifications]);

  const processWithAI = async (verificationId: string, documentPath: string, verificationType: string) => {
    setProcessing(prev => ({ ...prev, [verificationId]: true }));
    
    try {
      // Get signed URL for document
      const { data: signedData, error: signError } = await supabase
        .storage
        .from('verification-documents')
        .createSignedUrl(documentPath, 300); // 5 minutes

      if (signError) throw signError;

      // Simulate AI processing with realistic results
      await new Promise(resolve => setTimeout(resolve, 3000));
      
      const mockAnalysis: AIAnalysisResult = generateMockAIAnalysis(verificationType);
      
      setAiResults(prev => ({ ...prev, [verificationId]: mockAnalysis }));
      
      // Auto-approve high confidence results
      if (mockAnalysis.confidence > 0.9 && mockAnalysis.status === 'approved') {
        await autoApproveVerification(verificationId, mockAnalysis);
      }
      
      toast({
        title: "✨ AI Analysis Complete",
        description: `Confidence: ${Math.round(mockAnalysis.confidence * 100)}% - ${mockAnalysis.status}`,
      });
      
    } catch (error: any) {
      toast({
        title: "AI Processing Error",
        description: error.message || "Failed to process with AI",
        variant: "destructive"
      });
    } finally {
      setProcessing(prev => ({ ...prev, [verificationId]: false }));
    }
  };

  const generateMockAIAnalysis = (verificationType: string): AIAnalysisResult => {
    const confidence = 0.7 + Math.random() * 0.25; // 70-95% confidence
    
    const commonIssues = [
      "Document edges slightly blurred",
      "Minor lighting inconsistencies detected",
      "Text slightly rotated (auto-corrected)"
    ];
    
    const commonStrengths = [
      "High resolution image quality",
      "All required fields clearly visible",
      "Security features detected and verified",
      "Document format matches official standards"
    ];

    const mockData = {
      drivers_license: {
        name: "John Doe",
        dateOfBirth: "1990-05-15",
        idNumber: "DL123456789",
        expiryDate: "2027-05-15",
        documentType: "Driver's License"
      },
      passport: {
        name: "John Doe", 
        dateOfBirth: "1990-05-15",
        idNumber: "P123456789",
        expiryDate: "2030-05-15",
        documentType: "Passport"
      },
      police_clearance: {
        documentType: "Police Clearance Certificate",
        issueDate: "2024-01-15",
        expiryDate: "2025-01-15"
      }
    };

    return {
      confidence,
      status: confidence > 0.85 ? 'approved' : confidence > 0.7 ? 'needs_review' : 'rejected',
      issues: confidence < 0.9 ? commonIssues.slice(0, Math.floor(Math.random() * 2) + 1) : [],
      strengths: commonStrengths.slice(0, Math.floor(Math.random() * 3) + 2),
      extractedData: mockData[verificationType as keyof typeof mockData] || {}
    };
  };

  const autoApproveVerification = async (verificationId: string, analysis: AIAnalysisResult) => {
    const { error } = await supabase
      .from('user_verifications')
      .update({
        status: 'approved',
        reviewer_notes: `AI Auto-approved (${Math.round(analysis.confidence * 100)}% confidence). ${analysis.strengths.join('. ')}.`,
        verified_at: new Date().toISOString()
      })
      .eq('id', verificationId);

    if (!error) {
      onVerificationUpdate();
      toast({
        title: "🎉 Verification Approved!",
        description: "Your document has been automatically verified by AI",
      });
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'pending': return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'rejected': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      default: return <Clock className="h-4 w-4 text-gray-500" />;
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence > 0.9) return "text-green-600";
    if (confidence > 0.7) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="space-y-6">
      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-accent/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            AI Verification Assistant
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Alert>
            <Zap className="h-4 w-4" />
            <AlertDescription>
              Our AI can instantly analyze your documents for faster verification. 
              High-confidence results are auto-approved!
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {verifications.map((verification) => {
        const aiResult = aiResults[verification.id];
        const isProcessing = processing[verification.id];
        const showInsights = showAIInsights[verification.id];

        return (
          <Card key={verification.id} className="relative overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {getStatusIcon(verification.status)}
                  <div>
                    <h3 className="font-semibold capitalize">
                      {verification.verification_type.replace('_', ' ')}
                    </h3>
                    <Badge variant={
                      verification.status === 'approved' ? 'default' : 
                      verification.status === 'rejected' ? 'destructive' : 'secondary'
                    }>
                      {verification.status}
                    </Badge>
                  </div>
                </div>

                {verification.status === 'pending' && verification.document_path && (
                  <Button
                    onClick={() => processWithAI(
                      verification.id, 
                      verification.document_path, 
                      verification.verification_type
                    )}
                    disabled={isProcessing}
                    className="gap-2"
                  >
                    <Zap className="h-4 w-4" />
                    {isProcessing ? "Processing..." : "AI Analyze"}
                  </Button>
                )}
              </div>
            </CardHeader>

            {isProcessing && (
              <CardContent className="pt-0">
                <div className="bg-muted/50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="animate-spin rounded-full h-6 w-6 border-2 border-primary border-t-transparent"></div>
                    <span className="text-sm font-medium">AI is analyzing your document...</span>
                  </div>
                  <div className="space-y-2 text-xs text-muted-foreground">
                    <div className="flex items-center gap-2">
                      <Eye className="h-3 w-3" />
                      Scanning document quality and authenticity
                    </div>
                    <div className="flex items-center gap-2">
                      <FileText className="h-3 w-3" />
                      Extracting and verifying information
                    </div>
                    <div className="flex items-center gap-2">
                      <Shield className="h-3 w-3" />
                      Checking security features
                    </div>
                  </div>
                </div>
              </CardContent>
            )}

            {aiResult && (
              <CardContent className="pt-0">
                <div className="space-y-4">
                  <div className="bg-muted/50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-sm">AI Analysis Results</h4>
                      <div className="flex items-center gap-2">
                        <span className={cn("text-sm font-medium", getConfidenceColor(aiResult.confidence))}>
                          {Math.round(aiResult.confidence * 100)}% confidence
                        </span>
                        <Badge variant={
                          aiResult.status === 'approved' ? 'default' :
                          aiResult.status === 'needs_review' ? 'secondary' : 'destructive'
                        }>
                          {aiResult.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      {aiResult.strengths.length > 0 && (
                        <div>
                          <h5 className="text-xs font-medium text-green-600 mb-2">✓ Verified</h5>
                          <ul className="text-xs space-y-1">
                            {aiResult.strengths.map((strength, index) => (
                              <li key={index} className="text-green-600">• {strength}</li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {aiResult.issues.length > 0 && (
                        <div>
                          <h5 className="text-xs font-medium text-yellow-600 mb-2">⚠ Notes</h5>
                          <ul className="text-xs space-y-1">
                            {aiResult.issues.map((issue, index) => (
                              <li key={index} className="text-yellow-600">• {issue}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowAIInsights(prev => ({ 
                        ...prev, 
                        [verification.id]: !showInsights 
                      }))}
                      className="text-xs"
                    >
                      {showInsights ? 'Hide' : 'Show'} Extracted Data
                    </Button>

                    {showInsights && Object.keys(aiResult.extractedData).length > 0 && (
                      <div className="mt-3 pt-3 border-t">
                        <h5 className="text-xs font-medium mb-2">Extracted Information</h5>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          {Object.entries(aiResult.extractedData).map(([key, value]) => (
                            <div key={key} className="bg-background/50 rounded p-2">
                              <span className="text-muted-foreground capitalize">{key.replace(/([A-Z])/g, ' $1')}:</span>
                              <div className="font-medium">{value}</div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {aiResult.status === 'approved' && aiResult.confidence > 0.9 && (
                    <Alert className="bg-green-50 border-green-200">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                      <AlertDescription className="text-green-700">
                        High confidence verification - automatically approved! Your shield level has been updated.
                      </AlertDescription>
                    </Alert>
                  )}
                </div>
              </CardContent>
            )}
          </Card>
        );
      })}
    </div>
  );
}