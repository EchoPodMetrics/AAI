import React from 'react';
import { SEOHead } from '@/components/SEOHead';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SocialMediaIntegrationHub from '@/components/social/SocialMediaIntegrationHub';

export default function SocialMediaIntegrationPage() {
  return (
    <>
      <SEOHead 
        title="Social Media Integration - AmorifyAI"
        description="Connect your social media accounts to enhance your dating profile. Import photos, interests, and personality insights from Instagram, Spotify, and more."
      />
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-4">
                Social Media Integration
              </h1>
              <p className="text-muted-foreground text-lg">
                Connect your social accounts to create a richer, more authentic profile
              </p>
            </div>
            
            <SocialMediaIntegrationHub />
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}