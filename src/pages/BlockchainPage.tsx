import Header from "@/components/Header";
import Footer from "@/components/Footer";
import BlockchainIntegration from "@/components/BlockchainIntegration";
import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";

export default function BlockchainPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
      <Header />
      
      <main className="pt-20 container mx-auto px-4 pb-12">
        <BlockchainIntegration />
      </main>

      <Footer />
      <ConciergeFloatingButton />
    </div>
  );
}