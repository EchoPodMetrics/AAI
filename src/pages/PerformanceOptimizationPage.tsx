import Header from "@/components/Header";
import { PerformanceOptimizationHub } from "@/components/PerformanceOptimizationHub";
import { SEOHead } from "@/components/SEOHead";

export default function PerformanceOptimizationPage() {
  return (
    <>
      <SEOHead 
        title="Performance Optimization Hub - AmorifyAI"
        description="Optimize application performance with advanced monitoring, caching strategies, and real-time performance metrics for AmorifyAI."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <PerformanceOptimizationHub />
        </main>
      </div>
    </>
  );
}