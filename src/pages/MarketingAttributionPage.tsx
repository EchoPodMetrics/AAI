import Header from "@/components/Header";
import { MarketingAttributionEngine } from "@/components/MarketingAttributionEngine";
import { SEOHead } from "@/components/SEOHead";

export default function MarketingAttributionPage() {
  return (
    <>
      <SEOHead 
        title="Marketing Attribution Engine - AmorifyAI"
        description="Advanced multi-touch attribution modeling with AI-powered insights, cross-channel analytics, and ROI optimization for maximum marketing performance."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <MarketingAttributionEngine />
        </main>
      </div>
    </>
  );
}