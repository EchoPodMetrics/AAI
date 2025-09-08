import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { VerificationStatusBadge } from "./VerificationStatusBadge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { useNavigate } from "react-router-dom";
import { Shield, FileCheck, Users, Award, Clock, CheckCircle, AlertTriangle, Lock, Star } from "lucide-react";

interface VerificationData {
  id: string;
  verification_type: string;
  status: string;
  verified_at?: string;
  expires_at?: string;
  created_at: string;
  is_mandatory?: boolean;
  shield_points?: number;
}

interface ShieldStatus {
  shield_level: number;
  mandatory_verification_complete: boolean;
  last_calculated_at: string;
}

export function SecurityVerificationHub() {
  const [verifications, setVerifications] = useState<VerificationData[]>([]);
  const [loading, setLoading] = useState(true);
  const [shieldStatus, setShieldStatus] = useState<ShieldStatus | null>(null);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchVerifications();
  }, []);

  const fetchVerifications = async () => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      if (!userData.user) return;

      // Fetch verifications with shield data
      const { data, error } = await supabase
        .from('user_verifications')
        .select('*')
        .eq('user_id', userData.user.id);

      if (error) throw error;

      setVerifications(data || []);

      // Fetch or calculate shield status
      const { data: shieldData, error: shieldError } = await supabase
        .from('user_shield_status')
        .select('*')
        .eq('user_id', userData.user.id)
        .maybeSingle();

      if (shieldError && shieldError.code !== 'PGRST116') {
        console.error('Shield status error:', shieldError);
      }

      if (!shieldData) {
        // Create initial shield status
        await supabase.rpc('update_user_shield_status', { 
          target_user_id: userData.user.id 
        });
        
        // Fetch the newly created status
        const { data: newShieldData } = await supabase
          .from('user_shield_status')
          .select('*')
          .eq('user_id', userData.user.id)
          .single();
          
        setShieldStatus(newShieldData);
      } else {
        setShieldStatus(shieldData);
      }

    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const verificationTypes = [
    {
      key: 'drivers_license',
      label: 'Driver\'s License / National ID',
      description: 'Government-issued photo identification (MANDATORY)',
      icon: FileCheck,
      required: true,
      category: 'mandatory',
      points: 1
    },
    {
      key: 'passport',
      label: 'Passport',
      description: 'International travel document (Alternative to Driver\'s License)',
      icon: Shield,
      required: true,
      category: 'mandatory',
      points: 1
    },
    {
      key: 'police_clearance',
      label: 'Police Clearance Certificate',
      description: 'Criminal background check verification',
      icon: CheckCircle,
      required: false,
      category: 'safety',
      points: 1
    },
    {
      key: 'criminal_history',
      label: 'Criminal History Check',
      description: 'Comprehensive criminal background screening',
      icon: Lock,
      required: false,
      category: 'safety',
      points: 1
    },
    {
      key: 'medical_std_test',
      label: 'STD Medical Certificate',
      description: 'Recent medical screening results (within 6 months)',
      icon: Users,
      required: false,
      category: 'health',
      points: 1
    }
  ];

  const getVerificationStatus = (type: string) => {
    return verifications.find(v => v.verification_type === type);
  };

  const getStatusColor = (status?: string) => {
    switch (status) {
      case 'approved': return 'text-green-600';
      case 'pending': return 'text-yellow-600';
      case 'rejected': return 'text-red-600';
      case 'expired': return 'text-gray-600';
      default: return 'text-gray-400';
    }
  };

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case 'approved': return CheckCircle;
      case 'pending': return Clock;
      case 'rejected': return AlertTriangle;
      case 'expired': return AlertTriangle;
      default: return FileCheck;
    }
  };

  const shieldLevel = shieldStatus?.shield_level || 0;
  const isEligible = shieldStatus?.mandatory_verification_complete || false;
  const completionPercentage = (shieldLevel / 5) * 100;
  
  const getShieldTier = (level: number) => {
    if (level === 5) return { name: "Platinum Shield", color: "text-purple-600", bg: "bg-purple-100" };
    if (level === 4) return { name: "Gold Shield", color: "text-yellow-600", bg: "bg-yellow-100" };
    if (level === 3) return { name: "Silver Shield", color: "text-gray-600", bg: "bg-gray-100" };
    if (level === 2) return { name: "Bronze Shield", color: "text-amber-600", bg: "bg-amber-100" };
    if (level === 1) return { name: "Basic Shield", color: "text-blue-600", bg: "bg-blue-100" };
    return { name: "Unverified", color: "text-red-600", bg: "bg-red-100" };
  };

  const shieldTier = getShieldTier(shieldLevel);

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-4">
          <Shield className="h-8 w-8 text-primary" />
          <h1 className="text-3xl font-bold">Security Verification Center</h1>
        </div>
        
        <p className="text-muted-foreground max-w-2xl mx-auto">
          <strong>AmorifyAI requires ALL users to verify their identity.</strong> This is what separates us from every other dating platform - 
          genuine, verified connections with real people looking for meaningful relationships.
        </p>

        {!isEligible && (
          <Alert className="max-w-2xl mx-auto border-red-200 bg-red-50">
            <AlertTriangle className="h-4 w-4 text-red-600" />
            <AlertDescription className="text-red-700">
              <strong>Account Restricted:</strong> You must complete mandatory ID verification before accessing matches. 
              Upload your driver's license or passport to join AmorifyAI.
            </AlertDescription>
          </Alert>
        )}

        <Card className={`max-w-md mx-auto ${shieldTier.bg} border-2`}>
          <CardHeader className="text-center">
            <CardTitle className={`flex items-center justify-center gap-2 ${shieldTier.color}`}>
              <Shield className="h-6 w-6" />
              {shieldTier.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star
                  key={i}
                  className={`h-6 w-6 ${
                    i < shieldLevel ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
                  }`}
                />
              ))}
            </div>
            <Progress value={completionPercentage} className="h-3" />
            <p className="text-sm text-center font-medium">
              {isEligible ? `${shieldLevel}/5 Shield Level` : "Verification Required"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Mandatory Verifications */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-red-600" />
          <h2 className="text-xl font-bold text-red-600">Mandatory Verification (Choose One)</h2>
        </div>
        <p className="text-sm text-muted-foreground">
          You must complete ONE of these verifications to access AmorifyAI. Both are equally valid for age verification.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {verificationTypes.filter(type => type.category === 'mandatory').map((type) => {
            const verification = getVerificationStatus(type.key);
            const StatusIcon = getStatusIcon(verification?.status);
            const TypeIcon = type.icon;

            return (
              <Card key={type.key} className="relative border-red-200 bg-red-50/30">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-red-100">
                        <TypeIcon className="h-5 w-5 text-red-600" />
                      </div>
                      <div>
                        <CardTitle className="flex items-center gap-2">
                          {type.label}
                          <Badge variant="destructive" className="text-xs">
                            MANDATORY
                          </Badge>
                        </CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {type.description}
                        </p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <StatusIcon 
                        className={`h-5 w-5 ${getStatusColor(verification?.status)}`} 
                      />
                      <Badge 
                        variant={verification?.status === 'approved' ? 'default' : 'secondary'}
                      >
                        {verification?.status || 'Required'}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>

                <CardContent>
                  <Button 
                    className="w-full" 
                    variant={verification?.status === 'approved' ? 'outline' : 'default'}
                    onClick={() => navigate('/verification')}
                  >
                    {verification?.status === 'approved' 
                      ? 'Update Document' 
                      : verification?.status === 'pending'
                      ? 'Upload in Progress'
                      : 'Upload Now (Required)'
                    }
                  </Button>
                </CardContent>

                {verification?.status === 'approved' && (
                  <div className="absolute top-2 right-2">
                    <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>

      {/* Optional Enhanced Security Verifications */}
      <div className="space-y-4">
        <div className="flex items-center gap-2">
          <Shield className="h-5 w-5 text-primary" />
          <h2 className="text-xl font-bold">Enhanced Security Verifications</h2>
          <Badge variant="outline">Optional</Badge>
        </div>
        <p className="text-sm text-muted-foreground">
          These additional verifications boost your shield level but are not shown to other users. 
          Your shield level (1-5 stars) indicates your verification status without revealing specific details.
        </p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {verificationTypes.filter(type => type.category !== 'mandatory').map((type) => {
            const verification = getVerificationStatus(type.key);
            const StatusIcon = getStatusIcon(verification?.status);
            const TypeIcon = type.icon;

            return (
              <Card key={type.key} className="relative">
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <TypeIcon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1">
                      <CardTitle className="text-base">{type.label}</CardTitle>
                      <p className="text-xs text-muted-foreground">
                        +{type.points} Shield Point
                      </p>
                    </div>
                    <StatusIcon 
                      className={`h-4 w-4 ${getStatusColor(verification?.status)}`} 
                    />
                  </div>
                </CardHeader>

                <CardContent className="pt-0">
                  <p className="text-sm text-muted-foreground mb-3">
                    {type.description}
                  </p>
                  <Button 
                    size="sm"
                    className="w-full" 
                    variant={verification?.status === 'approved' ? 'outline' : 'secondary'}
                    onClick={() => navigate('/verification')}
                  >
                    {verification?.status === 'approved' 
                      ? 'Update' 
                      : verification?.status === 'pending'
                      ? 'Pending'
                      : 'Upload'
                    }
                  </Button>
                </CardContent>

                {verification?.status === 'approved' && (
                  <div className="absolute top-2 right-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </div>

      <Card className="bg-gradient-to-r from-primary/5 to-secondary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Verification Benefits
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <Shield className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Higher Match Priority</h3>
              <p className="text-sm text-muted-foreground">
                Verified users appear first in matching algorithms
              </p>
            </div>
            
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <Award className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Trust Badge</h3>
              <p className="text-sm text-muted-foreground">
                Display your verification level to potential matches
              </p>
            </div>
            
            <div className="text-center space-y-2">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-semibold">Safety First</h3>
              <p className="text-sm text-muted-foreground">
                Connect with confidence knowing everyone is verified
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}