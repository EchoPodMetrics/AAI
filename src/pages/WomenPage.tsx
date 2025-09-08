import { useState } from "react";
import Header from "@/components/Header";
import HeroPink from "@/components/HeroPink";
import FeaturesPink from "@/components/FeaturesPink";
import HowItWorks from "@/components/HowItWorks";
import Footer from "@/components/Footer";
import UniversalAIInterface from "@/components/UniversalAIInterface";

import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";

const WomenPage = () => {
  const [showAI, setShowAI] = useState(false);

  return (
    <div className="min-h-screen">
      <Header />
      <HeroPink />
      <FeaturesPink />
      <HowItWorks />
      <Footer />
      
      <ConciergeFloatingButton context="women-experience" />
      <UniversalAIInterface 
        isOpen={showAI}
        onClose={() => setShowAI(false)}
        context="women-experience"
      />
    </div>
  );
};

export default WomenPage;