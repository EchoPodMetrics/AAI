import Header from "@/components/Header";
import { MarketingAutomationHub } from "@/components/MarketingAutomationHub";
import { SEOHead } from "@/components/SEOHead";

export default function MarketingAutomationPage() {
  return (
    <>
      <SEOHead 
        title="Marketing Automation Hub - AmorifyAI"
        description="Automate marketing campaigns, email sequences, and social media outreach. Boost user acquisition and retention with intelligent marketing automation."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <MarketingAutomationHub />
        </main>
      </div>
    </>
  );
}