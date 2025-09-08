import React from 'react';
import { SEOHead } from '@/components/SEOHead';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import DatePlanningAssistant from '@/components/dating/DatePlanningAssistant';

export default function DatePlanningAssistantPage() {
  return (
    <>
      <SEOHead 
        title="Date Planning Assistant - AmorifyAI"
        description="AI-powered date planning assistant. Get personalized date ideas based on your preferences, budget, and interests."
      />
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-4">
                Date Planning Assistant
              </h1>
              <p className="text-muted-foreground text-lg">
                Get personalized date ideas tailored to your preferences and budget
              </p>
            </div>
            
            <DatePlanningAssistant />
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}