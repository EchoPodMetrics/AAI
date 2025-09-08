import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  MessageCircle, 
  User, 
  Heart, 
  Zap, 
  Camera,
  TrendingUp,
  Send,
  Bot
} from 'lucide-react';
import { useDatingCoach } from '@/hooks/useDatingCoach';

const coachPersonalities = [
  { id: 'supportive', name: 'Supportive Coach', icon: '🤗', description: 'Encouraging and empathetic' },
  { id: 'direct', name: 'Direct Coach', icon: '🎯', description: 'Straight-forward honest feedback' },
  { id: 'playful', name: 'Playful Coach', icon: '😄', description: 'Fun and energetic approach' },
  { id: 'strategic', name: 'Strategic Coach', icon: '🧠', description: 'Data-driven analytical advice' }
];

const sessionTypes = [
  { 
    id: 'profile_review' as const, 
    name: 'Profile Review', 
    icon: <User className="w-5 h-5" />,
    description: 'Get personalized feedback on your dating profile'
  },
  { 
    id: 'conversation_tips' as const, 
    name: 'Conversation Tips', 
    icon: <MessageCircle className="w-5 h-5" />,
    description: 'Learn how to start and maintain engaging conversations'
  },
  { 
    id: 'date_prep' as const, 
    name: 'Date Preparation', 
    icon: <Heart className="w-5 h-5" />,
    description: 'Get ready for your upcoming dates with confidence'
  },
  { 
    id: 'confidence_building' as const, 
    name: 'Confidence Building', 
    icon: <Zap className="w-5 h-5" />,
    description: 'Build self-confidence and overcome dating anxiety'
  }
];

export default function DatingCoachInterface() {
  const {
    activeSession,
    profileAnalysis,
    loading,
    coachPersonality,
    setCoachPersonality,
    startCoachingSession,
    sendMessageToCoach,
    getProfileAnalysis,
    endSession
  } = useDatingCoach();

  const [message, setMessage] = useState('');

  const handleSendMessage = async () => {
    if (!message.trim()) return;
    
    await sendMessageToCoach(message);
    setMessage('');
  };

  if (activeSession) {
    return (
      <Card className="h-[600px] flex flex-col">
        <CardHeader className="flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bot className="w-6 h-6 text-primary" />
              <div>
                <CardTitle>AI Dating Coach</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {sessionTypes.find(t => t.id === activeSession.session_type)?.name} Session
                </p>
              </div>
            </div>
            <Button variant="outline" onClick={endSession}>
              End Session
            </Button>
          </div>
        </CardHeader>
        
        <CardContent className="flex-1 flex flex-col p-0">
          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {activeSession.messages.map((msg, index) => (
                <div
                  key={index}
                  className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[80%] rounded-lg p-3 ${
                      msg.role === 'user'
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted'
                    }`}
                  >
                    <p className="text-sm">{msg.content}</p>
                    {msg.insights && msg.insights.length > 0 && (
                      <div className="mt-2 space-y-1">
                        {msg.insights.map((insight, i) => (
                          <Badge key={i} variant="secondary" className="text-xs">
                            💡 {insight}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
          
          <div className="p-4 border-t">
            <div className="flex gap-2">
              <Input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Type your message..."
                onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              />
              <Button onClick={handleSendMessage} disabled={loading}>
                <Send className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Coach Personality Selection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="w-5 h-5" />
            Choose Your AI Coach Personality
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {coachPersonalities.map((personality) => (
              <Card 
                key={personality.id}
                className={`cursor-pointer transition-all ${
                  coachPersonality === personality.id 
                    ? 'ring-2 ring-primary bg-primary/5' 
                    : 'hover:bg-muted/50'
                }`}
                onClick={() => setCoachPersonality(personality.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{personality.icon}</span>
                    <div>
                      <h3 className="font-semibold">{personality.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {personality.description}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Profile Analysis */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5" />
              Profile Analysis
            </CardTitle>
            <Button onClick={getProfileAnalysis} disabled={loading}>
              <Camera className="w-4 h-4 mr-2" />
              Analyze Profile
            </Button>
          </div>
        </CardHeader>
        {profileAnalysis && (
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="text-3xl font-bold text-primary">
                  {profileAnalysis.overall_score}/100
                </div>
                <div>
                  <p className="font-semibold">Overall Profile Score</p>
                  <p className="text-sm text-muted-foreground">
                    Based on completeness and attractiveness
                  </p>
                </div>
              </div>
              
              <Separator />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold text-green-600 mb-2">Strengths</h4>
                  <ul className="space-y-1">
                    {profileAnalysis.strengths.map((strength, index) => (
                      <li key={index} className="text-sm flex items-start gap-2">
                        <span className="text-green-500 mt-0.5">✓</span>
                        {strength}
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-semibold text-orange-600 mb-2">Areas to Improve</h4>
                  <ul className="space-y-1">
                    {profileAnalysis.improvement_areas.map((area, index) => (
                      <li key={index} className="text-sm flex items-start gap-2">
                        <span className="text-orange-500 mt-0.5">!</span>
                        {area}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        )}
      </Card>

      {/* Coaching Sessions */}
      <Card>
        <CardHeader>
          <CardTitle>Start a Coaching Session</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {sessionTypes.map((session) => (
              <Card 
                key={session.id}
                className="cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => startCoachingSession(session.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="text-primary mt-1">
                      {session.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold mb-1">{session.name}</h3>
                      <p className="text-sm text-muted-foreground">
                        {session.description}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}