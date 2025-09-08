import { CachingOptimizer } from "@/components/CachingOptimizer";
import Header from "@/components/Header";
import { SEOHead } from "@/components/SEOHead";

export default function CachingOptimizerPage() {
  return (
    <>
      <SEOHead 
        title="Performance Optimizer - AmorifyAI"
        description="Optimize caching strategies and performance for faster load times. Advanced cache management and performance monitoring for your dating experience."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <CachingOptimizer />
        </main>
      </div>
    </>
  );
}