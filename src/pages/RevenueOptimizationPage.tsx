import Header from "@/components/Header";
import { RevenueOptimizationHub } from "@/components/RevenueOptimizationHub";
import { SEOHead } from "@/components/SEOHead";

export default function RevenueOptimizationPage() {
  return (
    <>
      <SEOHead 
        title="Revenue Optimization Command Center - AmorifyAI"
        description="Advanced monetization strategies and revenue growth analytics with dynamic pricing, conversion optimization, and AI-driven upsells."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <RevenueOptimizationHub />
        </main>
      </div>
    </>
  );
}