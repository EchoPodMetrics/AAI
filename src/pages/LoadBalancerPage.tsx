import Header from "@/components/Header";
import { AdvancedLoadBalancer } from "@/components/AdvancedLoadBalancer";
import { SEOHead } from "@/components/SEOHead";

export default function LoadBalancerPage() {
  return (
    <>
      <SEOHead 
        title="Advanced Load Balancer - AmorifyAI"
        description="Intelligent traffic distribution with auto-scaling, health monitoring, and global server management for maximum performance and reliability."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <AdvancedLoadBalancer />
        </main>
      </div>
    </>
  );
}