import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Brain, Heart, Target, Zap, Users, TrendingUp, Sparkles, MessageCircle } from "lucide-react";
import { useSmartMatching } from "@/hooks/useSmartMatching";

export default function AdvancedMatchingDashboard() {
  const [activeAlgorithm, setActiveAlgorithm] = useState("ai_optimized");
  const [matchLimit, setMatchLimit] = useState([10]);
  const [ageRange, setAgeRange] = useState([25, 35]);
  const [locationRadius, setLocationRadius] = useState([25]);
  const { loading, matches, analysis, findMatches, analyzeCompatibility } = useSmartMatching();

  const algorithms = [
    {
      id: "ai_optimized",
      name: "AI-Optimized Matching",
      icon: Brain,
      description: "Advanced AI considers multiple compatibility factors",
      color: "primary"
    },
    {
      id: "personality_based",
      name: "Personality Matching",
      icon: Heart,
      description: "Deep personality compatibility analysis",
      color: "secondary"
    },
    {
      id: "interest_matching",
      name: "Interest Alignment",
      icon: Target,
      description: "Matches based on shared hobbies and interests",
      color: "accent"
    }
  ];

  const handleFindMatches = async () => {
    const preferences = {
      age_range_min: ageRange[0],
      age_range_max: ageRange[1],
      location_radius: locationRadius[0]
    };

    await findMatches(activeAlgorithm, preferences, matchLimit[0]);
  };

  const handleAnalyzeMatch = async (matchedUserId: string) => {
    await analyzeCompatibility(matchedUserId, "deep_compatibility");
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-4">
          Advanced Matching
          <span className="bg-gradient-to-r from-primary to-secondary bg-clip-text text-transparent"> Algorithm</span>
        </h1>
        <p className="text-muted-foreground max-w-2xl mx-auto">
          Discover your perfect matches using AI-powered compatibility analysis and advanced matching algorithms.
        </p>
      </div>

      <Tabs defaultValue="discover" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="discover">Discover Matches</TabsTrigger>
          <TabsTrigger value="results">Match Results</TabsTrigger>
          <TabsTrigger value="preferences">Preferences</TabsTrigger>
        </TabsList>

        <TabsContent value="discover" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Choose Your Matching Algorithm</CardTitle>
              <CardDescription>
                Select the algorithm that best matches your dating preferences
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                {algorithms.map((algo) => {
                  const Icon = algo.icon;
                  return (
                    <Card
                      key={algo.id}
                      className={`cursor-pointer transition-all duration-200 ${
                        activeAlgorithm === algo.id 
                          ? 'ring-2 ring-primary bg-primary/5' 
                          : 'hover:shadow-md'
                      }`}
                      onClick={() => setActiveAlgorithm(algo.id)}
                    >
                      <CardContent className="p-4 text-center">
                        <Icon className={`h-8 w-8 mx-auto mb-3 text-${algo.color}`} />
                        <h3 className="font-semibold mb-2">{algo.name}</h3>
                        <p className="text-sm text-muted-foreground">{algo.description}</p>
                        {activeAlgorithm === algo.id && (
                          <Badge className="mt-2">Selected</Badge>
                        )}
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Search Parameters</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Number of Matches: {matchLimit[0]}
                  </label>
                  <Slider
                    value={matchLimit}
                    onValueChange={setMatchLimit}
                    max={50}
                    min={5}
                    step={5}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Age Range: {ageRange[0]} - {ageRange[1]}
                  </label>
                  <Slider
                    value={ageRange}
                    onValueChange={setAgeRange}
                    max={65}
                    min={18}
                    step={1}
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Location Radius: {locationRadius[0]}km
                  </label>
                  <Slider
                    value={locationRadius}
                    onValueChange={setLocationRadius}
                    max={100}
                    min={5}
                    step={5}
                    className="w-full"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Zap className="h-5 w-5 text-primary" />
                  AI Matching Engine
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="text-center">
                    <Button
                      onClick={handleFindMatches}
                      disabled={loading}
                      size="lg"
                      className="w-full"
                    >
                      {loading ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                          Finding Matches...
                        </>
                      ) : (
                        <>
                          <Sparkles className="h-4 w-4 mr-2" />
                          Find My Matches
                        </>
                      )}
                    </Button>
                  </div>

                  <div className="text-sm text-muted-foreground text-center">
                    Using {algorithms.find(a => a.id === activeAlgorithm)?.name}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="results" className="space-y-6">
          {matches.length === 0 ? (
            <Card>
              <CardContent className="text-center py-12">
                <Users className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                <h3 className="text-lg font-semibold mb-2">No Matches Yet</h3>
                <p className="text-muted-foreground">
                  Use the Discover tab to find your perfect matches!
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {matches.map((match, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">
                        {match.profile?.display_name || "Anonymous"}
                      </CardTitle>
                      <Badge variant="secondary">
                        {match.compatibility_score}% Match
                      </Badge>
                    </div>
                    <CardDescription>
                      Age {match.profile?.age} • {match.profile?.location}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <Progress value={match.compatibility_score} className="h-2" />
                      
                      <div>
                        <h4 className="text-sm font-semibold mb-2">Bio</h4>
                        <p className="text-sm text-muted-foreground">
                          {match.profile?.bio?.slice(0, 100) || "No bio available"}
                          {(match.profile?.bio?.length || 0) > 100 && "..."}
                        </p>
                      </div>

                      <div>
                        <h4 className="text-sm font-semibold mb-2">Key Factors</h4>
                        <div className="space-y-1">
                          {match.factors?.slice(0, 2).map((factor, i) => (
                            <div key={i} className="text-xs text-muted-foreground">
                              • {factor}
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleAnalyzeMatch(match.profile?.user_id)}
                          disabled={loading}
                          className="flex-1"
                        >
                          <TrendingUp className="h-3 w-3 mr-1" />
                          Analyze
                        </Button>
                        <Button size="sm" className="flex-1">
                          <MessageCircle className="h-3 w-3 mr-1" />
                          Message
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {analysis && (
            <Card>
              <CardHeader>
                <CardTitle>Compatibility Analysis Results</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-4">
                    <div className="text-3xl font-bold text-primary">
                      {analysis.compatibility_score}%
                    </div>
                    <div>
                      <h4 className="font-semibold">Overall Compatibility</h4>
                      <p className="text-sm text-muted-foreground">
                        {analysis.analysis_type} Analysis
                      </p>
                    </div>
                  </div>

                  <Progress value={analysis.compatibility_score} className="h-3" />

                  <div>
                    <h4 className="font-semibold mb-2">Analysis</h4>
                    <p className="text-sm text-muted-foreground">
                      {typeof analysis.analysis === 'string' 
                        ? analysis.analysis.slice(0, 300) + "..."
                        : "Detailed compatibility analysis completed"
                      }
                    </p>
                  </div>

                  {analysis.recommendations && (
                    <div>
                      <h4 className="font-semibold mb-2">Recommendations</h4>
                      <ul className="space-y-1">
                        {analysis.recommendations.map((rec, i) => (
                          <li key={i} className="text-sm text-muted-foreground">
                            • {rec}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="preferences" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Matching Preferences</CardTitle>
              <CardDescription>
                Customize your preferences to get better matches
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Relationship Type
                    </label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select relationship type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="serious">Serious Relationship</SelectItem>
                        <SelectItem value="casual">Casual Dating</SelectItem>
                        <SelectItem value="friends">Friends First</SelectItem>
                        <SelectItem value="unsure">Not Sure Yet</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Education Level Importance
                    </label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select importance" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="very">Very Important</SelectItem>
                        <SelectItem value="somewhat">Somewhat Important</SelectItem>
                        <SelectItem value="not">Not Important</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Lifestyle Preferences
                    </label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select lifestyle" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="active">Very Active</SelectItem>
                        <SelectItem value="moderate">Moderately Active</SelectItem>
                        <SelectItem value="relaxed">Relaxed Lifestyle</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Communication Style
                    </label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select style" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="frequent">Frequent Communication</SelectItem>
                        <SelectItem value="moderate">Moderate Communication</SelectItem>
                        <SelectItem value="minimal">Minimal Communication</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>

              <div className="mt-6">
                <Button className="w-full">
                  Save Preferences
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}