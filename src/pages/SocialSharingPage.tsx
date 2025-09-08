import { SocialSharingHub } from "@/components/SocialSharingHub";
import Header from "@/components/Header";
import { SEOHead } from "@/components/SEOHead";

export default function SocialSharingPage() {
  return (
    <>
      <SEOHead 
        title="Social Media Sharing - AmorifyAI"
        description="Share AmorifyAI with your network and earn referral rewards. Get customizable social media templates and track your sharing performance."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <SocialSharingHub />
        </main>
      </div>
    </>
  );
}