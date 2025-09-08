import Header from "@/components/Header";
import { SecurityAuditDashboard } from "@/components/SecurityAuditDashboard";
import { SEOHead } from "@/components/SEOHead";

export default function SecurityAuditPage() {
  return (
    <>
      <SEOHead 
        title="Security Audit Dashboard - AmorifyAI"
        description="Comprehensive security monitoring, vulnerability assessment, and compliance tracking for AmorifyAI platform security."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <SecurityAuditDashboard />
        </main>
      </div>
    </>
  );
}