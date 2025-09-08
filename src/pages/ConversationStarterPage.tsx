import React from 'react';
import { SEOHead } from '@/components/SEOHead';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import ConversationStarterGenerator from '@/components/ai/ConversationStarterGenerator';

export default function ConversationStarterPage() {
  return (
    <>
      <SEOHead 
        title="AI Conversation Starters - AmorifyAI"
        description="Generate personalized conversation starters with AI. Break the ice with perfect opening lines tailored to your matches."
      />
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-4">
                AI Conversation Starters
              </h1>
              <p className="text-muted-foreground text-lg">
                Generate personalized conversation starters that spark meaningful connections
              </p>
            </div>
            
            <ConversationStarterGenerator />
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}