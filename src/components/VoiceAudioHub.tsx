import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Mic, 
  Phone, 
  MessageCircle, 
  Volume2, 
  Settings,
  Headphones,
  Radio,
  Zap,
  Clock,
  Star
} from 'lucide-react';
import VoiceConversationInterface from './VoiceConversationInterface';
import PersonalityVoiceSample from './PersonalityVoiceSample';
import NavigationHeader from './NavigationHeader';
import { useConciergePersonality } from '@/hooks/useConciergePersonality';
import { useNavigate } from 'react-router-dom';

const VoiceAudioHub = () => {
  const { hasSelectedPersonality, activePersonality } = useConciergePersonality();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('voice-call');

  const features = [
    {
      id: 'voice-call',
      title: 'Voice Conversations',
      description: 'Real-time voice chat with your AI concierge',
      icon: Phone,
      available: true,
      premium: false
    },
    {
      id: 'voice-messages',
      title: 'Voice Messages',
      description: 'Send and receive voice messages',
      icon: Mic,
      available: true,
      premium: false
    },
    {
      id: 'audio-coaching',
      title: 'Audio Coaching',
      description: 'Guided audio sessions for dating confidence',
      icon: Headphones,
      available: true,
      premium: true
    },
    {
      id: 'ambient-sounds',
      title: 'Date Ambiance',
      description: 'Curated background sounds for virtual dates',
      icon: Radio,
      available: false,
      premium: true
    }
  ];

  const VoiceMessagesComponent = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Mic className="h-5 w-5" />
          Voice Messages
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-center py-8">
          <Mic className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Voice Messages Coming Soon</h3>
          <p className="text-muted-foreground mb-4">
            Send voice notes to your matches and receive personalized audio responses from your concierge
          </p>
          <Badge variant="outline">In Development</Badge>
        </div>
      </CardContent>
    </Card>
  );

  const AudioCoachingComponent = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Headphones className="h-5 w-5" />
          Audio Coaching Sessions
          <Badge className="ml-2">Premium</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4">
          {[
            {
              title: 'Confidence Building',
              duration: '15 min',
              description: 'Build dating confidence with guided meditation and affirmations'
            },
            {
              title: 'Conversation Skills',
              duration: '20 min', 
              description: 'Practice conversation starters and learn active listening'
            },
            {
              title: 'First Date Prep',
              duration: '12 min',
              description: 'Guided preparation for your upcoming first dates'
            }
          ].map((session, index) => (
            <div key={index} className="p-4 border rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-medium">{session.title}</h4>
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Clock className="h-3 w-3" />
                  {session.duration}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground mb-3">{session.description}</p>
              <Button variant="outline" className="w-full">
                <Headphones className="h-4 w-4 mr-2" />
                Start Session
              </Button>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );

  const AmbientSoundsComponent = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Radio className="h-5 w-5" />
          Date Ambiance
          <Badge className="ml-2">Coming Soon</Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="text-center py-8">
          <Radio className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Curated Audio Experiences</h3>
          <p className="text-muted-foreground mb-4">
            Set the perfect mood for virtual dates with ambient sounds, music, and conversation prompts
          </p>
          <div className="grid grid-cols-2 gap-2 mb-4">
            {['Cozy Cafe', 'Ocean Waves', 'City Night', 'Forest Walk'].map((mood) => (
              <Badge key={mood} variant="outline" className="justify-center py-2">
                {mood}
              </Badge>
            ))}
          </div>
          <Badge variant="outline">In Development</Badge>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background/95 to-primary/5">
      <NavigationHeader title="Voice & Audio Hub" />
      
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <Card className="mb-6 bg-gradient-to-r from-purple-500/10 to-pink-500/10">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center gap-3 text-2xl">
              <Volume2 className="h-6 w-6 text-purple-600" />
              Voice & Audio Communication
            </CardTitle>
            <p className="text-muted-foreground">
              Connect through voice with your AI concierge and matches
            </p>
          </CardHeader>
        </Card>

        {/* Features Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {features.map((feature) => {
            const IconComponent = feature.icon;
            return (
              <Card 
                key={feature.id}
                className={`cursor-pointer transition-all hover:shadow-md ${
                  activeTab === feature.id ? 'ring-2 ring-primary' : ''
                } ${!feature.available ? 'opacity-60' : ''}`}
                onClick={() => feature.available && setActiveTab(feature.id)}
              >
                <CardContent className="p-4 text-center">
                  <div className="flex justify-center mb-2">
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                      feature.available ? 'bg-primary/10' : 'bg-muted'
                    }`}>
                      <IconComponent className={`h-6 w-6 ${
                        feature.available ? 'text-primary' : 'text-muted-foreground'
                      }`} />
                    </div>
                  </div>
                  <h3 className="font-medium text-sm mb-1">{feature.title}</h3>
                  <p className="text-xs text-muted-foreground mb-2">{feature.description}</p>
                  <div className="flex justify-center gap-1">
                    {feature.premium && (
                      <Badge variant="secondary" className="text-xs">
                        <Star className="h-2 w-2 mr-1" />
                        Premium
                      </Badge>
                    )}
                    {!feature.available && (
                      <Badge variant="outline" className="text-xs">
                        Soon
                      </Badge>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>

        {/* Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="voice-call" disabled={!features[0].available}>
              <Phone className="h-4 w-4" />
            </TabsTrigger>
            <TabsTrigger value="voice-messages" disabled={!features[1].available}>
              <Mic className="h-4 w-4" />
            </TabsTrigger>
            <TabsTrigger value="audio-coaching" disabled={!features[2].available}>
              <Headphones className="h-4 w-4" />
            </TabsTrigger>
            <TabsTrigger value="ambient-sounds" disabled={!features[3].available}>
              <Radio className="h-4 w-4" />
            </TabsTrigger>
          </TabsList>

          <TabsContent value="voice-call" className="mt-6">
            <div className="space-y-6">
              {activePersonality && (
                <PersonalityVoiceSample 
                  personality={activePersonality}
                />
              )}
              <VoiceConversationInterface />
            </div>
          </TabsContent>

          <TabsContent value="voice-messages" className="mt-6">
            <VoiceMessagesComponent />
          </TabsContent>

          <TabsContent value="audio-coaching" className="mt-6">
            <AudioCoachingComponent />
          </TabsContent>

          <TabsContent value="ambient-sounds" className="mt-6">
            <AmbientSoundsComponent />
          </TabsContent>
        </Tabs>

        {/* Prerequisites Message */}
        {!hasSelectedPersonality() && (
          <Card className="mt-6 bg-yellow-50">
            <CardContent className="pt-4">
              <div className="flex items-start gap-3">
                <Zap className="h-5 w-5 text-yellow-600 mt-0.5" />
                <div>
                  <h4 className="font-medium text-yellow-900">Setup Required</h4>
                  <p className="text-sm text-yellow-700 mt-1">
                    Select a concierge personality first to unlock voice features. 
                    This helps us personalize your audio experience.
                  </p>
                  <Button 
                    variant="outline" 
                    className="mt-3"
                    onClick={() => navigate('/personality-selector')}
                  >
                    Select Personality
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Technical Info */}
        <Card className="mt-6 bg-blue-50/50">
          <CardContent className="pt-4">
            <div className="flex items-start gap-3">
              <Settings className="h-5 w-5 text-blue-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-blue-900">Audio Requirements</h4>
                <ul className="text-sm text-blue-700 space-y-1 mt-1">
                  <li>• Microphone access required for voice conversations</li>
                  <li>• Stable internet connection recommended</li>
                  <li>• Voice calls are billed at $0.10 per minute</li>
                  <li>• All conversations are processed securely</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default VoiceAudioHub;