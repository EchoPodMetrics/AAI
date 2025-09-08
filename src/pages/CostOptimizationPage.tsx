import Header from "@/components/Header";
import { CostOptimizationEngine } from "@/components/CostOptimizationEngine";
import { SEOHead } from "@/components/SEOHead";

export default function CostOptimizationPage() {
  return (
    <>
      <SEOHead 
        title="Cost Optimization Engine - AmorifyAI"
        description="AI-powered cost reduction and resource optimization with dynamic scaling, sustainability metrics, and maximum profit margin enhancement."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <CostOptimizationEngine />
        </main>
      </div>
    </>
  );
}