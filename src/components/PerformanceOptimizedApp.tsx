import React, { memo } from 'react';
import { usePerformanceMonitor } from '@/hooks/usePerformanceMonitor';

interface PerformanceOptimizedAppProps {
  children: React.ReactNode;
  pageName: string;
}

export const PerformanceOptimizedApp: React.FC<PerformanceOptimizedAppProps> = memo(({ 
  children, 
  pageName 
}) => {
  usePerformanceMonitor(pageName);
  
  return <>{children}</>;
});

PerformanceOptimizedApp.displayName = 'PerformanceOptimizedApp';

export default PerformanceOptimizedApp;