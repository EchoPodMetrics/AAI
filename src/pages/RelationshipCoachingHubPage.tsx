import React from 'react';
import { SEOHead } from '@/components/SEOHead';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import RelationshipCoachingHub from '@/components/coaching/RelationshipCoachingHub';

export default function RelationshipCoachingHubPage() {
  return (
    <>
      <SEOHead 
        title="Relationship Coaching Hub - AmorifyAI"
        description="Professional relationship coaching with AI-powered insights. Learn dating skills, communication, and relationship building."
      />
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-4">
                Relationship Coaching Hub
              </h1>
              <p className="text-muted-foreground text-lg">
                Master the art of dating and relationships with expert guidance
              </p>
            </div>
            
            <RelationshipCoachingHub />
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}