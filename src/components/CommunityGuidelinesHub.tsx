import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  Globe, 
  Lock, 
  FileText,
  Users,
  Scale,
  Eye
} from 'lucide-react';
import { toast } from 'sonner';

interface CommunityGuideline {
  id: string;
  title: string;
  description: string;
  category: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  examples: string[];
  consequences: string[];
}

interface ReportedContent {
  id: string;
  content_type: string;
  content_id: string;
  reported_by: string;
  reason: string;
  description: string;
  status: string;
  created_at: string;
}

export const CommunityGuidelinesHub = () => {
  const { user } = useAuth();
  const [reportContent, setReportContent] = useState({
    contentType: '',
    contentId: '',
    reason: '',
    description: ''
  });
  const [reports, setReports] = useState<ReportedContent[]>([]);
  const [loading, setLoading] = useState(false);

  const communityGuidelines: CommunityGuideline[] = [
    {
      id: '1',
      title: 'Respectful Communication',
      description: 'Treat all community members with respect and kindness',
      category: 'Communication',
      severity: 'high',
      examples: [
        'Use polite and considerate language',
        'Respect different opinions and perspectives',
        'Avoid aggressive or confrontational tone',
        'Be patient with others who may have different communication styles'
      ],
      consequences: [
        'Warning for minor violations',
        'Temporary message restrictions',
        'Account suspension for repeated violations',
        'Permanent ban for severe harassment'
      ]
    },
    {
      id: '2',
      title: 'No Harassment or Bullying',
      description: 'Harassment, bullying, stalking, or intimidation is strictly prohibited',
      category: 'Safety',
      severity: 'critical',
      examples: [
        'Sending unwanted messages after being blocked',
        'Making threats or intimidating statements',
        'Sharing personal information without consent',
        'Creating fake profiles to bypass blocks'
      ],
      consequences: [
        'Immediate account suspension',
        'Permanent ban from platform',
        'Report to law enforcement if applicable',
        'Legal action may be pursued'
      ]
    },
    {
      id: '3',
      title: 'Authentic Profiles',
      description: 'Profiles must represent real people with accurate information',
      category: 'Authenticity',
      severity: 'high',
      examples: [
        'Use recent, unfiltered photos of yourself',
        'Provide accurate age and location',
        'No impersonation of other people',
        'No fake or misleading information'
      ],
      consequences: [
        'Profile verification required',
        'Photo removal or replacement',
        'Account suspension pending verification',
        'Permanent ban for repeated violations'
      ]
    },
    {
      id: '4',
      title: 'Appropriate Content',
      description: 'All content must be appropriate for a dating platform',
      category: 'Content',
      severity: 'medium',
      examples: [
        'No explicit sexual content or nudity',
        'No violent or disturbing imagery',
        'No illegal activities or substances',
        'No spam or promotional content'
      ],
      consequences: [
        'Content removal',
        'Warning for first offense',
        'Temporary suspension for repeated violations',
        'Account termination for severe violations'
      ]
    },
    {
      id: '5',
      title: 'Age Requirements',
      description: 'All users must be at least 18 years old',
      category: 'Legal',
      severity: 'critical',
      examples: [
        'Provide accurate date of birth',
        'Complete age verification if requested',
        'No contact with minors',
        'Report suspected underage users immediately'
      ],
      consequences: [
        'Immediate account termination for underage users',
        'Ban from creating new accounts',
        'Report to authorities if applicable',
        'Legal action may be pursued'
      ]
    },
    {
      id: '6',
      title: 'Privacy and Consent',
      description: 'Respect privacy and obtain consent before sharing personal information',
      category: 'Privacy',
      severity: 'high',
      examples: [
        'Get permission before sharing photos or conversations',
        'Respect when someone declines to share contact info',
        'No sharing of private conversations publicly',
        'Report privacy violations immediately'
      ],
      consequences: [
        'Warning for minor violations',
        'Account suspension for serious breaches',
        'Permanent ban for repeated violations',
        'Legal action for severe privacy violations'
      ]
    }
  ];

  const fetchReports = async () => {
    if (!user) return;
    
    try {
      const { data, error } = await supabase
        .from('content_moderation_queue')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      // Convert to expected format
      const formattedReports = (data || []).map(item => ({
        id: item.id,
        content_type: item.content_type,
        content_id: item.content_id,
        reported_by: item.user_id,
        reason: item.violation_types?.join(', ') || 'General violation',
        description: item.content_text || 'No description',
        status: item.moderation_status,
        created_at: item.created_at
      }));
      setReports(formattedReports);
    } catch (error) {
      console.error('Error fetching reports:', error);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [user]);

  const handleSubmitReport = async () => {
    if (!user) {
      toast.error('Please sign in to submit reports');
      return;
    }

    if (!reportContent.contentType || !reportContent.reason) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setLoading(true);
      
      const { data, error } = await supabase.functions.invoke('content-moderation', {
        body: {
          contentType: reportContent.contentType,
          contentId: reportContent.contentId || `report-${Date.now()}`,
          userId: user.id,
          contentText: `Report: ${reportContent.reason} - ${reportContent.description}`
        }
      });

      if (error) throw error;

      toast.success('Report submitted successfully. Our team will review it shortly.');
      setReportContent({ contentType: '', contentId: '', reason: '', description: '' });
      fetchReports();
    } catch (error) {
      console.error('Error submitting report:', error);
      toast.error('Failed to submit report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const getSeverityBadge = (severity: string) => {
    const colors = {
      low: 'bg-blue-100 text-blue-800',
      medium: 'bg-yellow-100 text-yellow-800',
      high: 'bg-orange-100 text-orange-800',
      critical: 'bg-red-100 text-red-800'
    };

    return (
      <Badge className={colors[severity as keyof typeof colors]}>
        {severity.toUpperCase()}
      </Badge>
    );
  };

  const getStatusBadge = (status: string) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      review_needed: 'bg-blue-100 text-blue-800',
      flagged: 'bg-red-100 text-red-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-gray-100 text-gray-800'
    };

    return (
      <Badge className={colors[status as keyof typeof colors] || 'bg-gray-100 text-gray-800'}>
        {status.replace('_', ' ')}
      </Badge>
    );
  };

  return (
    <div className="container mx-auto py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Community Guidelines</h1>
        <p className="text-muted-foreground">
          Creating a safe, respectful, and authentic dating environment for everyone
        </p>
      </div>

      <Tabs defaultValue="guidelines" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="guidelines" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Community Guidelines
          </TabsTrigger>
          <TabsTrigger value="report" className="flex items-center gap-2">
            <AlertTriangle className="h-4 w-4" />
            Report Content
          </TabsTrigger>
          <TabsTrigger value="safety" className="flex items-center gap-2">
            <Shield className="h-4 w-4" />
            Safety Center
          </TabsTrigger>
        </TabsList>

        <TabsContent value="guidelines" className="space-y-6">
          <Alert>
            <Users className="h-4 w-4" />
            <AlertDescription>
              These guidelines help maintain a positive and safe environment for all users. 
              Violations may result in warnings, restrictions, or account termination.
            </AlertDescription>
          </Alert>

          <div className="grid gap-6">
            {communityGuidelines.map((guideline) => (
              <Card key={guideline.id} className="border border-border">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <CardTitle className="text-xl">{guideline.title}</CardTitle>
                      {getSeverityBadge(guideline.severity)}
                    </div>
                    <Badge variant="outline" className="capitalize">
                      {guideline.category}
                    </Badge>
                  </div>
                  <CardDescription className="text-base">
                    {guideline.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      What to do:
                    </h4>
                    <ul className="space-y-1">
                      {guideline.examples.map((example, index) => (
                        <li key={index} className="text-sm text-muted-foreground ml-6">
                          • {example}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
                      <Scale className="h-4 w-4 text-orange-500" />
                      Consequences:
                    </h4>
                    <ul className="space-y-1">
                      {guideline.consequences.map((consequence, index) => (
                        <li key={index} className="text-sm text-muted-foreground ml-6">
                          • {consequence}
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="report" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5" />
                  Report Inappropriate Content
                </CardTitle>
                <CardDescription>
                  Help us maintain a safe community by reporting violations
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="content-type">Content Type</Label>
                  <select
                    id="content-type"
                    value={reportContent.contentType}
                    onChange={(e) => setReportContent(prev => ({ ...prev, contentType: e.target.value }))}
                    className="w-full mt-2 p-2 border border-border rounded-md bg-background text-foreground"
                  >
                    <option value="">Select content type</option>
                    <option value="profile">Profile</option>
                    <option value="message">Message</option>
                    <option value="photo">Photo</option>
                    <option value="behavior">User Behavior</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="content-id">Content ID (if known)</Label>
                  <Input
                    id="content-id"
                    value={reportContent.contentId}
                    onChange={(e) => setReportContent(prev => ({ ...prev, contentId: e.target.value }))}
                    placeholder="Optional: specific content ID"
                    className="mt-2"
                  />
                </div>

                <div>
                  <Label htmlFor="reason">Reason for Report</Label>
                  <select
                    id="reason"
                    value={reportContent.reason}
                    onChange={(e) => setReportContent(prev => ({ ...prev, reason: e.target.value }))}
                    className="w-full mt-2 p-2 border border-border rounded-md bg-background text-foreground"
                  >
                    <option value="">Select reason</option>
                    <option value="harassment">Harassment or Bullying</option>
                    <option value="fake_profile">Fake Profile</option>
                    <option value="inappropriate_content">Inappropriate Content</option>
                    <option value="spam">Spam or Promotional Content</option>
                    <option value="underage">Suspected Underage User</option>
                    <option value="privacy_violation">Privacy Violation</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={reportContent.description}
                    onChange={(e) => setReportContent(prev => ({ ...prev, description: e.target.value }))}
                    placeholder="Please provide details about the violation..."
                    className="mt-2"
                    rows={4}
                  />
                </div>

                <Alert>
                  <Eye className="h-4 w-4" />
                  <AlertDescription>
                    All reports are reviewed by our moderation team. False reports may result in account restrictions.
                  </AlertDescription>
                </Alert>

                <Button 
                  onClick={handleSubmitReport}
                  disabled={loading || !reportContent.contentType || !reportContent.reason}
                  className="w-full"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      Submitting Report...
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="h-4 w-4 mr-2" />
                      Submit Report
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Your Recent Reports</CardTitle>
                <CardDescription>
                  Track the status of your submitted reports
                </CardDescription>
              </CardHeader>
              <CardContent>
                {reports.length === 0 ? (
                  <div className="text-center py-6">
                    <CheckCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No reports submitted</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {reports.slice(0, 5).map((report) => (
                      <div 
                        key={report.id}
                        className="p-3 border border-border rounded-lg space-y-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-medium capitalize">
                            {report.content_type} Report
                          </span>
                          {getStatusBadge(report.status)}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Reason: {report.reason}
                        </p>
                        <p className="text-xs text-muted-foreground">
                          Submitted: {new Date(report.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="safety" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Shield className="h-5 w-5" />
                  Safety Tips
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <h4 className="font-medium">Meeting in Person</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Meet in public places for first dates</li>
                    <li>• Tell friends about your plans</li>
                    <li>• Drive yourself or use your own transportation</li>
                    <li>• Trust your instincts</li>
                  </ul>
                </div>
                
                <div className="space-y-2">
                  <h4 className="font-medium">Online Safety</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Don't share personal information too quickly</li>
                    <li>• Use the in-app messaging initially</li>
                    <li>• Be cautious of requests for money</li>
                    <li>• Report suspicious behavior immediately</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lock className="h-5 w-5" />
                  Privacy Controls
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <h4 className="font-medium">Available Controls</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Block and report users</li>
                    <li>• Control who can see your profile</li>
                    <li>• Manage message settings</li>
                    <li>• Hide or show online status</li>
                  </ul>
                </div>
                
                <Button variant="outline" className="w-full">
                  <Lock className="h-4 w-4 mr-2" />
                  Privacy Settings
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Globe className="h-5 w-5" />
                  Emergency Resources
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <h4 className="font-medium">Important Numbers</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    <li>• Emergency: 911</li>
                    <li>• National Domestic Violence Hotline: 1-800-799-7233</li>
                    <li>• Crisis Text Line: Text HOME to 741741</li>
                    <li>• Suicide Prevention Hotline: 988</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Contact Support</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <p className="text-sm text-muted-foreground">
                  Our support team is available 24/7 to help with safety concerns.
                </p>
                <Button className="w-full">
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Contact Safety Team
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};