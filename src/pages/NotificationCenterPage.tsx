import React from 'react';
import { SEOHead } from '@/components/SEOHead';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import NotificationCenter from '@/components/notifications/NotificationCenter';

export default function NotificationCenterPage() {
  return (
    <>
      <SEOHead 
        title="Notification Center - AmorifyAI"
        description="Manage your notifications and stay updated with matches, messages, and dating activity. Customize your notification preferences."
      />
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1">
          <NotificationCenter />
        </main>
        <Footer />
      </div>
    </>
  );
}