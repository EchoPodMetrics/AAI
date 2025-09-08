import Header from "@/components/Header";
import Footer from "@/components/Footer";
import AdvancedMatchingDashboard from "@/components/matching/AdvancedMatchingDashboard";
import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";

export default function AdvancedMatchingPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
      <Header />
      
      <main className="pt-20 container mx-auto px-4 pb-12">
        <AdvancedMatchingDashboard />
      </main>

      <Footer />
      <ConciergeFloatingButton />
    </div>
  );
}