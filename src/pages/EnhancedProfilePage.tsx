import React from 'react';
import { SEOHead } from '@/components/SEOHead';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import EnhancedProfileEditor from '@/components/profile/EnhancedProfileEditor';

export default function EnhancedProfilePage() {
  return (
    <>
      <SEOHead 
        title="Edit Profile - AmorifyAI"
        description="Create an outstanding dating profile with AI-powered insights. Optimize your photos, bio, and settings for maximum matches."
      />
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1">
          <EnhancedProfileEditor />
        </main>
        <Footer />
      </div>
    </>
  );
}