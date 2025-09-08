import React from 'react';
import { SEOHead } from '@/components/SEOHead';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import SmartMatchingDashboard from '@/components/SmartMatchingDashboard';

export default function SmartMatchingPage() {
  return (
    <>
      <SEOHead 
        title="Smart Matching - AmorifyAI"
        description="AI-powered smart matching with advanced compatibility analysis. Find your perfect match with our intelligent matching algorithm."
      />
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8">
          <SmartMatchingDashboard />
        </main>
        <Footer />
      </div>
    </>
  );
}