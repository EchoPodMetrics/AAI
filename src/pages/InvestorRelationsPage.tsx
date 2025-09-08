import Header from "@/components/Header";
import { InvestorRelationsDashboard } from "@/components/InvestorRelationsDashboard";
import { SEOHead } from "@/components/SEOHead";

export default function InvestorRelationsPage() {
  return (
    <>
      <SEOHead 
        title="Investor Relations Dashboard - AmorifyAI"
        description="Strategic insights and performance metrics for stakeholders with financial highlights, market opportunity analysis, and exit strategy planning."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <InvestorRelationsDashboard />
        </main>
      </div>
    </>
  );
}