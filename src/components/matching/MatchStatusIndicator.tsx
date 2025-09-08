import React from 'react';
import { Badge } from '@/components/ui/badge';
import { Check, Clock, Eye, Users } from 'lucide-react';

interface MatchStatusIndicatorProps {
  status: 'matched' | 'met_in_person' | 'revealed';
  userConfirmed: boolean;
  otherConfirmed: boolean;
}

export function MatchStatusIndicator({ 
  status, 
  userConfirmed, 
  otherConfirmed 
}: MatchStatusIndicatorProps) {
  const getStatusDisplay = () => {
    switch (status) {
      case 'matched':
        if (userConfirmed && otherConfirmed) {
          return {
            icon: <Users className="w-3 h-3" />,
            text: "Ready for reveal",
            variant: "default" as const,
            description: "Both confirmed meeting - photos available!"
          };
        } else if (userConfirmed) {
          return {
            icon: <Clock className="w-3 h-3" />,
            text: "Waiting for them",
            variant: "secondary" as const,
            description: "Waiting for their confirmation"
          };
        } else if (otherConfirmed) {
          return {
            icon: <Check className="w-3 h-3" />,
            text: "They confirmed",
            variant: "outline" as const,
            description: "Confirm your meeting too!"
          };
        } else {
          return {
            icon: <Users className="w-3 h-3" />,
            text: "New match",
            variant: "outline" as const,
            description: "Meet in person to unlock photos"
          };
        }
      
      case 'met_in_person':
        return {
          icon: <Eye className="w-3 h-3" />,
          text: "Photos unlocked",
          variant: "default" as const,
          description: "Both confirmed - tap to reveal photos"
        };
      
      case 'revealed':
        return {
          icon: <Eye className="w-3 h-3" />,
          text: "Photos revealed",
          variant: "default" as const,
          description: "Photos have been shared"
        };
      
      default:
        return {
          icon: <Users className="w-3 h-3" />,
          text: "Matched",
          variant: "outline" as const,
          description: "New match"
        };
    }
  };

  const { icon, text, variant, description } = getStatusDisplay();

  return (
    <div className="flex flex-col items-center gap-1">
      <Badge variant={variant} className="flex items-center gap-1">
        {icon}
        {text}
      </Badge>
      <p className="text-xs text-muted-foreground text-center">
        {description}
      </p>
    </div>
  );
}