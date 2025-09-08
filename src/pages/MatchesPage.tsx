import Header from "@/components/Header";
import Footer from "@/components/Footer";
import EnhancedMatchingSystem from "@/components/matching/EnhancedMatchingSystem";
import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";

export default function MatchesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
      <Header />
      
      <main className="pt-20">
        <EnhancedMatchingSystem />
      </main>

      <Footer />
      <ConciergeFloatingButton />
    </div>
  );
}