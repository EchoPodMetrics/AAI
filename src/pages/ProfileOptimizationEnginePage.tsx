import React from 'react';
import { SEOHead } from '@/components/SEOHead';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ProfileOptimizationEngine from '@/components/ai/ProfileOptimizationEngine';

export default function ProfileOptimizationEnginePage() {
  return (
    <>
      <SEOHead 
        title="AI Profile Optimization - AmorifyAI"
        description="AI-powered profile optimization engine. Get personalized suggestions to improve your dating profile and increase your match success rate."
      />
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-4">
                AI Profile Optimization
              </h1>
              <p className="text-muted-foreground text-lg">
                Get AI-powered insights to create the perfect dating profile
              </p>
            </div>
            
            <ProfileOptimizationEngine />
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}