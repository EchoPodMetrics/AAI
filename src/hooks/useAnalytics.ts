import { useCallback, useEffect, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';

interface AnalyticsEvent {
  eventName: string;
  eventData?: Record<string, any>;
  pagePath?: string;
}

interface ErrorReport {
  errorType: string;
  errorMessage: string;
  errorStack?: string;
  pagePath?: string;
  componentName?: string;
  functionName?: string;
  lineNumber?: number;
  severity?: 'critical' | 'error' | 'warning' | 'info';
  additionalData?: Record<string, any>;
}

export const useAnalytics = () => {
  const { session } = useAuth();
  const sessionIdRef = useRef<string>();

  // Generate session ID on mount
  useEffect(() => {
    if (!sessionIdRef.current) {
      sessionIdRef.current = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }
  }, []);

  // Get browser and device info
  const getBrowserInfo = useCallback(() => {
    const userAgent = navigator.userAgent;
    let browserName = 'Unknown';
    let deviceType = 'Unknown';

    // Basic browser detection
    if (userAgent.includes('Chrome')) browserName = 'Chrome';
    else if (userAgent.includes('Firefox')) browserName = 'Firefox';
    else if (userAgent.includes('Safari')) browserName = 'Safari';
    else if (userAgent.includes('Edge')) browserName = 'Edge';

    // Basic device detection
    if (/Mobile|Android|iPhone|iPad/.test(userAgent)) deviceType = 'Mobile';
    else if (/Tablet|iPad/.test(userAgent)) deviceType = 'Tablet';
    else deviceType = 'Desktop';

    return { browserName, deviceType, userAgent };
  }, []);

  // Track analytics event
  const trackEvent = useCallback(async (event: AnalyticsEvent) => {
    try {
      const browserInfo = getBrowserInfo();
      const utm = new URLSearchParams(window.location.search);
      
      await supabase.functions.invoke('track-analytics', {
        body: {
          eventName: event.eventName,
          eventData: event.eventData,
          pagePath: event.pagePath || window.location.pathname,
          sessionId: sessionIdRef.current,
          referrer: document.referrer,
          utm: {
            source: utm.get('utm_source'),
            medium: utm.get('utm_medium'),
            campaign: utm.get('utm_campaign'),
          },
          ...browserInfo,
        },
        headers: session?.access_token ? {
          Authorization: `Bearer ${session.access_token}`
        } : undefined,
      });
    } catch (error) {
      console.error('Analytics tracking failed:', error);
    }
  }, [session, getBrowserInfo]);

  // Track page view
  const trackPageView = useCallback((pagePath?: string) => {
    trackEvent({
      eventName: 'page_view',
      pagePath: pagePath || window.location.pathname,
      eventData: {
        title: document.title,
        timestamp: new Date().toISOString(),
      },
    });
  }, [trackEvent]);

  // Track feature usage
  const trackFeature = useCallback((featureName: string, success: boolean = true, timeSpent?: string) => {
    trackEvent({
      eventName: `feature_${featureName}`,
      eventData: {
        success,
        timeSpent,
        timestamp: new Date().toISOString(),
      },
    });
  }, [trackEvent]);

  // Track conversion funnel step
  const trackFunnelStep = useCallback((funnelName: string, stepName: string, metadata?: Record<string, any>) => {
    trackEvent({
      eventName: 'funnel_step',
      eventData: {
        funnelName,
        stepName,
        metadata,
        timestamp: new Date().toISOString(),
      },
    });
  }, [trackEvent]);

  // Track error
  const trackError = useCallback(async (errorReport: ErrorReport) => {
    try {
      const browserInfo = getBrowserInfo();
      
      await supabase.functions.invoke('track-errors', {
        body: {
          ...errorReport,
          pagePath: errorReport.pagePath || window.location.pathname,
          sessionId: sessionIdRef.current,
          severity: errorReport.severity || 'error',
          ...browserInfo,
        },
        headers: session?.access_token ? {
          Authorization: `Bearer ${session.access_token}`
        } : undefined,
      });
    } catch (error) {
      console.error('Error tracking failed:', error);
    }
  }, [session, getBrowserInfo]);

  // Auto-track page views on route changes
  useEffect(() => {
    trackPageView();
  }, [trackPageView]);

  return {
    trackEvent,
    trackPageView,
    trackFeature,
    trackFunnelStep,
    trackError,
    sessionId: sessionIdRef.current,
  };
};

export default useAnalytics;