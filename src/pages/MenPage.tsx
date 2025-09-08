import { useState } from "react";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import HowItWorks from "@/components/HowItWorks";
import Footer from "@/components/Footer";
import UniversalAIInterface from "@/components/UniversalAIInterface";

import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";

const MenPage = () => {
  const [showAI, setShowAI] = useState(false);

  return (
    <div className="min-h-screen">
      <Header />
      <Hero />
      <Features />
      <HowItWorks />
      <Footer />
      
      <ConciergeFloatingButton context="men-experience" />
      <UniversalAIInterface 
        isOpen={showAI}
        onClose={() => setShowAI(false)}
        context="men-experience"
      />
    </div>
  );
};

export default MenPage;