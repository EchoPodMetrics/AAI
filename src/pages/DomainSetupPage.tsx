import Header from "@/components/Header";
import { DomainSetupGuide } from "@/components/DomainSetupGuide";
import { SEOHead } from "@/components/SEOHead";

export default function DomainSetupPage() {
  return (
    <>
      <SEOHead 
        title="Domain Setup & Configuration Guide - AmorifyAI"
        description="Complete guide to setting up custom domains for global reach with DNS configuration, SSL setup, and worldwide deployment strategies."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <DomainSetupGuide />
        </main>
      </div>
    </>
  );
}