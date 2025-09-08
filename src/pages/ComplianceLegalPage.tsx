import Header from "@/components/Header";
import { ComplianceLegalHub } from "@/components/ComplianceLegalHub";
import { SEOHead } from "@/components/SEOHead";

export default function ComplianceLegalPage() {
  return (
    <>
      <SEOHead 
        title="Compliance & Legal Command Center - AmorifyAI"
        description="Comprehensive regulatory compliance, legal document management, and privacy protection for global operations with automated compliance monitoring."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <ComplianceLegalHub />
        </main>
      </div>
    </>
  );
}