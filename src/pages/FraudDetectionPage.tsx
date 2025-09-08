import Header from "@/components/Header";
import { FraudDetectionSystem } from "@/components/FraudDetectionSystem";
import { SEOHead } from "@/components/SEOHead";

export default function FraudDetectionPage() {
  return (
    <>
      <SEOHead 
        title="Advanced Fraud Detection System - AmorifyAI"
        description="AI-powered fraud detection and prevention system with real-time threat monitoring, behavioral analysis, and automated security responses."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <FraudDetectionSystem />
        </main>
      </div>
    </>
  );
}