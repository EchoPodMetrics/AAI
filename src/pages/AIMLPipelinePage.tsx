import Header from "@/components/Header";
import { AIMLPipelineHub } from "@/components/AIMLPipelineHub";
import { SEOHead } from "@/components/SEOHead";

export default function AIMLPipelinePage() {
  return (
    <>
      <SEOHead 
        title="AI/ML Pipeline Hub - AmorifyAI"
        description="Manage machine learning models, experiments, and data pipelines. Advanced AI model deployment, A/B testing, and performance monitoring for AmorifyAI."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <AIMLPipelineHub />
        </main>
      </div>
    </>
  );
}