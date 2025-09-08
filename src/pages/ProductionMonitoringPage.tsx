import Header from "@/components/Header";
import { ProductionMonitoring } from "@/components/ProductionMonitoring";
import { SEOHead } from "@/components/SEOHead";

export default function ProductionMonitoringPage() {
  return (
    <>
      <SEOHead 
        title="Production Monitoring Dashboard - AmorifyAI"
        description="Real-time system health and performance monitoring with global infrastructure status, alerts, and comprehensive application metrics."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <ProductionMonitoring />
        </main>
      </div>
    </>
  );
}