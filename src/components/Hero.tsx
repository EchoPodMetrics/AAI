import { Button } from "@/components/ui/button";
import { Heart, Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import heroBg from "@/assets/hero-connection.jpg";

const Hero = () => {
  const navigate = useNavigate();
  
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
      {/* Background Image */}
      <div 
        className="absolute inset-0 z-0"
        style={{
          backgroundImage: `url(${heroBg})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        }}
      />
      
      {/* Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-love-red/40 via-love-dark/60 to-love-dark/80 z-10" />
      
      {/* Content */}
      <div className="relative z-20 container mx-auto px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-6">
            <EyeOff className="h-6 w-6 text-white" />
            <span className="text-white/90 font-medium">Love Beyond Looks</span>
            <EyeOff className="h-6 w-6 text-white" />
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Beyond Hookups,
            <span className="block bg-gradient-to-r from-love-red to-white bg-clip-text text-transparent">
              Beyond Surface
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-3xl mx-auto leading-relaxed">
            Time is your most valuable commodity. Stop wasting it on apps where looks come first. Here, no photos until you're both ready to meet—connect through verified identity, shared values, and genuine conversation. Like "Love is Blind" but for real life.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button 
              variant="love" 
              size="lg" 
              className="text-lg px-8 py-4"
              onClick={() => navigate('/signup')}
            >
              <Heart className="h-5 w-5 mr-2" />
              Find Your Forever Person
            </Button>
            <Button 
              variant="love" 
              size="lg" 
              className="text-lg px-8 py-4"
              onClick={() => {
                const featuresSection = document.getElementById('features');
                if (featuresSection) {
                  featuresSection.scrollIntoView({ behavior: 'smooth' });
                }
              }}
            >
              Discover True Connection
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-white/90">
            <div>
              <div className="text-3xl font-bold mb-2">90%</div>
              <div className="text-sm">Find Lasting Connections</div>
            </div>
            <div>
              <div className="text-3xl font-bold mb-2">Zero</div>
              <div className="text-sm">Shallow Interactions</div>
            </div>
            <div>
              <div className="text-3xl font-bold mb-2">Deep</div>
              <div className="text-sm">Soul-Level Bonds</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;