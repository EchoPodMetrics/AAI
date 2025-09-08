import Header from "@/components/Header";
import { AdvancedAIPersonalization } from "@/components/AdvancedAIPersonalization";
import { SEOHead } from "@/components/SEOHead";

export default function AdvancedAIPersonalizationPage() {
  return (
    <>
      <SEOHead 
        title="Advanced AI Personalization Engine - AmorifyAI"
        description="Next-generation machine learning for hyper-personalized dating experiences with behavioral prediction, emotional intelligence AI, and adaptive algorithms."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <AdvancedAIPersonalization />
        </main>
      </div>
    </>
  );
}