import React from 'react';
import { SEOHead } from '@/components/SEOHead';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import UserBehaviorAnalytics from '@/components/analytics/UserBehaviorAnalytics';

export default function UserBehaviorAnalyticsPage() {
  return (
    <>
      <SEOHead 
        title="Dating Analytics Dashboard - AmorifyAI"
        description="Advanced analytics and insights for your dating profile. Track your success metrics, optimize your approach, and get AI-powered recommendations."
      />
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-4">
                Your Dating Analytics
              </h1>
              <p className="text-muted-foreground text-lg">
                Comprehensive insights to optimize your dating success
              </p>
            </div>
            
            <UserBehaviorAnalytics />
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}