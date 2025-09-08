import React from 'react';
import { SEOHead } from '@/components/SEOHead';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import LaunchReadinessChecker from '@/components/launch/LaunchReadinessChecker';
import LaunchSequence from '@/components/launch/LaunchSequence';
import LiveStatusPage from '@/components/launch/LiveStatusPage';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Rocket, 
  BarChart3, 
  Users, 
  Heart,
  Globe,
  Sparkles,
  Target
} from 'lucide-react';

export default function LaunchCommandCenterPage() {
  const launchStats = [
    { label: 'Features Ready', value: '50+', icon: <Sparkles className="h-5 w-5" />, color: 'text-purple-600' },
    { label: 'Launch Readiness', value: '96%', icon: <Target className="h-5 w-5" />, color: 'text-green-600' },
    { label: 'Global Markets', value: '195', icon: <Globe className="h-5 w-5" />, color: 'text-blue-600' },
    { label: 'Expected Users', value: '10K+', icon: <Users className="h-5 w-5" />, color: 'text-orange-600' },
  ];

  return (
    <>
      <SEOHead 
        title="Launch Command Center - AmorifyAI"
        description="Mission control for the ultimate dating app launch. Monitor readiness, initiate launch sequence, and prepare for global deployment."
      />
      <div className="min-h-screen bg-background flex flex-col">
        <Header />
        <main className="flex-1 container mx-auto px-4 py-8">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-8">
              <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-4">
                🚀 Launch Command Center 🚀
              </h1>
              <p className="text-muted-foreground text-lg mb-6">
                Mission Control for the Ultimate Dating App Launch
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                {launchStats.map((stat, index) => (
                  <Card key={index} className="border-2">
                    <CardContent className="p-4 text-center">
                      <div className={`flex justify-center mb-2 ${stat.color}`}>
                        {stat.icon}
                      </div>
                      <div className="text-2xl font-bold">{stat.value}</div>
                      <div className="text-sm text-muted-foreground">{stat.label}</div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
            
            <Tabs defaultValue="readiness" className="space-y-6">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="readiness">Launch Readiness</TabsTrigger>
                <TabsTrigger value="sequence">Launch Sequence</TabsTrigger>
                <TabsTrigger value="status">Live Status</TabsTrigger>
              </TabsList>
              
              <TabsContent value="readiness" className="space-y-6">
                <LaunchReadinessChecker />
              </TabsContent>
              
              <TabsContent value="sequence" className="space-y-6">
                <LaunchSequence />
              </TabsContent>
              
              <TabsContent value="status" className="space-y-6">
                <LiveStatusPage />
              </TabsContent>
            </Tabs>

            <Card className="mt-8 bg-gradient-to-r from-yellow-50 to-orange-50 border-yellow-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-yellow-800">
                  <Heart className="h-6 w-6" />
                  Mission Statement
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center space-y-4">
                  <p className="text-lg text-yellow-700">
                    We're about to launch the world's most advanced AI-powered dating platform.
                  </p>
                  <p className="text-yellow-600">
                    With 50+ premium features, AI matching, relationship coaching, and real-time analytics,
                    AmorifyAI will revolutionize how people find meaningful connections.
                  </p>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
                    <div className="text-center">
                      <Badge className="mb-2 bg-red-100 text-red-800">❤️ Love First</Badge>
                      <p className="text-sm">Helping people find genuine connections</p>
                    </div>
                    <div className="text-center">
                      <Badge className="mb-2 bg-blue-100 text-blue-800">🤖 AI Powered</Badge>
                      <p className="text-sm">Intelligent matching and conversation assistance</p>
                    </div>
                    <div className="text-center">
                      <Badge className="mb-2 bg-green-100 text-green-800">🌍 Global Impact</Badge>
                      <p className="text-sm">Connecting hearts worldwide</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
        <Footer />
      </div>
    </>
  );
}