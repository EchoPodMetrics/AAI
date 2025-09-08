import React from 'react';
import BiometricAuth from '@/components/BiometricAuth';
import { SEOHead } from '@/components/SEOHead';

const SecurityPage = () => {
  return (
    <>
      <SEOHead 
        title="Advanced Security - Biometric Authentication | AmorifyAI"
        description="Protect your AmorifyAI account with advanced biometric authentication including fingerprint and facial recognition."
      />
      <div className="min-h-screen bg-gradient-to-br from-background to-muted/20">
        <div className="container mx-auto px-4 py-8">
          <BiometricAuth />
        </div>
      </div>
    </>
  );
};

export default SecurityPage;