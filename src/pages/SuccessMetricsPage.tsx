import { SuccessMetricsDashboard } from "@/components/SuccessMetricsDashboard";
import Header from "@/components/Header";
import { SEOHead } from "@/components/SEOHead";

export default function SuccessMetricsPage() {
  return (
    <>
      <SEOHead 
        title="Success Metrics Dashboard - AmorifyAI"
        description="Track key performance indicators, launch goals, and business metrics. Comprehensive analytics dashboard for monitoring AmorifyAI's success."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <SuccessMetricsDashboard />
        </main>
      </div>
    </>
  );
}