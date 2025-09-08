import React, { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useDailyMatches, type DailyMatch } from "@/hooks/useDailyMatches";
import DailyMatchesCard from "./DailyMatchesCard";
import { 
  Heart, 
  Star, 
  RotateCcw, 
  TrendingUp, 
  Users, 
  Calendar,
  Sparkles,
  Target
} from "lucide-react";

export default function DailyMatchesDashboard() {
  const [activeTab, setActiveTab] = useState("matches");
  const [matchStats, setMatchStats] = useState<any>(null);
  
  const { 
    loading, 
    matches, 
    getDailyMatches, 
    generateDailyMatches, 
    getMatchStats 
  } = useDailyMatches();

  useEffect(() => {
    loadMatchesAndStats();
  }, []);

  const loadMatchesAndStats = async () => {
    await getDailyMatches();
    const stats = await getMatchStats();
    setMatchStats(stats);
  };

  const handleGenerateNewMatches = async () => {
    await generateDailyMatches(10);
    await loadMatchesAndStats();
  };

  const handleMatchAction = (matchId: string, action: 'like' | 'pass' | 'super_like') => {
    loadMatchesAndStats(); // Refresh stats after action
  };

  const getPendingMatches = () => {
    return matches.filter(match => match.status === 'pending');
  };

  const getLikedMatches = () => {
    return matches.filter(match => match.status === 'liked' || match.status === 'super_liked');
  };

  const getPassedMatches = () => {
    return matches.filter(match => match.status === 'passed');
  };

  const StatCard = ({ 
    title, 
    value, 
    subtitle, 
    icon: Icon, 
    color = "primary" 
  }: { 
    title: string; 
    value: string | number; 
    subtitle?: string; 
    icon: any; 
    color?: string;
  }) => (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
            {subtitle && (
              <p className="text-xs text-muted-foreground mt-1">{subtitle}</p>
            )}
          </div>
          <Icon className={`h-8 w-8 text-${color}`} />
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
        <div>
          <h1 className="text-3xl font-bold">Daily Matches</h1>
          <p className="text-muted-foreground">
            Discover your perfect matches with AI-powered compatibility
          </p>
        </div>
        
        <Button 
          onClick={handleGenerateNewMatches}
          disabled={loading}
          className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600"
        >
          <Sparkles className="w-4 h-4 mr-2" />
          Generate New Matches
        </Button>
      </div>

      {/* Stats Cards */}
      {matchStats && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Matches"
            value={matchStats.total}
            subtitle="All time"
            icon={Users}
            color="blue-500"
          />
          <StatCard
            title="Likes Given"
            value={matchStats.likes}
            subtitle="Hearts sent"
            icon={Heart}
            color="red-500"
          />
          <StatCard
            title="Super Likes"
            value={matchStats.super_likes}
            subtitle="Special attention"
            icon={Star}
            color="yellow-500"
          />
          <StatCard
            title="Success Rate"
            value={`${matchStats.success_rate}%`}
            subtitle="Mutual matches"
            icon={Target}
            color="green-500"
          />
        </div>
      )}

      {/* Match Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="matches">
            Today's Matches ({getPendingMatches().length})
          </TabsTrigger>
          <TabsTrigger value="liked">
            <Heart className="w-4 h-4 mr-1" />
            Liked ({getLikedMatches().length})
          </TabsTrigger>
          <TabsTrigger value="passed">
            Passed ({getPassedMatches().length})
          </TabsTrigger>
          <TabsTrigger value="analytics">
            <TrendingUp className="w-4 h-4 mr-1" />
            Analytics
          </TabsTrigger>
        </TabsList>

        <TabsContent value="matches" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="w-5 h-5 mr-2" />
                Today's Matches
                <Badge variant="secondary" className="ml-2">
                  {getPendingMatches().length} pending
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="animate-pulse">
                      <div className="aspect-[3/4] bg-muted rounded-lg mb-4" />
                      <div className="space-y-2">
                        <div className="h-4 bg-muted rounded w-3/4" />
                        <div className="h-3 bg-muted rounded w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : getPendingMatches().length === 0 ? (
                <div className="text-center py-12">
                  <Heart className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No matches today</h3>
                  <p className="text-muted-foreground mb-4">
                    Generate new matches to discover potential connections
                  </p>
                  <Button onClick={handleGenerateNewMatches} disabled={loading}>
                    <RotateCcw className="w-4 h-4 mr-2" />
                    Generate Matches
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {getPendingMatches().map((match) => (
                    <DailyMatchesCard 
                      key={match.id} 
                      match={match}
                      onAction={handleMatchAction}
                    />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="liked" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Heart className="w-5 h-5 mr-2 text-red-500" />
                Liked Matches
              </CardTitle>
            </CardHeader>
            <CardContent>
              {getLikedMatches().length === 0 ? (
                <div className="text-center py-12">
                  <Heart className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No likes yet</h3>
                  <p className="text-muted-foreground">
                    Start swiping to show interest in potential matches
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {getLikedMatches().map((match) => (
                    <DailyMatchesCard key={match.id} match={match} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="passed" className="mt-6">
          <Card>
            <CardHeader>
              <CardTitle>Passed Matches</CardTitle>
            </CardHeader>
            <CardContent>
              {getPassedMatches().length === 0 ? (
                <div className="text-center py-12">
                  <Users className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No passed matches</h3>
                  <p className="text-muted-foreground">
                    Matches you pass on will appear here
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {getPassedMatches().map((match) => (
                    <DailyMatchesCard key={match.id} match={match} />
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="mt-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Match Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {matchStats && (
                  <>
                    <div>
                      <div className="flex justify-between mb-2">
                        <span>Success Rate</span>
                        <span>{matchStats.success_rate}%</span>
                      </div>
                      <Progress value={matchStats.success_rate} className="h-2" />
                    </div>
                    
                    <div>
                      <div className="flex justify-between mb-2">
                        <span>Like Rate</span>
                        <span>{matchStats.total > 0 ? Math.round((matchStats.likes / matchStats.total) * 100) : 0}%</span>
                      </div>
                      <Progress 
                        value={matchStats.total > 0 ? (matchStats.likes / matchStats.total) * 100 : 0} 
                        className="h-2" 
                      />
                    </div>
                    
                    <div>
                      <div className="flex justify-between mb-2">
                        <span>Super Like Usage</span>
                        <span>{matchStats.total > 0 ? Math.round((matchStats.super_likes / matchStats.total) * 100) : 0}%</span>
                      </div>
                      <Progress 
                        value={matchStats.total > 0 ? (matchStats.super_likes / matchStats.total) * 100 : 0} 
                        className="h-2" 
                      />
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Matching Tips</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-4 bg-blue-50 dark:bg-blue-950 rounded-lg">
                    <h4 className="font-semibold text-blue-900 dark:text-blue-100 mb-2">
                      🎯 Improve Your Success Rate
                    </h4>
                    <p className="text-sm text-blue-800 dark:text-blue-200">
                      Complete your profile and add recent photos to increase match quality
                    </p>
                  </div>
                  
                  <div className="p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                    <h4 className="font-semibold text-green-900 dark:text-green-100 mb-2">
                      ⭐ Use Super Likes Wisely
                    </h4>
                    <p className="text-sm text-green-800 dark:text-green-200">
                      Save super likes for profiles you're genuinely excited about
                    </p>
                  </div>
                  
                  <div className="p-4 bg-purple-50 dark:bg-purple-950 rounded-lg">
                    <h4 className="font-semibold text-purple-900 dark:text-purple-100 mb-2">
                      💬 Start Conversations
                    </h4>
                    <p className="text-sm text-purple-800 dark:text-purple-200">
                      When you match, send a personalized message within 24 hours
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}