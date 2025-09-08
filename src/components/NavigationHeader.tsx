import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import NotificationBell from './NotificationBell';
import UserPresenceIndicator from './UserPresenceIndicator';
import { 
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Heart, Home, Brain, Target, Zap, Volume2 } from "lucide-react";
import { Link } from "react-router-dom";

interface NavigationHeaderProps {
  showBack?: boolean;
  showHome?: boolean;
  customBackAction?: () => void;
  title?: string;
}

const NavigationHeader = ({ 
  showBack = true, 
  showHome = true, 
  customBackAction,
  title = "AmorifyAI"
}: NavigationHeaderProps) => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleBack = () => {
    if (customBackAction) {
      customBackAction();
    } else {
      navigate(-1);
    }
  };

  const handleHome = () => {
    navigate('/');
  };

  return (
    <div className="flex items-center justify-between p-4 bg-background/80 backdrop-blur-sm border-b border-border/50">
      <div className="flex items-center gap-4">
        {showBack && (
          <Button
            variant="ghost"
            onClick={handleBack}
            className="flex items-center gap-2 hover:bg-muted"
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </Button>
        )}
        
        <Button
          variant="ghost"
          onClick={handleHome}
          className="flex items-center gap-2 hover:bg-muted"
        >
          <Heart className="h-4 w-4 text-primary" />
          <span className="font-semibold bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent">
            {title}
          </span>
        </Button>
      </div>
      
      <div className="flex items-center gap-2">
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="flex items-center gap-2">
              <Menu className="h-4 w-4" />
              Features
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem asChild>
              <Link to="/life-companion" className="flex items-center gap-2">
                <Brain className="h-4 w-4" />
                AI Companion
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/advanced-matching" className="flex items-center gap-2">
                <Zap className="h-4 w-4" />
                Advanced Matching
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/compatibility-matrix" className="flex items-center gap-2">
                <Target className="h-4 w-4" />
                Compatibility Matrix
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/voice-audio" className="flex items-center gap-2">
                <Volume2 className="h-4 w-4" />
                Voice & Audio
              </Link>
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
        
        {/* User presence and notifications */}
        {user && (
          <div className="flex items-center gap-2">
            <UserPresenceIndicator userId={user.id} showLabel={false} />
            <NotificationBell />
          </div>
        )}
        
        {showHome && (
          <Button
            variant="outline"
            onClick={handleHome}
            className="flex items-center gap-2"
          >
            <Home className="h-4 w-4" />
            Home
          </Button>
        )}
      </div>
    </div>
  );
};

export default NavigationHeader;