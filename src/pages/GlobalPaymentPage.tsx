import Header from "@/components/Header";
import { GlobalPaymentSystem } from "@/components/GlobalPaymentSystem";
import { SEOHead } from "@/components/SEOHead";

export default function GlobalPaymentPage() {
  return (
    <>
      <SEOHead 
        title="Global Payment & Revenue System - AmorifyAI"
        description="Worldwide monetization infrastructure with dynamic pricing, multi-currency support, and enterprise-level payment optimization for maximum profitability."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <GlobalPaymentSystem />
        </main>
      </div>
    </>
  );
}