import { useNavigate } from "react-router-dom";
import { Heart } from "lucide-react";

const Footer = () => {
  const navigate = useNavigate();
  
  return (
    <footer className="bg-gradient-to-r from-love-red to-love-dark text-white py-16">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <Heart className="h-8 w-8" />
              <span className="text-2xl font-bold">AmorifyAI</span>
            </div>
            <p className="text-white/80 leading-relaxed">
              Time is precious. History can't be changed, the future may never come—so make this moment count with life connections beyond the surface. Connect through personality, values, and genuine compatibility.
            </p>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Product</h3>
            <ul className="space-y-2 text-white/80">
              <li><button onClick={() => navigate('/')} className="hover:text-white transition-colors">Choose Experience</button></li>
              <li><button onClick={() => navigate('/profile-assistance')} className="hover:text-white transition-colors">Profile Setup</button></li>
              <li><button onClick={() => navigate('/subscription')} className="hover:text-white transition-colors">Subscription Plans</button></li>
              <li><button onClick={() => navigate('/verification')} className="hover:text-white transition-colors">Verification</button></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Support</h3>
            <ul className="space-y-2 text-white/80">
              <li><button onClick={() => navigate('/help')} className="hover:text-white transition-colors">Help Center</button></li>
              <li><button onClick={() => navigate('/safety')} className="hover:text-white transition-colors">Safety Tips</button></li>
              <li><button onClick={() => navigate('/contact')} className="hover:text-white transition-colors">Contact Us</button></li>
              <li><button onClick={() => navigate('/community')} className="hover:text-white transition-colors">Community</button></li>
            </ul>
          </div>
          
          <div>
            <h3 className="font-semibold mb-4">Legal</h3>
            <ul className="space-y-2 text-white/80">
              <li><button onClick={() => navigate('/privacy')} className="hover:text-white transition-colors">Privacy Policy</button></li>
              <li><button onClick={() => navigate('/terms')} className="hover:text-white transition-colors">Terms of Service</button></li>
              <li><button onClick={() => navigate('/cookies')} className="hover:text-white transition-colors">Cookie Policy</button></li>
              <li><button onClick={() => navigate('/data-protection')} className="hover:text-white transition-colors">Data Protection</button></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-white/20 pt-8 flex flex-col md:flex-row justify-between items-center">
          <p className="text-white/80 mb-4 md:mb-0">
            © 2024 AmorifyAI. All rights reserved.
          </p>
          <p className="text-white/80 text-sm">
            Made with ❤️ for meaningful connections
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;