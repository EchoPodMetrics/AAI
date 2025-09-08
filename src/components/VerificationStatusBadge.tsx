import { Badge } from "@/components/ui/badge";
import { Star, Shield, Check, Clock, X } from "lucide-react";

interface VerificationStatusBadgeProps {
  score: number;
  canReveal?: boolean;
  hasRevealed?: boolean;
  onReveal?: () => void;
}

export function VerificationStatusBadge({ 
  score, 
  canReveal = false, 
  hasRevealed = false, 
  onReveal 
}: VerificationStatusBadgeProps) {
  const getShieldLevel = (score: number) => {
    if (score === 5) return { level: "Platinum Shield", color: "bg-purple-500", textColor: "text-purple-600" };
    if (score === 4) return { level: "Gold Shield", color: "bg-yellow-500", textColor: "text-yellow-600" };
    if (score === 3) return { level: "Silver Shield", color: "bg-gray-400", textColor: "text-gray-600" };
    if (score === 2) return { level: "Bronze Shield", color: "bg-amber-600", textColor: "text-amber-600" };
    if (score === 1) return { level: "Basic Shield", color: "bg-blue-500", textColor: "text-blue-600" };
    return { level: "Unverified", color: "bg-red-400", textColor: "text-red-600" };
  };

  const { level, color, textColor } = getShieldLevel(score);

  return (
    <div className="flex items-center gap-3">
      <Badge 
        variant="secondary" 
        className={`${color} text-white flex items-center gap-1 px-3 py-1`}
      >
        <Shield className="h-3 w-3" />
        {level}
      </Badge>
      
      <div className="flex items-center gap-1">
        {[...Array(5)].map((_, i) => (
          <Shield
            key={i}
            className={`h-4 w-4 ${
              i < score ? `${textColor} fill-current` : "text-gray-300"
            }`}
          />
        ))}
        <span className="text-xs font-medium ml-1 text-muted-foreground">
          {score}/5
        </span>
      </div>

      {canReveal && !hasRevealed && (
        <button
          onClick={onReveal}
          className="text-xs px-3 py-1 bg-primary text-primary-foreground rounded-md hover:bg-primary/90 transition-colors"
        >
          Reveal Details ($5)
        </button>
      )}

      {hasRevealed && (
        <Badge variant="outline" className="text-green-600 border-green-600">
          <Check className="h-3 w-3 mr-1" />
          Revealed
        </Badge>
      )}
    </div>
  );
}