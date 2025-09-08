import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Heart, Users, Sparkles, Filter, RefreshCw } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import MatchCard from "./MatchCard";

interface Match {
  id: string;
  name: string;
  age: number;
  location: string;
  profession?: string;
  education?: string;
  bio?: string;
  photos: string[];
  compatibility_score: number;
  distance?: number;
  shared_interests?: string[];
  verification_status?: string;
}

// Mock data for demonstration
const generateMockMatches = (): Match[] => [
  {
    id: "1",
    name: "Sarah",
    age: 28,
    location: "New York, NY",
    profession: "Software Engineer",
    education: "NYU Computer Science",
    bio: "Love hiking, coffee shops, and exploring the city. Looking for someone genuine who shares my passion for adventure and good conversations.",
    photos: ["/api/placeholder/300/400"],
    compatibility_score: 87,
    distance: 3,
    shared_interests: ["hiking", "coffee", "technology", "travel"],
    verification_status: "verified"
  },
  {
    id: "2",
    name: "Emma",
    age: 26,
    location: "Brooklyn, NY",
    profession: "Graphic Designer",
    education: "Parsons School of Design",
    bio: "Creative soul with a love for art, music, and good food. Always up for trying new restaurants or catching a live show.",
    photos: ["/api/placeholder/300/400"],
    compatibility_score: 92,
    distance: 7,
    shared_interests: ["art", "music", "food", "design"],
    verification_status: "verified"
  },
  {
    id: "3",
    name: "Jessica",
    age: 30,
    location: "Manhattan, NY",
    profession: "Marketing Manager",
    education: "Columbia Business School",
    bio: "Ambitious professional who loves yoga, reading, and weekend getaways. Seeking someone who values growth and meaningful connections.",
    photos: ["/api/placeholder/300/400"],
    compatibility_score: 78,
    distance: 5,
    shared_interests: ["yoga", "books", "travel", "fitness"],
    verification_status: "pending"
  },
  {
    id: "4",
    name: "Ashley",
    age: 27,
    location: "Queens, NY",
    profession: "Teacher",
    education: "Teachers College",
    bio: "Passionate educator who loves children, animals, and making a difference. Looking for someone kind-hearted and family-oriented.",
    photos: ["/api/placeholder/300/400"],
    compatibility_score: 83,
    distance: 12,
    shared_interests: ["education", "volunteering", "animals", "family"]
  },
  {
    id: "5",
    name: "Mia",
    age: 25,
    location: "Staten Island, NY",
    profession: "Photographer",
    education: "School of Visual Arts",
    bio: "Capturing life's beautiful moments through my lens. Love nature, spontaneous adventures, and connecting with creative people.",
    photos: ["/api/placeholder/300/400"],
    compatibility_score: 74,
    distance: 18,
    shared_interests: ["photography", "nature", "art", "creativity"]
  },
  {
    id: "6",
    name: "Olivia",
    age: 29,
    location: "Bronx, NY",
    profession: "Nurse",
    education: "Mount Sinai School of Nursing",
    bio: "Healthcare professional with a big heart. Enjoy helping others, cooking, and spending time with friends and family.",
    photos: ["/api/placeholder/300/400"],
    compatibility_score: 81,
    distance: 15,
    shared_interests: ["healthcare", "cooking", "family", "helping others"]
  }
];

export default function EnhancedMatchingSystem() {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("daily");
  const { user } = useAuth();
  const { toast } = useToast();

  useEffect(() => {
    fetchMatches();
  }, []);

  const fetchMatches = async () => {
    setLoading(true);
    // Simulate API call
    setTimeout(() => {
      setMatches(generateMockMatches());
      setLoading(false);
    }, 1000);
  };

  const handleLike = async (matchId: string) => {
    try {
      // In a real app, this would call an API
      console.log('Liked match:', matchId);
      toast({
        title: "Match Liked! 💕",
        description: "Your like has been sent. If they like you back, it's a match!"
      });
      
      // Remove from current view
      setMatches(prev => prev.filter(m => m.id !== matchId));
    } catch (error) {
      console.error('Error liking match:', error);
    }
  };

  const handlePass = async (matchId: string) => {
    try {
      console.log('Passed on match:', matchId);
      setMatches(prev => prev.filter(m => m.id !== matchId));
    } catch (error) {
      console.error('Error passing match:', error);
    }
  };

  const handleMessage = async (matchId: string) => {
    try {
      // Navigate to messages or open chat
      console.log('Message match:', matchId);
      toast({
        title: "Opening Chat",
        description: "Starting conversation..."
      });
    } catch (error) {
      console.error('Error messaging match:', error);
    }
  };

  const handleRefresh = () => {
    fetchMatches();
    toast({
      title: "Refreshing Matches",
      description: "Finding new connections for you..."
    });
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="flex justify-center items-center min-h-[400px]">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl">
      {/* Header */}
      <div className="text-center mb-8">
        <h1 className="text-4xl font-bold bg-gradient-to-r from-primary to-pink-600 bg-clip-text text-transparent mb-4">
          Discover Your Perfect Match
        </h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          AI-powered matching based on compatibility, interests, and preferences
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <Card className="text-center">
          <CardContent className="pt-6">
            <Users className="w-8 h-8 mx-auto text-primary mb-2" />
            <div className="text-2xl font-bold">{matches.length}</div>
            <div className="text-sm text-muted-foreground">New Matches</div>
          </CardContent>
        </Card>
        
        <Card className="text-center">
          <CardContent className="pt-6">
            <Heart className="w-8 h-8 mx-auto text-pink-500 mb-2" />
            <div className="text-2xl font-bold">12</div>
            <div className="text-sm text-muted-foreground">Mutual Likes</div>
          </CardContent>
        </Card>
        
        <Card className="text-center">
          <CardContent className="pt-6">
            <Sparkles className="w-8 h-8 mx-auto text-yellow-500 mb-2" />
            <div className="text-2xl font-bold">89%</div>
            <div className="text-sm text-muted-foreground">Avg Match Score</div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 max-w-md mx-auto mb-8">
          <TabsTrigger value="daily">Daily Picks</TabsTrigger>
          <TabsTrigger value="nearby">Nearby</TabsTrigger>
          <TabsTrigger value="compatible">Most Compatible</TabsTrigger>
        </TabsList>

        <TabsContent value="daily" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-2xl font-semibold">Today's Picks</h2>
            <Button onClick={handleRefresh} variant="outline" size="sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
          </div>
          
          {matches.length === 0 ? (
            <Card className="text-center py-12">
              <CardContent>
                <Heart className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No more matches today!</h3>
                <p className="text-muted-foreground mb-4">
                  Check back tomorrow for fresh daily picks, or try adjusting your preferences.
                </p>
                <Button onClick={handleRefresh}>
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Get More Matches
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {matches.map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  onLike={handleLike}
                  onPass={handlePass}
                  onMessage={handleMessage}
                />
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="nearby" className="space-y-6">
          <h2 className="text-2xl font-semibold">People Nearby</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {matches
              .sort((a, b) => (a.distance || 0) - (b.distance || 0))
              .map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  onLike={handleLike}
                  onPass={handlePass}
                  onMessage={handleMessage}
                />
              ))}
          </div>
        </TabsContent>

        <TabsContent value="compatible" className="space-y-6">
          <h2 className="text-2xl font-semibold">Most Compatible</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {matches
              .sort((a, b) => b.compatibility_score - a.compatibility_score)
              .map((match) => (
                <MatchCard
                  key={match.id}
                  match={match}
                  onLike={handleLike}
                  onPass={handlePass}
                  onMessage={handleMessage}
                />
              ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}