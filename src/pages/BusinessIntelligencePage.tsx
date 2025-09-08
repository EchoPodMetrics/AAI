import Header from "@/components/Header";
import { BusinessIntelligenceDashboard } from "@/components/BusinessIntelligenceDashboard";
import { SEOHead } from "@/components/SEOHead";

export default function BusinessIntelligencePage() {
  return (
    <>
      <SEOHead 
        title="Business Intelligence Dashboard - AmorifyAI"
        description="Comprehensive business analytics, revenue insights, and predictive modeling. Make data-driven decisions with advanced business intelligence tools."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <BusinessIntelligenceDashboard />
        </main>
      </div>
    </>
  );
}