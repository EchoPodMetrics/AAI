import Header from "@/components/Header";
import { FlowValidator } from "@/components/FlowValidator";
import { SEOHead } from "@/components/SEOHead";

export default function FlowValidatorPage() {
  return (
    <>
      <SEOHead 
        title="Flow Validation Engine - AmorifyAI"
        description="Comprehensive end-to-end flow testing with automated validation, performance monitoring, and integration health checks for flawless user experiences."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <FlowValidator />
        </main>
      </div>
    </>
  );
}