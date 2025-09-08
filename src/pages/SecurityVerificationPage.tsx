import { useEffect } from "react";
import Header from "@/components/Header";
import { SecurityVerificationHub } from "@/components/SecurityVerificationHub";

function useSEO() {
  useEffect(() => {
    const title = "AmorifyAI | Security Verification Center - Build Trust & Safety";
    const description = "Complete your security verifications: ID, background checks, and health screening. Build trust and unlock premium matching features.";
    document.title = title;

    const metaDesc = document.querySelector('meta[name="description"]') || document.createElement("meta");
    metaDesc.setAttribute("name", "description");
    metaDesc.setAttribute("content", description);
    document.head.appendChild(metaDesc);

    const canonical = document.querySelector('link[rel="canonical"]') || document.createElement("link");
    canonical.setAttribute("rel", "canonical");
    canonical.setAttribute("href", `${window.location.origin}/security-verification`);
    document.head.appendChild(canonical);
  }, []);
}

export default function SecurityVerificationPage() {
  useSEO();

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <Header />
      <main className="container mx-auto px-4 pt-24 pb-16">
        <SecurityVerificationHub />
      </main>
    </div>
  );
}