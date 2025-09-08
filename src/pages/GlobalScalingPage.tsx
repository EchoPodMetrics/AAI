import Header from "@/components/Header";
import { GlobalScalingHub } from "@/components/GlobalScalingHub";
import { SEOHead } from "@/components/SEOHead";

export default function GlobalScalingPage() {
  return (
    <>
      <SEOHead 
        title="Global Scaling Hub - AmorifyAI"
        description="Manage global expansion, infrastructure scaling, and localization. Monitor worldwide performance and compliance across all regions."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <GlobalScalingHub />
        </main>
      </div>
    </>
  );
}