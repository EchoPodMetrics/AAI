import { Button } from "@/components/ui/button";
import { Heart, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
import heroBg from "@/assets/hero-pink.jpg";

const HeroPink = () => {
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
      
      {/* Pink Purple Gradient Overlay */}
      <div className="absolute inset-0 bg-gradient-to-br from-pink-400/30 via-purple-400/20 to-transparent z-10" />
      
      {/* Content */}
      <div className="relative z-20 container mx-auto px-4 text-center">
        <div className="max-w-4xl mx-auto">
          <div className="flex items-center justify-center gap-2 mb-6">
            <Sparkles className="h-6 w-6 text-white" />
            <span className="text-white/90 font-medium">AI-Powered Love Intelligence</span>
            <Sparkles className="h-6 w-6 text-white" />
          </div>
          
          <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 leading-tight">
            Connections That
            <span className="block bg-gradient-to-r from-pink-200 to-purple-200 bg-clip-text text-transparent">
              Actually Last
            </span>
          </h1>
          
          <p className="text-xl md:text-2xl text-white/90 mb-8 max-w-3xl mx-auto leading-relaxed">
            Your time is precious—don't waste another moment on apps that lead nowhere. The future isn't promised, but right now you can choose to invest in connections that honor the present moment and build toward something beautiful.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
            <Button 
              variant="love" 
              size="lg" 
              className="text-lg px-8 py-4 bg-gradient-to-r from-pink-500 to-purple-600 hover:from-pink-600 hover:to-purple-700"
              onClick={() => navigate('/signup')}
            >
              <Heart className="h-5 w-5 mr-2" />
              Start Something Real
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
              Why We're Different
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-white/90">
            <div>
              <div className="text-3xl font-bold mb-2">3x</div>
              <div className="text-sm">Longer Relationships</div>
            </div>
            <div>
              <div className="text-3xl font-bold mb-2">95%</div>
              <div className="text-sm">Meaningful Connection Rate</div>
            </div>
            <div>
              <div className="text-3xl font-bold mb-2">Forever</div>
              <div className="text-sm">Partnership Focus</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroPink;