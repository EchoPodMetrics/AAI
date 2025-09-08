import Header from "@/components/Header";
import { ErrorMonitoringDashboard } from "@/components/ErrorMonitoringDashboard";
import { SEOHead } from "@/components/SEOHead";

export default function ErrorMonitoringPage() {
  return (
    <>
      <SEOHead 
        title="Error Monitoring Dashboard - AmorifyAI"
        description="Monitor application errors, performance metrics, and system health. Real-time error tracking and alerting for AmorifyAI platform."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <ErrorMonitoringDashboard />
        </main>
      </div>
    </>
  );
}