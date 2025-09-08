import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Hero from "@/components/Hero";
import Features from "@/components/Features";
import HowItWorks from "@/components/HowItWorks";
import Footer from "@/components/Footer";
import ConciergeFloatingButton from "@/components/ConciergeFloatingButton";
import VoiceInterface from "@/components/VoiceInterface";

const Index = () => {
  const navigate = useNavigate();
  
  return (
    <div className="min-h-screen">
      <Header />
      <Hero />
      <Features />
      <HowItWorks />
      <div className="bg-gradient-to-r from-primary/10 to-secondary/10 py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Ready to Start Your Journey?</h2>
          <p className="text-muted-foreground mb-8 max-w-2xl mx-auto">
            Join thousands who've found meaningful connections through our personality-first approach
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <button 
              onClick={() => navigate('/signup')}
              className="px-8 py-3 bg-gradient-to-r from-love-red to-love-dark text-white font-semibold rounded-md hover:shadow-lg transition-all duration-300"
            >
              Sign Up Now
            </button>
            <button 
              onClick={() => navigate('/')}
              className="px-8 py-3 border border-primary text-primary font-semibold rounded-md hover:bg-primary/5 transition-colors"
            >
              Choose Your Experience
            </button>
          </div>
        </div>
      </div>
      <Footer />
      <ConciergeFloatingButton context="general" />
      <VoiceInterface onSpeakingChange={() => {}} />
    </div>
  );
};

export default Index;
