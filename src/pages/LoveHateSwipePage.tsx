import React from 'react';
import { LoveHateSwipeInterface } from '@/components/LoveHateSwipeInterface';
import { SEOHead } from '@/components/SEOHead';

const LoveHateSwipePage = () => {
  return (
    <>
      <SEOHead 
        title="Love Hate Swipe - Discover Your Preferences | AmorifyAI"
        description="Help our AI understand your preferences through our intuitive Love Hate Swipe system. Swipe through lifestyle choices to improve your matches."
      />
      <div className="min-h-screen bg-gradient-to-br from-background to-background/80">
        <div className="container mx-auto px-4 py-8">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent mb-4">
              Love Hate Swipe
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Help our AI understand your preferences by swiping through lifestyle choices. 
              The more you swipe, the better your matches become!
            </p>
          </div>
          <LoveHateSwipeInterface />
        </div>
      </div>
    </>
  );
};

export default LoveHateSwipePage;