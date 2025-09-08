import { useState } from "react";
import Header from "@/components/Header";
import HeroPride from "@/components/HeroPride";
import FeaturesPride from "@/components/FeaturesPride";
import HowItWorks from "@/components/HowItWorks";
import Footer from "@/components/Footer";
import UniversalAIInterface from "@/components/UniversalAIInterface";

import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";

const PridePage = () => {
  const [showAI, setShowAI] = useState(false);

  return (
    <div className="min-h-screen">
      <Header />
      <HeroPride />
      <FeaturesPride />
      <HowItWorks />
      <Footer />
      
      <ConciergeFloatingButton context="pride-experience" />
      <UniversalAIInterface 
        isOpen={showAI}
        onClose={() => setShowAI(false)}
        context="pride-experience"
      />
    </div>
  );
};

export default PridePage;