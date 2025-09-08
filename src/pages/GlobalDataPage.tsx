import Header from "@/components/Header";
import { GlobalDataManagement } from "@/components/GlobalDataManagement";
import { SEOHead } from "@/components/SEOHead";

export default function GlobalDataPage() {
  return (
    <>
      <SEOHead 
        title="Global Data Management System - AmorifyAI"
        description="Enterprise-scale data orchestration with real-time processing, global distribution, and intelligent governance across all regions for maximum performance."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <GlobalDataManagement />
        </main>
      </div>
    </>
  );
}