import Header from "@/components/Header";
import { UserEngagementHub } from "@/components/UserEngagementHub";
import { SEOHead } from "@/components/SEOHead";

export default function UserEngagementPage() {
  return (
    <>
      <SEOHead 
        title="User Engagement Hub - AmorifyAI"
        description="Drive user engagement through targeted campaigns, gamification, and personalized experiences. Boost retention and conversions with advanced engagement strategies."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <UserEngagementHub />
        </main>
      </div>
    </>
  );
}