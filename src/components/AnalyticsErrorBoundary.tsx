import React, { useEffect } from 'react';
import { useAnalytics } from '@/hooks/useAnalytics';

interface ErrorBoundaryProps {
  children: React.ReactNode;
  fallback?: React.ComponentType<{ error: Error; resetError: () => void }>;
}

interface ErrorInfo {
  componentStack: string;
}

export class AnalyticsErrorBoundary extends React.Component<
  ErrorBoundaryProps,
  { hasError: boolean; error: Error | null }
> {
  private analytics: ReturnType<typeof useAnalytics> | null = null;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Track error in analytics
    if (this.analytics) {
      this.analytics.trackError({
        errorType: error.name,
        errorMessage: error.message,
        errorStack: error.stack,
        componentName: 'ErrorBoundary',
        severity: 'critical',
        additionalData: {
          componentStack: errorInfo.componentStack,
        },
      });
    }

    // Log to console for immediate debugging
    console.error('ErrorBoundary caught an error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError && this.state.error) {
      const DefaultFallback = () => (
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="text-center p-8 max-w-md">
            <h2 className="text-2xl font-bold text-destructive mb-4">
              Something went wrong
            </h2>
            <p className="text-muted-foreground mb-6">
              We've been notified about this error and are working to fix it.
            </p>
            <button
              onClick={() => this.setState({ hasError: false, error: null })}
              className="px-6 py-2 bg-primary text-primary-foreground rounded-md hover:bg-primary/90"
            >
              Try Again
            </button>
          </div>
        </div>
      );

      const FallbackComponent = this.props.fallback || DefaultFallback;
      return (
        <FallbackComponent 
          error={this.state.error} 
          resetError={() => this.setState({ hasError: false, error: null })}
        />
      );
    }

    return this.props.children;
  }
}

// Hook version for functional components
export const useErrorTracking = () => {
  const { trackError } = useAnalytics();

  useEffect(() => {
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      trackError({
        errorType: 'UnhandledPromiseRejection',
        errorMessage: event.reason?.message || String(event.reason),
        errorStack: event.reason?.stack,
        severity: 'error',
        additionalData: {
          type: 'promise_rejection',
        },
      });
    };

    const handleError = (event: ErrorEvent) => {
      trackError({
        errorType: event.error?.name || 'JavaScriptError',
        errorMessage: event.message,
        errorStack: event.error?.stack,
        functionName: event.filename,
        lineNumber: event.lineno,
        severity: 'error',
        additionalData: {
          type: 'javascript_error',
          colno: event.colno,
        },
      });
    };

    window.addEventListener('unhandledrejection', handleUnhandledRejection);
    window.addEventListener('error', handleError);

    return () => {
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      window.removeEventListener('error', handleError);
    };
  }, [trackError]);

  return { trackError };
};

export default AnalyticsErrorBoundary;