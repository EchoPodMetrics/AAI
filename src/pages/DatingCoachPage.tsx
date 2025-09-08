import React from 'react';
import { SEOHead } from '@/components/SEOHead';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import DatingCoachInterface from '@/components/DatingCoachInterface';

export default function DatingCoachPage() {
  return (
    <>
      <SEOHead 
        title="AI Dating Coach - AmorifyAI"
        description="Get personalized dating advice from our AI coach. Profile reviews, conversation tips, date preparation, and confidence building."
      />
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-4">
                AI Dating Coach
              </h1>
              <p className="text-muted-foreground text-lg">
                Get personalized dating advice and coaching from our AI experts
              </p>
            </div>
            
            <DatingCoachInterface />
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}