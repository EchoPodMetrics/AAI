import React from 'react';
import { SEOHead } from '@/components/SEOHead';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import UserAnalyticsDashboard from '@/components/analytics/UserAnalyticsDashboard';

export default function UserAnalyticsPage() {
  return (
    <>
      <SEOHead 
        title="Your Dating Analytics - AmorifyAI"
        description="Deep insights into your dating journey with AI-powered analytics. Track your profile performance, engagement metrics, and success predictions."
      />
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1">
          <UserAnalyticsDashboard />
        </main>
        <Footer />
      </div>
    </>
  );
}