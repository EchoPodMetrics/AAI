import Header from "@/components/Header";
import { EnterpriseIntegrationsHub } from "@/components/EnterpriseIntegrationsHub";
import { SEOHead } from "@/components/SEOHead";

export default function EnterpriseIntegrationsPage() {
  return (
    <>
      <SEOHead 
        title="Enterprise Integration Hub - AmorifyAI"
        description="Seamless connectivity with enterprise systems, APIs, and third-party services. Comprehensive integration management for maximum operational efficiency."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <EnterpriseIntegrationsHub />
        </main>
      </div>
    </>
  );
}