import Header from "@/components/Header";
import { AICustomerSuccess } from "@/components/AICustomerSuccess";
import { SEOHead } from "@/components/SEOHead";

export default function AICustomerSuccessPage() {
  return (
    <>
      <SEOHead 
        title="AI Customer Success Platform - AmorifyAI"
        description="Intelligent customer success management with predictive analytics, automated playbooks, and personalized engagement strategies for maximum retention."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <AICustomerSuccess />
        </main>
      </div>
    </>
  );
}