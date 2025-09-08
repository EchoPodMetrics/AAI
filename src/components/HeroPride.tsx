import { Button } from "@/components/ui/button";
import { Heart, Rainbow } from "lucide-react";
import { useNavigate } from "react-router-dom";
import heroBg from "@/assets/hero-pride.jpg";

const HeroPride = () => {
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
      
      {/* Rainbow Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-pride-red/30 via-pride-yellow/20 via-pride-green/20 via-pride-blue/30 to-pride-purple/40 z-10" />
      
      {/* Content */}
      <div className="relative z-20 container mx-auto px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-6">
            <Rainbow className="h-6 w-6 text-white" />
            <span className="text-white/90 font-medium">Love is Love</span>
            <Rainbow className="h-6 w-6 text-white" />
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Your Authentic
            <span className="block bg-gradient-to-r from-pride-red via-pride-yellow via-pride-green to-pride-purple bg-clip-text text-transparent">
              Love Story Awaits
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-3xl mx-auto leading-relaxed">
            Life is happening now. You can't change your past, and tomorrow isn't guaranteed—but today you can choose authentic connection over another wasted evening scrolling. Your person is out there living in this same moment.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button 
              variant="rainbow" 
              size="lg" 
              className="text-lg px-8 py-4"
              onClick={() => navigate('/signup')}
            >
              <Heart className="h-5 w-5 mr-2" />
              Find Your Person
            </Button>
            <Button 
              variant="rainbow" 
              size="lg" 
              className="text-lg px-8 py-4"
              onClick={() => {
                const featuresSection = document.getElementById('features');
                if (featuresSection) {
                  featuresSection.scrollIntoView({ behavior: 'smooth' });
                }
              }}
            >
              Explore Community
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-white/90">
            <div>
              <div className="text-3xl font-bold mb-2">100%</div>
              <div className="text-sm">Inclusive & Safe</div>
            </div>
            <div>
              <div className="text-3xl font-bold mb-2">All</div>
              <div className="text-sm">Identities Welcome</div>
            </div>
            <div>
              <div className="text-3xl font-bold mb-2">Real</div>
              <div className="text-sm">Authentic Connections</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroPride;