import { ContentModerationDashboard } from "@/components/ContentModerationDashboard";
import Header from "@/components/Header";
import { SEOHead } from "@/components/SEOHead";

export default function ContentModerationPage() {
  return (
    <>
      <SEOHead 
        title="Content Moderation - AmorifyAI"
        description="AI-powered content moderation and safety monitoring. Comprehensive safety dashboard for maintaining a secure dating environment."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <ContentModerationDashboard />
        </main>
      </div>
    </>
  );
}