import React from 'react';
import { SEOHead } from '@/components/SEOHead';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { LaunchCountdown } from '@/components/LaunchCountdown';

export default function LaunchCountdownPage() {
  return (
    <>
      <SEOHead 
        title="Launch Countdown - AmorifyAI"
        description="The countdown to the world's most advanced AI-powered dating platform has begun."
      />
      <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5 flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl md:text-6xl font-bold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent mb-4">
                The Future of Love
              </h1>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto mb-6">
                AmorifyAI is about to revolutionize how people find meaningful connections. 
                The countdown has begun for the world's most advanced AI-powered dating platform.
              </p>
            </div>

            <LaunchCountdown />
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}