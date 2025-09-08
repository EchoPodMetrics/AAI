import { Button } from "@/components/ui/button";
import { Heart } from "lucide-react";
import { useNavigate, Link } from "react-router-dom";

const Header = () => {
  const navigate = useNavigate();
  
  return (
    <header className="fixed top-0 w-full z-50 bg-white/80 backdrop-blur-lg border-b border-border">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Heart className="h-8 w-8 text-primary" />
          <button 
            onClick={() => navigate('/')}
            className="text-2xl font-bold bg-gradient-to-r from-love-red to-love-dark bg-clip-text text-transparent hover:opacity-80 transition-opacity"
          >
            AmorifyAI
          </button>
        </div>
        
        <nav className="hidden md:flex items-center gap-8">
          <button 
            onClick={() => navigate('/')}
            className="text-foreground hover:text-primary transition-colors font-medium"
          >
            Choose Experience
          </button>
          <Link 
            to="/profile-assistance"
            data-testid="nav-profile-assistance"
            className="text-foreground hover:text-primary transition-colors font-medium"
          >
            Profile Setup
          </Link>
          <Link 
            to="/subscription" 
            data-testid="nav-subscribe"
            className="inline-flex items-center px-4 py-2 rounded-md border text-foreground hover:text-primary transition-colors font-medium"
          >
            Subscribe
          </Link>
          <Link 
            to="/persona"
            data-testid="nav-persona"
            className="text-foreground hover:text-primary transition-colors font-medium"
          >
            Persona
          </Link>
          <Link 
            to="/discover"
            data-testid="nav-discover"
            className="text-foreground hover:text-primary transition-colors font-medium"
          >
            Discover
          </Link>
          <Link 
            to="/messages"
            data-testid="nav-messages"
            className="text-foreground hover:text-primary transition-colors font-medium"
          >
            Messages
          </Link>
        </nav>
        
        <div className="flex items-center gap-4">
          <Button 
            variant="ghost" 
            onClick={() => navigate('/')}
            className="md:hidden font-medium"
          >
            Home
          </Button>
          <Button variant="ghost" onClick={() => navigate('/login')} className="font-medium">Sign In</Button>
          <Button variant="hero" onClick={() => navigate('/signup')} className="font-semibold">Get Started</Button>
        </div>
      </div>
    </header>
  );
};

export default Header;