import { useEffect, useRef } from 'react';

interface PerformanceMetrics {
  pageLoadTime: number;
  timeToFirstByte: number;
  domContentLoaded: number;
  firstContentfulPaint?: number;
  largestContentfulPaint?: number;
  cumulativeLayoutShift?: number;
}

export const usePerformanceMonitor = (pageName: string) => {
  const reportedRef = useRef(false);

  useEffect(() => {
    if (reportedRef.current) return;
    
    const reportMetrics = () => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      
      const metrics: PerformanceMetrics = {
        pageLoadTime: navigation.loadEventEnd - navigation.fetchStart,
        timeToFirstByte: navigation.responseStart - navigation.fetchStart,
        domContentLoaded: navigation.domContentLoadedEventEnd - navigation.fetchStart,
      };

      // Get Web Vitals if available
      if ('getEntriesByType' in performance) {
        const paintEntries = performance.getEntriesByType('paint');
        const fcpEntry = paintEntries.find(entry => entry.name === 'first-contentful-paint');
        if (fcpEntry) {
          metrics.firstContentfulPaint = fcpEntry.startTime;
        }
      }

      // Log performance metrics (in production, send to analytics)
      console.group(`🚀 Performance Metrics - ${pageName}`);
      console.log('Page Load Time:', `${metrics.pageLoadTime.toFixed(2)}ms`);
      console.log('Time to First Byte:', `${metrics.timeToFirstByte.toFixed(2)}ms`);
      console.log('DOM Content Loaded:', `${metrics.domContentLoaded.toFixed(2)}ms`);
      if (metrics.firstContentfulPaint) {
        console.log('First Contentful Paint:', `${metrics.firstContentfulPaint.toFixed(2)}ms`);
      }
      console.groupEnd();

      // Report slow pages
      if (metrics.pageLoadTime > 3000) {
        console.warn(`⚠️ Slow page detected: ${pageName} - ${metrics.pageLoadTime.toFixed(2)}ms`);
      }

      reportedRef.current = true;
    };

    // Report after load event
    if (document.readyState === 'complete') {
      setTimeout(reportMetrics, 100);
    } else {
      window.addEventListener('load', () => {
        setTimeout(reportMetrics, 100);
      });
    }

    // Monitor LCP if available
    if ('PerformanceObserver' in window) {
      try {
        const lcpObserver = new PerformanceObserver((list) => {
          const entries = list.getEntries();
          const lastEntry = entries[entries.length - 1];
          console.log(`🎯 Largest Contentful Paint - ${pageName}:`, `${lastEntry.startTime.toFixed(2)}ms`);
        });
        
        lcpObserver.observe({ entryTypes: ['largest-contentful-paint'] });
        
        return () => {
          lcpObserver.disconnect();
        };
      } catch (e) {
        // PerformanceObserver not supported
      }
    }
  }, [pageName]);

  return null;
};

export default usePerformanceMonitor;