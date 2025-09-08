import Header from "@/components/Header";
import { EnterpriseSecurityCenter } from "@/components/EnterpriseSecurityCenter";
import { SEOHead } from "@/components/SEOHead";

export default function EnterpriseSecurityPage() {
  return (
    <>
      <SEOHead 
        title="Enterprise Security Command Center - AmorifyAI"
        description="Military-grade security infrastructure with zero trust architecture, AI threat detection, and real-time monitoring for enterprise protection."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <EnterpriseSecurityCenter />
        </main>
      </div>
    </>
  );
}