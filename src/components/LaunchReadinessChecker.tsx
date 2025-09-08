import React from 'react';
import { LaunchDashboard } from './LaunchDashboard';
import { DomainSetupGuide } from './DomainSetupGuide';
import { ProductionDeploymentGuide } from './ProductionDeploymentGuide';
import { ProductionMonitoring } from './ProductionMonitoring';
import { LaunchAnalytics } from './LaunchAnalytics';
import { FinalDeploymentVerification } from './FinalDeploymentVerification';
import { LaunchCountdown } from './LaunchCountdown';
import { LaunchSequence } from './LaunchSequence';
import { LaunchChecklist } from './LaunchChecklist';
import { LaunchMetrics } from './LaunchMetrics';
import { LaunchRiskAssessment } from './LaunchRiskAssessment';
import { LaunchCommunication } from './LaunchCommunication';
import { LaunchPerformance } from './LaunchPerformance';
import { LaunchSecurity } from './LaunchSecurity';
import { LaunchAccessibility } from './LaunchAccessibility';
import { LaunchLegal } from './LaunchLegal';
import { LaunchQualityAssurance } from './LaunchQualityAssurance';
import { LaunchInfrastructure } from './LaunchInfrastructure';
import { LaunchSupport } from './LaunchSupport';
import { LaunchCommandCenter } from './LaunchCommandCenter';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export const LaunchReadinessChecker: React.FC = () => {
  return (
    <div className="max-w-6xl mx-auto">
      <Tabs defaultValue="command" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5 lg:grid-cols-20">
          <TabsTrigger value="command">Command</TabsTrigger>
          <TabsTrigger value="verification">Verify</TabsTrigger>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="checklist">Checklist</TabsTrigger>
          <TabsTrigger value="metrics">Metrics</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
          <TabsTrigger value="accessibility">Accessibility</TabsTrigger>
          <TabsTrigger value="legal">Legal</TabsTrigger>
          <TabsTrigger value="qa">QA</TabsTrigger>
          <TabsTrigger value="infrastructure">Infrastructure</TabsTrigger>
          <TabsTrigger value="support">Support</TabsTrigger>
          <TabsTrigger value="risks">Risks</TabsTrigger>
          <TabsTrigger value="comms">Comms</TabsTrigger>
          <TabsTrigger value="countdown">Countdown</TabsTrigger>
          <TabsTrigger value="sequence">Launch</TabsTrigger>
          <TabsTrigger value="domain">Domain</TabsTrigger>
          <TabsTrigger value="deploy">Deploy</TabsTrigger>
          <TabsTrigger value="monitoring">Monitor</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="command" className="mt-6">
          <LaunchCommandCenter />
        </TabsContent>

        <TabsContent value="verification">
          <FinalDeploymentVerification />
        </TabsContent>

        <TabsContent value="dashboard">
          <LaunchDashboard />
        </TabsContent>

        <TabsContent value="checklist">
          <LaunchChecklist />
        </TabsContent>

        <TabsContent value="metrics">
          <LaunchMetrics />
        </TabsContent>

        <TabsContent value="performance">
          <LaunchPerformance />
        </TabsContent>

        <TabsContent value="security">
          <LaunchSecurity />
        </TabsContent>

        <TabsContent value="accessibility">
          <LaunchAccessibility />
        </TabsContent>

        <TabsContent value="legal">
          <LaunchLegal />
        </TabsContent>

        <TabsContent value="qa">
          <LaunchQualityAssurance />
        </TabsContent>

        <TabsContent value="infrastructure">
          <LaunchInfrastructure />
        </TabsContent>

        <TabsContent value="support">
          <LaunchSupport />
        </TabsContent>

        <TabsContent value="risks">
          <LaunchRiskAssessment />
        </TabsContent>

        <TabsContent value="comms">
          <LaunchCommunication />
        </TabsContent>

        <TabsContent value="countdown">
          <LaunchCountdown />
        </TabsContent>

        <TabsContent value="sequence">
          <LaunchSequence />
        </TabsContent>

        <TabsContent value="domain">
          <DomainSetupGuide />
        </TabsContent>

        <TabsContent value="deploy">
          <ProductionDeploymentGuide />
        </TabsContent>

        <TabsContent value="monitoring">
          <ProductionMonitoring />
        </TabsContent>

        <TabsContent value="analytics">
          <LaunchAnalytics />
        </TabsContent>
      </Tabs>
    </div>
  );
};