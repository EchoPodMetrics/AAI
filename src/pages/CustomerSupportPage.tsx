import Header from "@/components/Header";
import { CustomerSupportHub } from "@/components/CustomerSupportHub";
import { SEOHead } from "@/components/SEOHead";

export default function CustomerSupportPage() {
  return (
    <>
      <SEOHead 
        title="Customer Support Hub - AmorifyAI"
        description="Get help with your AmorifyAI account. Access support tickets, live chat, and comprehensive assistance for all your dating app needs."
      />
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="container mx-auto px-4 pt-24 pb-16">
          <CustomerSupportHub />
        </main>
      </div>
    </>
  );
}