import React from 'react';
import { SEOHead } from '@/components/SEOHead';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import PremiumDashboard from '@/components/premium/PremiumDashboard';
import SuccessStories from '@/components/premium/SuccessStories';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function PremiumDashboardPage() {
  return (
    <>
      <SEOHead 
        title="Premium Dashboard - AmorifyAI"
        description="Your premium dating dashboard with AI-powered features, analytics, and personalized insights for dating success."
      />
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-4">
                Premium Dashboard
              </h1>
              <p className="text-muted-foreground text-lg">
                Your complete suite of AI-powered dating tools and insights
              </p>
            </div>
            
            <Tabs defaultValue="dashboard" className="space-y-6">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
                <TabsTrigger value="success">Success Stories</TabsTrigger>
              </TabsList>
              
              <TabsContent value="dashboard" className="space-y-6">
                <PremiumDashboard />
              </TabsContent>
              
              <TabsContent value="success" className="space-y-6">
                <SuccessStories />
              </TabsContent>
            </Tabs>
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}