import Header from "@/components/Header";
import { LaunchOrchestrator } from "@/components/LaunchOrchestrator";
import { SEOHead } from "@/components/SEOHead";

export default function LaunchOrchestratorPage() {
  return (
    <>
      <SEOHead 
        title="Launch Orchestrator Command Center - AmorifyAI"
        description="Mission-critical launch management with automated verification, soft launch validation, and seamless hard launch execution for global deployment."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <LaunchOrchestrator />
        </main>
      </div>
    </>
  );
}