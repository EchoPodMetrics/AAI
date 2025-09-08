import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { 
  Heart, 
  MessageCircle, 
  Users, 
  Target, 
  BookOpen,
  TrendingUp,
  CheckCircle,
  Play
} from 'lucide-react';

interface CoachingModule {
  id: string;
  title: string;
  description: string;
  category: string;
  duration: string;
  progress: number;
  difficulty: 'Beginner' | 'Intermediate' | 'Advanced';
  status: 'locked' | 'available' | 'in_progress' | 'completed';
}

interface CoachingTip {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
}

export default function RelationshipCoachingHub() {
  const [activeTab, setActiveTab] = useState('modules');

  const coachingModules: CoachingModule[] = [
    {
      id: '1',
      title: 'First Impressions That Last',
      description: 'Learn how to create memorable first impressions on dates and in conversations',
      category: 'Communication',
      duration: '15 mins',
      progress: 100,
      difficulty: 'Beginner',
      status: 'completed'
    },
    {
      id: '2',
      title: 'Authentic Conversation Starters',
      description: 'Master the art of starting meaningful conversations naturally',
      category: 'Communication',
      duration: '20 mins',
      progress: 60,
      difficulty: 'Beginner',
      status: 'in_progress'
    },
    {
      id: '3',
      title: 'Reading Body Language Cues',
      description: 'Understand non-verbal communication and attraction signals',
      category: 'Dating Skills',
      duration: '25 mins',
      progress: 0,
      difficulty: 'Intermediate',
      status: 'available'
    },
    {
      id: '4',
      title: 'Building Emotional Connection',
      description: 'Develop deeper emotional intimacy in relationships',
      category: 'Relationship Skills',
      duration: '30 mins',
      progress: 0,
      difficulty: 'Advanced',
      status: 'locked'
    }
  ];

  const dailyTips: CoachingTip[] = [
    {
      id: '1',
      title: 'The 36-Hour Rule',
      content: 'Wait at least 36 hours before following up after a great first date. This creates healthy anticipation and shows you have a life outside of dating.',
      category: 'Dating Strategy',
      tags: ['timing', 'follow-up', 'first dates']
    },
    {
      id: '2',
      title: 'Mirror Their Energy',
      content: 'Match your date\'s communication style and energy level. If they\'re texting short messages, keep yours concise too. This builds natural rapport.',
      category: 'Communication',
      tags: ['texting', 'rapport', 'mirroring']
    },
    {
      id: '3',
      title: 'Quality Over Quantity',
      content: 'Focus on having fewer, more meaningful conversations rather than messaging multiple people superficially. Depth creates stronger connections.',
      category: 'Mindset',
      tags: ['focus', 'connection', 'quality']
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'available': return 'bg-yellow-100 text-yellow-800';
      case 'locked': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Beginner': return 'bg-green-100 text-green-800';
      case 'Intermediate': return 'bg-yellow-100 text-yellow-800';
      case 'Advanced': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Heart className="h-5 w-5" />
            Relationship Coaching Hub
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="modules">Learning Modules</TabsTrigger>
              <TabsTrigger value="tips">Daily Tips</TabsTrigger>
              <TabsTrigger value="progress">Progress</TabsTrigger>
            </TabsList>

            <TabsContent value="modules" className="space-y-4">
              <div className="grid gap-4">
                {coachingModules.map((module) => (
                  <Card key={module.id} className="border-l-4 border-l-primary">
                    <CardContent className="p-4">
                      <div className="space-y-3">
                        <div className="flex justify-between items-start">
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <h3 className="font-medium">{module.title}</h3>
                              <Badge className={`text-xs ${getStatusColor(module.status)}`}>
                                {module.status.replace('_', ' ')}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground mb-2">{module.description}</p>
                            <div className="flex gap-2 text-xs">
                              <Badge variant="outline">{module.category}</Badge>
                              <Badge className={`${getDifficultyColor(module.difficulty)}`}>
                                {module.difficulty}
                              </Badge>
                              <span className="text-muted-foreground">{module.duration}</span>
                            </div>
                          </div>
                          <Button 
                            size="sm" 
                            disabled={module.status === 'locked'}
                            variant={module.status === 'completed' ? 'outline' : 'default'}
                          >
                            {module.status === 'completed' ? (
                              <>
                                <CheckCircle className="mr-2 h-4 w-4" />
                                Review
                              </>
                            ) : (
                              <>
                                <Play className="mr-2 h-4 w-4" />
                                {module.status === 'in_progress' ? 'Continue' : 'Start'}
                              </>
                            )}
                          </Button>
                        </div>
                        
                        {module.progress > 0 && (
                          <div className="space-y-1">
                            <div className="flex justify-between text-xs">
                              <span>Progress</span>
                              <span>{module.progress}%</span>
                            </div>
                            <Progress value={module.progress} className="h-2" />
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="tips" className="space-y-4">
              <div className="space-y-4">
                <h3 className="font-medium">Today's Coaching Tips</h3>
                {dailyTips.map((tip) => (
                  <Card key={tip.id}>
                    <CardContent className="p-4">
                      <div className="space-y-2">
                        <div className="flex justify-between items-start">
                          <h4 className="font-medium">{tip.title}</h4>
                          <Badge variant="outline" className="text-xs">
                            {tip.category}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{tip.content}</p>
                        <div className="flex gap-1 flex-wrap">
                          {tip.tags.map((tag, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              #{tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="progress" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4 text-center">
                    <BookOpen className="h-8 w-8 mx-auto mb-2 text-primary" />
                    <div className="text-2xl font-bold">4</div>
                    <div className="text-sm text-muted-foreground">Modules Available</div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4 text-center">
                    <TrendingUp className="h-8 w-8 mx-auto mb-2 text-green-600" />
                    <div className="text-2xl font-bold">40%</div>
                    <div className="text-sm text-muted-foreground">Overall Progress</div>
                  </CardContent>
                </Card>
                
                <Card>
                  <CardContent className="p-4 text-center">
                    <Target className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                    <div className="text-2xl font-bold">7</div>
                    <div className="text-sm text-muted-foreground">Day Streak</div>
                  </CardContent>
                </Card>
              </div>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Learning Path</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Communication Skills</span>
                      <span>80%</span>
                    </div>
                    <Progress value={80} className="h-2" />
                    
                    <div className="flex justify-between text-sm">
                      <span>Dating Skills</span>
                      <span>30%</span>
                    </div>
                    <Progress value={30} className="h-2" />
                    
                    <div className="flex justify-between text-sm">
                      <span>Relationship Skills</span>
                      <span>10%</span>
                    </div>
                    <Progress value={10} className="h-2" />
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}