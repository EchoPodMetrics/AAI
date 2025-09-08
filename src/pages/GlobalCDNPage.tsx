import Header from "@/components/Header";
import { GlobalCDNManager } from "@/components/GlobalCDNManager";
import { SEOHead } from "@/components/SEOHead";

export default function GlobalCDNPage() {
  return (
    <>
      <SEOHead 
        title="Global CDN Command Center - AmorifyAI"
        description="Ultra-high performance content delivery network with global edge optimization, intelligent traffic routing, and enterprise-grade performance monitoring."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <GlobalCDNManager />
        </main>
      </div>
    </>
  );
}