import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Shield, AlertTriangle, Heart, Users, Eye, Ban } from 'lucide-react';

export const SafetyModerationPolicy: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-3">
            <Shield className="h-6 w-6 text-green-500" />
            Safety & Community Guidelines
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Heart className="h-5 w-5 text-red-500 mt-0.5" />
                <div>
                  <h3 className="font-semibold">Respectful Interactions</h3>
                  <p className="text-sm text-muted-foreground">Treat all users with kindness and respect. No harassment, discrimination, or hate speech.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <Users className="h-5 w-5 text-blue-500 mt-0.5" />
                <div>
                  <h3 className="font-semibold">Authentic Profiles</h3>
                  <p className="text-sm text-muted-foreground">Use real photos and accurate information. Catfishing and fake profiles are not allowed.</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3">
                <Eye className="h-5 w-5 text-purple-500 mt-0.5" />
                <div>
                  <h3 className="font-semibold">Appropriate Content</h3>
                  <p className="text-sm text-muted-foreground">No explicit, violent, or inappropriate content. Keep conversations friendly and dating-focused.</p>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/30 dark:to-orange-950/30 p-4 rounded-lg">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-500 mt-0.5" />
                <div>
                  <h3 className="font-semibold text-amber-700 dark:text-amber-300">Zero Tolerance Policy</h3>
                  <ul className="text-sm text-amber-600 dark:text-amber-400 mt-2 space-y-1">
                    <li>• Threats or violence</li>
                    <li>• Sexual harassment</li>
                    <li>• Sharing personal information</li>
                    <li>• Underage users (18+ only)</li>
                    <li>• Commercial/spam messages</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t pt-6">
            <h3 className="font-semibold mb-4 flex items-center gap-2">
              <Ban className="h-5 w-5" />
              Moderation Process
            </h3>
            
            <div className="grid md:grid-cols-3 gap-4 text-sm">
              <div className="text-center p-4 bg-blue-50 dark:bg-blue-950/30 rounded-lg">
                <div className="font-medium text-blue-700 dark:text-blue-300">AI Pre-Screening</div>
                <p className="text-blue-600 dark:text-blue-400 mt-1">All messages and photos are automatically screened before delivery</p>
              </div>
              
              <div className="text-center p-4 bg-green-50 dark:bg-green-950/30 rounded-lg">
                <div className="font-medium text-green-700 dark:text-green-300">24/7 Monitoring</div>
                <p className="text-green-600 dark:text-green-400 mt-1">Our safety team reviews reports and takes action within hours</p>
              </div>
              
              <div className="text-center p-4 bg-purple-50 dark:bg-purple-950/30 rounded-lg">
                <div className="font-medium text-purple-700 dark:text-purple-300">Progressive Actions</div>
                <p className="text-purple-600 dark:text-purple-400 mt-1">Warnings, temporary suspensions, or permanent bans based on severity</p>
              </div>
            </div>
          </div>

          <div className="bg-muted p-4 rounded-lg">
            <h4 className="font-medium mb-2">Report Anything Concerning</h4>
            <p className="text-sm text-muted-foreground">
              See something that doesn't feel right? Use our report feature available on every profile and conversation. 
              Your safety is our priority, and all reports are reviewed by trained moderators.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};