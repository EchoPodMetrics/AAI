import { PrivacyControlsHub } from "@/components/PrivacyControlsHub";
import Header from "@/components/Header";
import { SEOHead } from "@/components/SEOHead";

export default function PrivacyControlsPage() {
  return (
    <>
      <SEOHead 
        title="Privacy & Security Controls - AmorifyAI"
        description="Manage your privacy settings, control data sharing, and secure your dating profile. Complete GDPR-compliant privacy controls for your AmorifyAI account."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <PrivacyControlsHub />
        </main>
      </div>
    </>
  );
}