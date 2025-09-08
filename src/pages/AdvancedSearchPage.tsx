import React from 'react';
import { SEOHead } from '@/components/SEOHead';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import AdvancedSearchFilters from '@/components/search/AdvancedSearchFilters';
import PremiumFeatureGate from '@/components/subscription/PremiumFeatureGate';
import ConciergeFloatingButton from '@/components/ConciergeFloatingButton';

export default function AdvancedSearchPage() {
  return (
    <>
      <SEOHead 
        title="Advanced Search - AmorifyAI"
        description="Find your perfect match with advanced search filters. Search by interests, education, lifestyle preferences, and compatibility scores."
      />
      <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
        <Header />
        <main className="pt-20">
          <PremiumFeatureGate
            feature="advanced_search"
            featureName="Advanced Search"
            description="Use precise filters to find matches based on education, interests, lifestyle, and compatibility"
            requiredTier="Premium"
          >
            <AdvancedSearchFilters />
          </PremiumFeatureGate>
        </main>
        <Footer />
        <ConciergeFloatingButton />
      </div>
    </>
  );
}