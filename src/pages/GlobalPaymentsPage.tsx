import { useEffect } from "react";
import Header from "@/components/Header";
import { GlobalPaymentSystem } from "@/components/GlobalPaymentSystem";

function useSEO() {
  useEffect(() => {
    const title = "AmorifyAI | Global Payment Options - Secure Worldwide Payments";
    const description = "Choose from multiple secure payment methods available worldwide. We support major credit cards, PayPal, Apple Pay, Google Pay, and regional payment options with local currency and tax handling.";
    document.title = title;

    const metaDesc = document.querySelector('meta[name="description"]') || document.createElement("meta");
    metaDesc.setAttribute("name", "description");
    metaDesc.setAttribute("content", description);
    document.head.appendChild(metaDesc);

    const canonical = document.querySelector('link[rel="canonical"]') || document.createElement("link");
    canonical.setAttribute("rel", "canonical");
    canonical.setAttribute("href", `${window.location.origin}/global-payments`);
    document.head.appendChild(canonical);
  }, []);
}

export default function GlobalPaymentsPage() {
  useSEO();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <Header />
      <main className="container mx-auto px-4 pt-24 pb-16">
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">
            Global Payment Options
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Secure payment methods available worldwide with local currency support, 
            tax compliance, and regional payment preferences.
          </p>
        </div>
        
        <GlobalPaymentSystem />
      </main>
    </div>
  );
}