import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { MessageCircle, X, Sparkles, Zap, Menu } from 'lucide-react';
import { useConciergePersonality } from '@/hooks/useConciergePersonality';
import { useNavigate } from 'react-router-dom';
import UniversalAIInterface from './UniversalAIInterface';
import ConciergeQuickActions from './ConciergeQuickActions';
import { cn } from '@/lib/utils';

interface ConciergeFloatingButtonProps {
  className?: string;
  context?: string;
}

const ConciergeFloatingButton: React.FC<ConciergeFloatingButtonProps> = ({ 
  className,
  context = 'general' 
}) => {
  const [chatOpen, setChatOpen] = useState(false);
  const [quickActionsOpen, setQuickActionsOpen] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [lastScrollY, setLastScrollY] = useState(0);
  const { activePersonality, hasSelectedPersonality } = useConciergePersonality();
  const navigate = useNavigate();

  // Auto-hide on scroll down, show on scroll up
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollY = window.scrollY;
      
      if (currentScrollY > lastScrollY && currentScrollY > 100) {
        setIsVisible(false); // Hide when scrolling down
      } else {
        setIsVisible(true); // Show when scrolling up
      }
      
      setLastScrollY(currentScrollY);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [lastScrollY]);

  if (!hasSelectedPersonality()) {
    return (
      <div className={cn(
        "fixed bottom-6 right-6 z-40 transition-all duration-300",
        isVisible ? "translate-y-0 opacity-100" : "translate-y-16 opacity-0",
        className
      )}>
        <Button
          onClick={() => navigate('/subscription')}
          className="h-12 w-12 rounded-full shadow-lg bg-gradient-to-r from-primary/20 to-secondary/20 border-2 border-primary/30 hover:from-primary/30 hover:to-secondary/30"
          size="icon"
        >
          <Sparkles className="h-5 w-5 text-primary" />
        </Button>
      </div>
    );
  }

  return (
    <>
      {/* Main Floating Button Group */}
      <div className={cn(
        "fixed bottom-6 right-6 z-40 transition-all duration-300 flex flex-col-reverse gap-3",
        isVisible ? "translate-y-0 opacity-100" : "translate-y-16 opacity-0",
        className
      )}>
        
        {/* Quick Actions Button */}
        <Button
          onClick={() => setQuickActionsOpen(true)}
          className="h-12 w-12 rounded-full shadow-lg bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 border-2 border-white/20"
          size="icon"
        >
          <Zap className="h-5 w-5 text-white" />
        </Button>

        {/* Main Chat Button */}
        <Button
          onClick={() => setChatOpen(true)}
          className={cn(
            "h-14 w-14 rounded-full shadow-lg relative",
            "bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70",
            "border-2 border-white/20 transition-all duration-200 hover:scale-110"
          )}
          size="icon"
        >
          {activePersonality ? (
            <span className="text-xl animate-pulse">{activePersonality.avatar_emoji}</span>
          ) : (
            <MessageCircle className="h-6 w-6" />
          )}
          
          {/* Notification Pulse */}
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse"></div>
        </Button>
      </div>

      {/* Pulse Animations */}
      <div className={cn(
        "fixed bottom-6 right-6 z-30 transition-all duration-300",
        isVisible ? "opacity-100" : "opacity-0"
      )}>
        <div className="h-14 w-14 rounded-full bg-primary/20 animate-ping absolute"></div>
        <div className="h-14 w-14 rounded-full bg-primary/10 animate-ping absolute animation-delay-1000"></div>
      </div>

      {/* AI Chat Interface */}
      <UniversalAIInterface
        isOpen={chatOpen}
        onClose={() => setChatOpen(false)}
        context={context}
        showPersonality={true}
      />

      {/* Quick Actions Modal */}
      {quickActionsOpen && (
        <ConciergeQuickActions
          onClose={() => setQuickActionsOpen(false)}
          context={context}
        />
      )}
    </>
  );
};

export default ConciergeFloatingButton;