import Header from "@/components/Header";
import { FinalDeploymentVerification } from "@/components/FinalDeploymentVerification";
import { SEOHead } from "@/components/SEOHead";

export default function FinalDeploymentPage() {
  return (
    <>
      <SEOHead 
        title="Final Launch Verification - AmorifyAI"
        description="Complete pre-launch verification system with deployment readiness checks, risk assessment, and launch sequence initiation."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <FinalDeploymentVerification />
        </main>
      </div>
    </>
  );
}