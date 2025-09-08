import Header from "@/components/Header";
import Footer from "@/components/Footer";
import DailyMatchesDashboard from "@/components/matching/DailyMatchesDashboard";
import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";
import { SEOHead } from "@/components/SEOHead";

export default function DailyMatchesPage() {
  return (
    <>
      <SEOHead
        title="Daily Matches - AI-Powered Dating"
        description="Discover your perfect matches with our AI-powered daily matching system. Get personalized compatibility scores and find meaningful connections."
        keywords="daily matches, AI matching, dating app, compatibility, love, relationships"
      />
      
      <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
        <Header />
        
        <main className="pt-20 container mx-auto px-4 pb-12">
          <DailyMatchesDashboard />
        </main>

        <Footer />
        <ConciergeFloatingButton />
      </div>
    </>
  );
}