import React from 'react';
import { SEOHead } from '@/components/SEOHead';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SocialMediaAnalysisHub from '@/components/social/SocialMediaAnalysisHub';

export default function SocialAnalysisPage() {
  return (
    <>
      <SEOHead 
        title="Social Media Intelligence - AmorifyAI"
        description="Connect your social profiles for AI-powered personality insights and compatibility analysis. Enhance your dating success with social intelligence."
      />
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1">
          <SocialMediaAnalysisHub />
        </main>
        <Footer />
      </div>
    </>
  );
}