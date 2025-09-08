import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { CookieConsent } from "@/components/CookieConsent";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate, useLocation } from "react-router-dom"; // Fixed Navigate import
import { AuthProvider } from "@/hooks/useAuth";
import ErrorBoundary from "@/components/ErrorBoundary";
import { Suspense, lazy } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import PerformanceOptimizedApp from "@/components/PerformanceOptimizedApp";
import OnboardingConcierge from "@/components/OnboardingConcierge";

// Core pages loaded immediately
import LandingSelector from "./pages/LandingSelector";
import NotFound from "./pages/NotFound";
import AuthSignIn from "./pages/AuthSignIn";
import AuthSignUp from "./pages/AuthSignUp";

// Lazy load secondary pages for better performance
const AuthCallback = lazy(() => import("./pages/AuthCallback"));
const ResetPassword = lazy(() => import("./pages/ResetPassword"));
const WomenPage = lazy(() => import("./pages/WomenPage"));
const MenPage = lazy(() => import("./pages/MenPage"));
const PridePage = lazy(() => import("./pages/PridePage"));
const EmailVerification = lazy(() => import("./pages/EmailVerification"));
const PrivacyPolicy = lazy(() => import("./pages/PrivacyPolicy"));
const TermsOfService = lazy(() => import("./pages/TermsOfService"));
const VerificationPage = lazy(() => import("./pages/Verification"));
const SubscriptionPage = lazy(() => import("./pages/SubscriptionPage"));
const SubscriptionSuccess = lazy(() => import("./pages/SubscriptionSuccess"));
const SubscriptionCancel = lazy(() => import("./pages/SubscriptionCancel"));
const ProfileSetupPage = lazy(() => import("./pages/ProfileSetupPage"));
const MatchesPage = lazy(() => import("./pages/MatchesPage"));
const ProfileAssistance = lazy(() => import("./pages/ProfileAssistance"));
const ProfileAssistancePage = lazy(() => import("./pages/ProfileAssistancePage"));
const SocialMediaConnect = lazy(() => import("./pages/SocialMediaConnect"));
const AppLinkingPage = lazy(() => import("./pages/AppLinkingPage"));
const SmartMessagingPage = lazy(() => import("./pages/SmartMessagingPage"));
const RelationshipIntelligencePage = lazy(() => import("./pages/RelationshipIntelligencePage"));
const ConfidenceAffirmationsPage = lazy(() => import("./pages/ConfidenceAffirmationsPage"));
const VoiceConversationPage = lazy(() => import("./pages/VoiceConversationPage"));
const ProfileOptimizationPage = lazy(() => import("./pages/ProfileOptimizationPage"));
const DatePlanningPage = lazy(() => import("./pages/DatePlanningPage"));
const NotificationSystemPage = lazy(() => import("./pages/NotificationSystemPage"));
const SocialMediaAnalysisPage = lazy(() => import("./pages/SocialMediaAnalysisPage"));
const TrendingPage = lazy(() => import("./pages/TrendingPage"));
const SecurityVerificationPage = lazy(() => import("./pages/SecurityVerificationPage"));
const CloakedNamePage = lazy(() => import("./pages/CloakedNamePage"));
const GlobalLaunchPage = lazy(() => import("./pages/GlobalLaunchPage"));
const PersonaPage = lazy(() => import("./pages/PersonaPage"));
const MessagesPage = lazy(() => import("./pages/MessagesPage"));
const PersonalGrowthPage = lazy(() => import("./pages/PersonalGrowthPage"));
const ConciergeHubPage = lazy(() => import("./pages/ConciergeHubPage"));
const ConciergeProfileGuidePage = lazy(() => import("./pages/ConciergeProfileGuidePage"));
const ConciergeCapabilitiesShowcase = lazy(() => import("./components/ConciergeCapabilitiesShowcase"));
const PersonalAssistantPage = lazy(() => import("./pages/PersonalAssistantPage"));
const LifeCompanionHub = lazy(() => import("./components/LifeCompanionHub"));
const OnboardingPage = lazy(() => import("./pages/OnboardingPage"));
const PersonalitySelector = lazy(() => import("./pages/PersonalitySelector"));
const ProfileCreation = lazy(() => import("./pages/ProfileCreation"));
const AdvancedMatchingEngine = lazy(() => import("./components/AdvancedMatchingEngine"));
const SmartCompatibilityMatrix = lazy(() => import("./components/SmartCompatibilityMatrix"));
const EnhancedDailyMatches = lazy(() => import("./components/EnhancedDailyMatches"));
const VoiceAudioHub = lazy(() => import("./components/VoiceAudioHub"));
const EnhancedMatchingPage = lazy(() => import("./pages/EnhancedMatchingPage"));
const HowItWorksPage = lazy(() => import("./pages/HowItWorksPage"));
const BlockchainPage = lazy(() => import("./pages/BlockchainPage"));
const ProfileAnalyticsPage = lazy(() => import("./pages/ProfileAnalyticsPage"));
const AdvancedMatchingPage = lazy(() => import("./pages/AdvancedMatchingPage"));
const DailyMatchesPage = lazy(() => import("./pages/DailyMatchesPage"));
const MessagesPageEnhanced = lazy(() => import("./pages/MessagesPageEnhanced"));
const AdvancedSearchPage = lazy(() => import("./pages/AdvancedSearchPage"));
const DatingCoachPage = lazy(() => import("./pages/DatingCoachPage"));
const SmartMatchingPage = lazy(() => import("./pages/SmartMatchingPage"));
const UserAnalyticsPage = lazy(() => import("./pages/UserAnalyticsPage"));
const SocialAnalysisPage = lazy(() => import("./pages/SocialAnalysisPage"));
const NotificationCenterPage = lazy(() => import("./pages/NotificationCenterPage"));
const EnhancedProfilePage = lazy(() => import("./pages/EnhancedProfilePage"));
const ConversationStarterPage = lazy(() => import("./pages/ConversationStarterPage"));
const DatePlanningAssistantPage = lazy(() => import("./pages/DatePlanningAssistantPage"));
const RelationshipCoachingHubPage = lazy(() => import("./pages/RelationshipCoachingHubPage"));
const UserBehaviorAnalyticsPage = lazy(() => import("./pages/UserBehaviorAnalyticsPage"));
const ProfileOptimizationEnginePage = lazy(() => import("./pages/ProfileOptimizationEnginePage"));
const SocialMediaIntegrationPage = lazy(() => import("./pages/SocialMediaIntegrationPage"));
const PremiumDashboardPage = lazy(() => import("./pages/PremiumDashboardPage"));

const LaunchCountdownPage = lazy(() => import("./pages/LaunchCountdownPage"));
const LaunchReadinessPage = lazy(() => import("./pages/LaunchReadinessPage"));
const AgentHub = lazy(() => import("./pages/AgentHub"));
const PrivacyControlsPage = lazy(() => import("./pages/PrivacyControlsPage"));
const VideoCallPage = lazy(() => import("./pages/VideoCallPage"));
const SocialSharingPage = lazy(() => import("./pages/SocialSharingPage"));
const SuccessMetricsPage = lazy(() => import("./pages/SuccessMetricsPage"));
const CachingOptimizerPage = lazy(() => import("./pages/CachingOptimizerPage"));
const ContentModerationPage = lazy(() => import("./pages/ContentModerationPage"));
const CustomerSupportPage = lazy(() => import("./pages/CustomerSupportPage"));
const ErrorMonitoringPage = lazy(() => import("./pages/ErrorMonitoringPage"));
const PerformanceOptimizationPage = lazy(() => import("./pages/PerformanceOptimizationPage"));
const SecurityAuditPage = lazy(() => import("./pages/SecurityAuditPage"));
const UserEngagementPage = lazy(() => import("./pages/UserEngagementPage"));
const MarketingAutomationPage = lazy(() => import("./pages/MarketingAutomationPage"));
const BusinessIntelligencePage = lazy(() => import("./pages/BusinessIntelligencePage"));
const GlobalScalingPage = lazy(() => import("./pages/GlobalScalingPage"));
const AIMLPipelinePage = lazy(() => import("./pages/AIMLPipelinePage"));
const EnterpriseIntegrationsPage = lazy(() => import("./pages/EnterpriseIntegrationsPage"));
const AdvancedPersonalizationPage = lazy(() => import("./pages/AdvancedPersonalizationPage"));
const ComplianceLegalPage = lazy(() => import("./pages/ComplianceLegalPage"));
const FraudDetectionPage = lazy(() => import("./pages/FraudDetectionPage"));
const DiscoverPage = lazy(() => import("./pages/DiscoverPage"));
const RealTimeAnalyticsPage = lazy(() => import("./pages/RealTimeAnalyticsPage"));
const FinalDeploymentPage = lazy(() => import("./pages/FinalDeploymentPage"));
const AdvancedAIPersonalizationPage = lazy(() => import("./pages/AdvancedAIPersonalizationPage"));
const RevenueOptimizationPage = lazy(() => import("./pages/RevenueOptimizationPage"));
const SecurityPage = lazy(() => import("./pages/SecurityPage"));
const LoveHateSwipePage = lazy(() => import("./pages/LoveHateSwipePage"));
const CloakedMatchesPage = lazy(() => import("./pages/CloakedMatchesPage"));
const EnterpriseSecurityPage = lazy(() => import("./pages/EnterpriseSecurityPage"));
const ProductionMonitoringPage = lazy(() => import("./pages/ProductionMonitoringPage"));
const GlobalPaymentPage = lazy(() => import("./pages/GlobalPaymentPage"));
const InvestorRelationsPage = lazy(() => import("./pages/InvestorRelationsPage"));
const CostOptimizationPage = lazy(() => import("./pages/CostOptimizationPage"));
const DomainSetupPage = lazy(() => import("./pages/DomainSetupPage"));
const GlobalCDNPage = lazy(() => import("./pages/GlobalCDNPage"));
const LoadBalancerPage = lazy(() => import("./pages/LoadBalancerPage"));
const GlobalDataPage = lazy(() => import("./pages/GlobalDataPage"));
const AICustomerSuccessPage = lazy(() => import("./pages/AICustomerSuccessPage"));
const MarketingAttributionPage = lazy(() => import("./pages/MarketingAttributionPage"));
const LaunchOrchestratorPage = lazy(() => import("./pages/LaunchOrchestratorPage"));
const FlowValidatorPage = lazy(() => import("./pages/FlowValidatorPage"));

// Loading component for lazy routes
const PageLoader = () => (
  <div className="min-h-screen flex flex-col space-y-4 p-4">
    <Skeleton className="h-12 w-full" />
    <Skeleton className="h-64 w-full" />
    <Skeleton className="h-32 w-full" />
  </div>
);

// Optimized QueryClient configuration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Component to provide location for route keys
const AppRoutes = () => {
  const location = useLocation();
  
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
                {/* Core routes - loaded immediately with location keys for complete reset */}
                <Route path="/" element={<LandingSelector />} />
                <Route path="/login" element={<AuthSignIn key={location.key} />} />
                <Route path="/signup" element={<AuthSignUp key={location.key} />} />
          <Route path="/auth/callback" element={<AuthCallback />} />
          <Route path="/email-verification" element={<EmailVerification />} />
                <Route path="/reset-password" element={<ResetPassword key={location.key} />} />
                <Route path="/onboarding" element={<OnboardingPage />} />
                
                {/* Lazy loaded routes */}
                <Route path="/women" element={<WomenPage />} />
                <Route path="/men" element={<MenPage />} />
                <Route path="/pride" element={<PridePage />} />
                <Route path="/personal-assistant" element={<PersonalAssistantPage />} />
                <Route path="/life-companion" element={<LifeCompanionHub />} />
                <Route path="/profile-setup" element={<ProfileSetupPage />} />
                <Route path="/profile-assistance" element={<ProfileAssistancePage />} />
                <Route path="/subscription" element={<SubscriptionPage />} />
                <Route path="/subscription/success" element={<SubscriptionSuccess />} />
                <Route path="/subscription/cancel" element={<SubscriptionCancel />} />
                <Route path="/persona" element={<PersonaPage />} />
                <Route path="/agent-hub" element={<AgentHub />} />
                 <Route path="/matches" element={<EnhancedDailyMatches />} />
                 <Route path="/messages" element={<MessagesPage />} />
                 <Route path="/messages/:conversationId" element={<MessagesPage />} />
                 <Route path="/discover" element={<DiscoverPage />} />
                <Route path="/personal-growth" element={<PersonalGrowthPage />} />
                <Route path="/concierge" element={<ConciergeHubPage />} />
                <Route path="/enhanced-matching" element={<EnhancedMatchingPage />} />
                <Route path="/social-media-connect" element={<SocialMediaConnect />} />
                <Route path="/app-linking" element={<AppLinkingPage />} />
                <Route path="/smart-messaging" element={<SmartMessagingPage />} />
                <Route path="/relationship-intelligence" element={<RelationshipIntelligencePage />} />
                <Route path="/confidence-affirmations" element={<ConfidenceAffirmationsPage />} />
                <Route path="/voice-conversation" element={<VoiceConversationPage />} />
                <Route path="/profile-optimization" element={<ProfileOptimizationPage />} />
                <Route path="/date-planning" element={<DatePlanningPage />} />
                <Route path="/notifications" element={<NotificationSystemPage />} />
                <Route path="/social-media-analysis" element={<SocialMediaAnalysisPage />} />
                <Route path="/concierge-profile-guide" element={<ConciergeProfileGuidePage />} />
                <Route path="/concierge-capabilities" element={<ConciergeCapabilitiesShowcase />} />
                <Route path="/personality-selector" element={<PersonalitySelector />} />
                <Route path="/profile-creation" element={<ProfileCreation />} />
                <Route path="/advanced-matching" element={<AdvancedMatchingEngine />} />
                <Route path="/compatibility-matrix" element={<SmartCompatibilityMatrix />} />
                <Route path="/voice-audio" element={<VoiceAudioHub />} />
                <Route path="/trending" element={<TrendingPage />} />
                <Route path="/security-verification" element={<SecurityVerificationPage />} />
                <Route path="/cloaked-name" element={<CloakedNamePage />} />
                <Route path="/launch-readiness" element={<LaunchReadinessPage />} />
                <Route path="/global-launch" element={<GlobalLaunchPage />} />
                <Route path="/verification" element={<VerificationPage />} />
                <Route path="/privacy" element={<PrivacyPolicy />} />
                <Route path="/terms" element={<TermsOfService />} />
                <Route path="/email-verification" element={<EmailVerification />} />
                <Route path="/how-it-works" element={<HowItWorksPage />} />
                <Route path="/blockchain" element={<BlockchainPage />} />
                <Route path="/profile-analytics" element={<ProfileAnalyticsPage />} />
                <Route path="/advanced-matching-engine" element={<AdvancedMatchingPage />} />
                <Route path="/daily-matches" element={<DailyMatchesPage />} />
                <Route path="/enhanced-messages" element={<MessagesPageEnhanced />} />
                <Route path="/profile-optimization-hub" element={<ProfileOptimizationPage />} />
                <Route path="/advanced-search" element={<AdvancedSearchPage />} />
                <Route path="/dating-coach" element={<DatingCoachPage />} />
                <Route path="/smart-matching" element={<SmartMatchingPage />} />
                <Route path="/analytics" element={<UserAnalyticsPage />} />
                <Route path="/social-analysis" element={<SocialAnalysisPage />} />
                <Route path="/notification-center" element={<NotificationCenterPage />} />
                <Route path="/enhanced-profile" element={<EnhancedProfilePage />} />
                <Route path="/conversation-starters" element={<ConversationStarterPage />} />
                <Route path="/date-planning-assistant" element={<DatePlanningAssistantPage />} />
                <Route path="/relationship-coaching-hub" element={<RelationshipCoachingHubPage />} />
                <Route path="/behavior-analytics" element={<UserBehaviorAnalyticsPage />} />
                <Route path="/profile-optimization-engine" element={<ProfileOptimizationEnginePage />} />
                <Route path="/social-integration" element={<SocialMediaIntegrationPage />} />
                <Route path="/premium-dashboard" element={<PremiumDashboardPage />} />
                <Route path="/launch-command-center" element={<Navigate to="/subscription" replace />} />
                <Route path="/launch-center" element={<Navigate to="/subscription" replace />} />
                <Route path="/launch-readiness" element={<LaunchReadinessPage />} />
                <Route path="/privacy-controls" element={<PrivacyControlsPage />} />
                <Route path="/video-calls" element={<VideoCallPage />} />
                <Route path="/social-sharing" element={<SocialSharingPage />} />
                <Route path="/success-metrics" element={<SuccessMetricsPage />} />
                <Route path="/caching-optimizer" element={<CachingOptimizerPage />} />
                <Route path="/content-moderation" element={<ContentModerationPage />} />
                <Route path="/customer-support" element={<CustomerSupportPage />} />
                <Route path="/error-monitoring" element={<ErrorMonitoringPage />} />
                <Route path="/performance-optimization" element={<PerformanceOptimizationPage />} />
                <Route path="/security-audit" element={<SecurityAuditPage />} />
                <Route path="/user-engagement" element={<UserEngagementPage />} />
                <Route path="/marketing-automation" element={<MarketingAutomationPage />} />
                <Route path="/business-intelligence" element={<BusinessIntelligencePage />} />
                <Route path="/global-scaling" element={<GlobalScalingPage />} />
                <Route path="/ai-ml-pipeline" element={<AIMLPipelinePage />} />
                <Route path="/enterprise-integrations" element={<EnterpriseIntegrationsPage />} />
                <Route path="/advanced-personalization" element={<AdvancedPersonalizationPage />} />
                <Route path="/compliance-legal" element={<ComplianceLegalPage />} />
                <Route path="/fraud-detection" element={<FraudDetectionPage />} />
                <Route path="/real-time-analytics" element={<RealTimeAnalyticsPage />} />
                <Route path="/final-deployment" element={<FinalDeploymentPage />} />
                <Route path="/ai-personalization" element={<AdvancedAIPersonalizationPage />} />
                <Route path="/revenue-optimization" element={<RevenueOptimizationPage />} />
                <Route path="/enterprise-security" element={<EnterpriseSecurityPage />} />
                <Route path="/production-monitoring" element={<ProductionMonitoringPage />} />
                <Route path="/global-payment" element={<GlobalPaymentPage />} />
                <Route path="/investor-relations" element={<InvestorRelationsPage />} />
                <Route path="/cost-optimization" element={<CostOptimizationPage />} />
                <Route path="/domain-setup" element={<DomainSetupPage />} />
                <Route path="/global-cdn" element={<GlobalCDNPage />} />
                <Route path="/load-balancer" element={<LoadBalancerPage />} />
                <Route path="/global-data" element={<GlobalDataPage />} />
                <Route path="/ai-customer-success" element={<AICustomerSuccessPage />} />
                <Route path="/marketing-attribution" element={<MarketingAttributionPage />} />
                <Route path="/launch-orchestrator" element={<LaunchOrchestratorPage />} />
                 <Route path="/flow-validator" element={<FlowValidatorPage />} />
                 <Route path="/security" element={<SecurityPage />} />
                 <Route path="/love-hate-swipe" element={<LoveHateSwipePage />} />
                 <Route path="/ai-matches" element={<CloakedMatchesPage />} />
                 
                 {/* Catch-all route */}
                 <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
  );
};

const App = () => (
  <ErrorBoundary>
    <PerformanceOptimizedApp pageName="AmorifyAI">
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Sonner />
            <BrowserRouter>
              <CookieConsent />
              <OnboardingConcierge />
              <AppRoutes />
            </BrowserRouter>
          </TooltipProvider>
        </AuthProvider>
      </QueryClientProvider>
    </PerformanceOptimizedApp>
  </ErrorBoundary>
);

export default App;
