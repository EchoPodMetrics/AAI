import Header from "@/components/Header";
import { AdvancedPersonalizationEngine } from "@/components/AdvancedPersonalizationEngine";
import { SEOHead } from "@/components/SEOHead";

export default function AdvancedPersonalizationPage() {
  return (
    <>
      <SEOHead 
        title="Advanced Personalization Engine - AmorifyAI"
        description="Create personalized user experiences with machine learning and behavioral analysis. Advanced user segmentation and personalization rules for optimal engagement."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <AdvancedPersonalizationEngine />
        </main>
      </div>
    </>
  );
}