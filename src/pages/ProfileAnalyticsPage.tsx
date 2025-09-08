import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProfileAnalysisDashboard from "@/components/analytics/ProfileAnalysisDashboard";
import ProfileOptimizationTips from "@/components/analytics/ProfileOptimizationTips";
import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function ProfileAnalyticsPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
      <Header />
      
      <main className="pt-20 container mx-auto px-4 pb-12">
        <Tabs defaultValue="analytics" className="w-full">
          <TabsList className="grid w-full grid-cols-2 max-w-md mx-auto mb-8">
            <TabsTrigger value="analytics">AI Analytics</TabsTrigger>
            <TabsTrigger value="optimization">Optimization Tips</TabsTrigger>
          </TabsList>
          
          <TabsContent value="analytics">
            <ProfileAnalysisDashboard />
          </TabsContent>
          
          <TabsContent value="optimization">
            <div className="max-w-4xl mx-auto">
              <div className="text-center mb-8">
                <h1 className="text-3xl font-bold mb-4">
                  Profile Optimization
                  <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"> Center</span>
                </h1>
                <p className="text-muted-foreground max-w-2xl mx-auto">
                  Follow these AI-powered recommendations to maximize your dating success.
                </p>
              </div>
              <ProfileOptimizationTips />
            </div>
          </TabsContent>
        </Tabs>
      </main>

      <Footer />
      <ConciergeFloatingButton />
    </div>
  );
}