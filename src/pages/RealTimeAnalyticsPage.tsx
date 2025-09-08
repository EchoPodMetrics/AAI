import Header from "@/components/Header";
import { RealTimeAnalyticsDashboard } from "@/components/RealTimeAnalyticsDashboard";
import { SEOHead } from "@/components/SEOHead";

export default function RealTimeAnalyticsPage() {
  return (
    <>
      <SEOHead 
        title="Real-Time Analytics Dashboard - AmorifyAI"
        description="Live analytics and performance metrics with real-time user behavior tracking, geographic insights, and system performance monitoring."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <RealTimeAnalyticsDashboard />
        </main>
      </div>
    </>
  );
}