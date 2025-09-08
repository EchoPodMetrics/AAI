import React from 'react';
import { CloakedMatchInterface } from '@/components/CloakedMatchInterface';
import { SEOHead } from '@/components/SEOHead';

const CloakedMatchesPage = () => {
  return (
    <>
      <SEOHead 
        title="AI Compatibility Matches - AmorifyAI"
        description="Discover your AI-analyzed compatibility matches with detailed reports and anonymous interactions until you're ready to reveal your identity."
      />
      <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
        <CloakedMatchInterface />
      </div>
    </>
  );
};

export default CloakedMatchesPage;