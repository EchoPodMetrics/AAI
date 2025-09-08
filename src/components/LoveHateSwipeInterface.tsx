import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Heart, X, Meh, ShieldCheck, ArrowUp, ArrowDown, ArrowLeft, ArrowRight, Brain, Lightbulb } from 'lucide-react';
import { useLoveHateSwipe } from '@/hooks/useLoveHateSwipe';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import swipeGuideImage from '@/assets/swipe-guide.png';

interface SwipeItem {
  id: string;
  category: string;
  item_name: string;
  image_url: string;
  display_name: string;
  description?: string;
  scenario?: string;
  question_variation?: number;
  is_scenario?: boolean;
}

export const LoveHateSwipeInterface = () => {
  const { user } = useAuth();
  const {
    currentItems,
    swipesRemaining,
    loading,
    subscriptionTier,
    initializeSwipeSession,
    recordSwipe,
    purchaseSwipes,
    loadNextBatch,
  } = useLoveHateSwipe();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [swipeDirection, setSwipeDirection] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState(false);

  useEffect(() => {
    if (user) {
      initializeSwipeSession();
    }
  }, [user]);

  const currentItem = currentItems[currentIndex];

  const handleSwipe = async (direction: 'love' | 'hate' | 'indifferent' | 'not_for_me_but_okay') => {
    if (!currentItem) return;

    setSwipeDirection(direction);

    try {
      await recordSwipe(currentItem.id, direction);
      
      setTimeout(() => {
        if (currentIndex < currentItems.length - 1) {
          setCurrentIndex(currentIndex + 1);
        } else {
          loadNextBatch();
          setCurrentIndex(0);
        }
        setSwipeDirection(null);
      }, 300);

      // Show feedback
      const messages = {
        love: 'Love it! ❤️',
        hate: 'Not your thing! 👎',
        indifferent: 'Neutral noted! 😐',
        not_for_me_but_okay: 'Good to know! 👌'
      };
      
      toast.success(messages[direction]);
    } catch (error) {
      setSwipeDirection(null);
      toast.error('Failed to record swipe');
    }
  };

  const getSwipeColor = (direction: string) => {
    switch (direction) {
      case 'love': return 'text-green-500';
      case 'hate': return 'text-red-500';
      case 'indifferent': return 'text-yellow-500';
      case 'not_for_me_but_okay': return 'text-blue-500';
      default: return '';
    }
  };

  const getSwipeIcon = (direction: string) => {
    switch (direction) {
      case 'love': return <Heart className="w-6 h-6" />;
      case 'hate': return <X className="w-6 h-6" />;
      case 'indifferent': return <Meh className="w-6 h-6" />;
      case 'not_for_me_but_okay': return <ShieldCheck className="w-6 h-6" />;
    }
  };

  if (!user) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold mb-4">Please sign in to use Love Hate Swipe</h2>
        <p className="text-muted-foreground">You need an account to help our AI learn your preferences.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="text-center py-12">
        <div className="animate-pulse">
          <div className="w-80 h-96 bg-muted rounded-lg mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading your personalized preferences...</p>
        </div>
      </div>
    );
  }

  if (subscriptionTier === 'free' || swipesRemaining === 0) {
    return (
      <div className="text-center py-12">
        <Card className="max-w-md mx-auto p-6">
          <h2 className="text-2xl font-semibold mb-4">
            {subscriptionTier === 'free' ? 'Premium Feature' : 'No Swipes Remaining'}
          </h2>
          <p className="text-muted-foreground mb-6">
            {subscriptionTier === 'free' 
              ? 'Love Hate Swipe is available for paid subscribers. Help our AI learn your preferences!'
              : 'You\'ve used all your swipes. Purchase more to continue discovering your preferences!'
            }
          </p>
          <Button 
            onClick={() => purchaseSwipes(10)}
            className="w-full"
          >
            Purchase 10 Swipes - $1.00
          </Button>
        </Card>
      </div>
    );
  }

  if (!currentItem) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-semibold mb-4">All caught up!</h2>
        <p className="text-muted-foreground mb-6">
          You've swiped through all available items. Check back later for more!
        </p>
        <Button onClick={loadNextBatch}>
          Load More Items
        </Button>
      </div>
    );
  }

  return (
    <div className="max-w-md mx-auto">
      {/* AI Learning Explanation */}
      <div className="mb-6 p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/30 dark:to-purple-950/30 rounded-lg border border-blue-200 dark:border-blue-800">
        <div className="flex items-start space-x-3">
          <Brain className="w-6 h-6 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <h3 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">AI Learning in Progress</h3>
            <p className="text-sm text-blue-700 dark:text-blue-200 mb-2">
              Don't worry if you change your mind! Our AI learns from patterns over time and will present 
              the same questions with variations to understand if you're mood-decisive or certain about preferences.
            </p>
            <div className="flex items-center space-x-2 text-xs text-blue-600 dark:text-blue-300">
              <Lightbulb className="w-4 h-4" />
              <span>The more you swipe, the better your matches become!</span>
            </div>
          </div>
        </div>
      </div>

      {/* Swipe Guide */}
      <div className="mb-6">
        <Button
          variant="outline"
          onClick={() => setShowGuide(!showGuide)}
          className="w-full mb-3"
        >
          {showGuide ? 'Hide' : 'Show'} Swipe Guide
        </Button>
        
        {showGuide && (
          <Card className="p-4 mb-4">
            <div className="text-center mb-4">
              <img 
                src={swipeGuideImage} 
                alt="Swipe Direction Guide" 
                className="w-full max-w-xs mx-auto rounded-lg"
              />
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="flex items-center space-x-2 text-red-600">
                <ArrowLeft className="w-4 h-4" />
                <span>Swipe Left: HATE</span>
              </div>
              <div className="flex items-center space-x-2 text-green-600">
                <ArrowRight className="w-4 h-4" />
                <span>Swipe Right: LOVE</span>
              </div>
              <div className="flex items-center space-x-2 text-yellow-600">
                <ArrowUp className="w-4 h-4" />
                <span>Swipe Up: INDIFFERENT</span>
              </div>
              <div className="flex items-center space-x-2 text-blue-600">
                <ArrowDown className="w-4 h-4" />
                <span>Swipe Down: NOT FOR ME BUT OK</span>
              </div>
            </div>
          </Card>
        )}
      </div>

      {/* Swipes remaining indicator */}
      <div className="mb-6">
        <div className="flex justify-between items-center mb-2">
          <span className="text-sm text-muted-foreground">Swipes Remaining</span>
          <Badge variant="secondary">
            {subscriptionTier === 'premium' || subscriptionTier === 'enterprise' ? 'Unlimited' : swipesRemaining}
          </Badge>
        </div>
        {subscriptionTier !== 'premium' && subscriptionTier !== 'enterprise' && (
          <Progress value={(swipesRemaining / 10) * 100} className="h-2" />
        )}
      </div>

      {/* Swipe Card */}
      <div className="relative">
        <div key={currentItem.id}>
          <Card className="overflow-hidden shadow-lg">
            <div className="aspect-square bg-muted relative">
              <img
                src={currentItem.image_url}
                alt={currentItem.display_name}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 left-4">
                <Badge variant="secondary" className="capitalize">
                  {currentItem.category}
                </Badge>
              </div>
              
              {swipeDirection && (
                <div className={`absolute inset-0 flex items-center justify-center bg-black/50 ${getSwipeColor(swipeDirection)}`}>
                  <div className="text-center">
                    {getSwipeIcon(swipeDirection)}
                    <p className="mt-2 font-semibold text-white">
                      {swipeDirection === 'love' && 'LOVE'}
                      {swipeDirection === 'hate' && 'HATE'}
                      {swipeDirection === 'indifferent' && 'INDIFFERENT'}
                      {swipeDirection === 'not_for_me_but_okay' && 'NOT FOR ME BUT OK'}
                    </p>
                  </div>
                </div>
              )}
            </div>
            
            <div className="p-4">
              <h3 className="text-xl font-semibold mb-2">{currentItem.display_name}</h3>
              {currentItem.description && (
                <p className="text-sm text-muted-foreground">{currentItem.description}</p>
              )}
            </div>
          </Card>
        </div>
      </div>

      {/* Swipe Instructions */}
      <div className="mt-6 text-center text-sm text-muted-foreground">
        <p className="mb-4">Swipe or tap to express your preference:</p>
      </div>

      {/* Action Buttons */}
      <div className="grid grid-cols-2 gap-3 mt-4">
        <Button
          variant="outline"
          className="h-16 text-red-600 border-red-200 hover:bg-red-50"
          onClick={() => handleSwipe('hate')}
          disabled={!!swipeDirection}
        >
          <X className="w-5 h-5 mr-2" />
          Hate
        </Button>
        
        <Button
          variant="outline"
          className="h-16 text-green-600 border-green-200 hover:bg-green-50"
          onClick={() => handleSwipe('love')}
          disabled={!!swipeDirection}
        >
          <Heart className="w-5 h-5 mr-2" />
          Love
        </Button>
        
        <Button
          variant="outline"
          className="h-16 text-yellow-600 border-yellow-200 hover:bg-yellow-50"
          onClick={() => handleSwipe('indifferent')}
          disabled={!!swipeDirection}
        >
          <Meh className="w-5 h-5 mr-2" />
          Indifferent
        </Button>
        
        <Button
          variant="outline"
          className="h-16 text-blue-600 border-blue-200 hover:bg-blue-50 text-xs"
          onClick={() => handleSwipe('not_for_me_but_okay')}
          disabled={!!swipeDirection}
        >
          <ShieldCheck className="w-5 h-5 mr-2" />
          Not for me but OK
        </Button>
      </div>

      {/* Purchase more swipes */}
      {subscriptionTier === 'pay_as_you_go' && swipesRemaining < 5 && (
        <div className="mt-6 text-center">
          <Button 
            variant="outline" 
            onClick={() => purchaseSwipes(10)}
            className="w-full"
          >
            Purchase 10 More Swipes - $1.00
          </Button>
        </div>
      )}
    </div>
  );
};