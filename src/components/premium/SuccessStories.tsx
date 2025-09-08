import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { 
  Heart, 
  Star, 
  Quote,
  Calendar,
  MapPin,
  Users,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

interface SuccessStory {
  id: string;
  names: string;
  location: string;
  meetDate: string;
  relationshipLength: string;
  story: string;
  quote: string;
  rating: number;
  avatars: string[];
  tags: string[];
}

export default function SuccessStories() {
  const [currentStory, setCurrentStory] = useState(0);

  const successStories: SuccessStory[] = [
    {
      id: '1',
      names: 'Sarah & Michael',
      location: 'San Francisco, CA',
      meetDate: 'March 2023',
      relationshipLength: '9 months',
      story: 'We matched during a busy week when I almost deleted the app. Michael\'s first message referenced my travel photos and sparked a 3-hour conversation about hiking. Our first date was a coffee that turned into dinner, and we\'ve been inseparable since!',
      quote: 'AmorifyAI\'s conversation starters helped break the ice perfectly. The personality matching was spot-on!',
      rating: 5,
      avatars: ['/avatars/sarah.jpg', '/avatars/michael.jpg'],
      tags: ['Travel', 'Hiking', 'Coffee Lovers']
    },
    {
      id: '2',
      names: 'Emma & David',
      location: 'New York, NY',
      meetDate: 'January 2023',
      relationshipLength: '1 year',
      story: 'After years of disappointing dates, I was skeptical about dating apps. But David\'s thoughtful messages and the app\'s compatibility insights convinced me to give it one more try. We bonded over our shared love of cooking and books.',
      quote: 'The AI coaching tips really helped me write better messages. We\'re planning our engagement now!',
      rating: 5,
      avatars: ['/avatars/emma.jpg', '/avatars/david.jpg'],
      tags: ['Cooking', 'Books', 'Long-term']
    },
    {
      id: '3',
      names: 'Alex & Jordan',
      location: 'Austin, TX',
      meetDate: 'June 2023',
      relationshipLength: '6 months',
      story: 'We both love music and live events. The app\'s social media integration showed we had been to the same concerts without knowing it! Our connection was instant, and we moved in together last month.',
      quote: 'The music compatibility feature brought us together. We\'re a perfect match!',
      rating: 5,
      avatars: ['/avatars/alex.jpg', '/avatars/jordan.jpg'],
      tags: ['Music', 'Concerts', 'Fast Connection']
    }
  ];

  const nextStory = () => {
    setCurrentStory((prev) => (prev + 1) % successStories.length);
  };

  const prevStory = () => {
    setCurrentStory((prev) => (prev - 1 + successStories.length) % successStories.length);
  };

  const story = successStories[currentStory];

  return (
    <div className="space-y-6">
      <Card className="bg-gradient-to-r from-pink-50 to-red-50 border-pink-200">
        <CardHeader>
          <CardTitle className="text-center flex items-center justify-center gap-2">
            <Heart className="h-6 w-6 text-red-600" />
            Success Stories
            <Heart className="h-6 w-6 text-red-600" />
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center mb-6">
            <div className="text-3xl font-bold text-red-600 mb-2">10,000+</div>
            <div className="text-muted-foreground">Happy Couples Found Love</div>
          </div>

          <div className="relative">
            <Card className="bg-white shadow-lg">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-2">
                      {story.avatars.map((avatar, index) => (
                        <Avatar key={index} className="border-2 border-white">
                          <AvatarFallback>
                            {story.names.split(' & ')[index]?.[0] || 'U'}
                          </AvatarFallback>
                        </Avatar>
                      ))}
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">{story.names}</h3>
                      <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        {story.location}
                      </div>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <div className="flex items-center gap-1 mb-1">
                      {Array.from({ length: story.rating }).map((_, i) => (
                        <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                      ))}
                    </div>
                    <div className="text-sm text-muted-foreground">
                      Together {story.relationshipLength}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Calendar className="h-4 w-4" />
                    Met in {story.meetDate}
                  </div>

                  <div className="flex gap-2 flex-wrap">
                    {story.tags.map((tag, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>

                  <p className="text-muted-foreground leading-relaxed">
                    {story.story}
                  </p>

                  <div className="bg-gray-50 p-4 rounded-lg border-l-4 border-l-primary">
                    <div className="flex items-start gap-2">
                      <Quote className="h-4 w-4 text-primary mt-1 flex-shrink-0" />
                      <p className="italic text-muted-foreground">
                        "{story.quote}"
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-center mt-6">
                  <Button variant="outline" size="sm" onClick={prevStory}>
                    <ChevronLeft className="h-4 w-4 mr-1" />
                    Previous
                  </Button>
                  
                  <div className="flex gap-2">
                    {successStories.map((_, index) => (
                      <div
                        key={index}
                        className={`w-2 h-2 rounded-full ${
                          index === currentStory ? 'bg-primary' : 'bg-gray-300'
                        }`}
                      />
                    ))}
                  </div>
                  
                  <Button variant="outline" size="sm" onClick={nextStory}>
                    Next
                    <ChevronRight className="h-4 w-4 ml-1" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="text-center">
          <CardContent className="p-4">
            <Users className="h-8 w-8 mx-auto mb-2 text-blue-600" />
            <div className="text-2xl font-bold">94%</div>
            <div className="text-sm text-muted-foreground">Match Success Rate</div>
          </CardContent>
        </Card>
        
        <Card className="text-center">
          <CardContent className="p-4">
            <Heart className="h-8 w-8 mx-auto mb-2 text-red-600" />
            <div className="text-2xl font-bold">2.3x</div>
            <div className="text-sm text-muted-foreground">More Long-term Relationships</div>
          </CardContent>
        </Card>
        
        <Card className="text-center">
          <CardContent className="p-4">
            <Star className="h-8 w-8 mx-auto mb-2 text-yellow-600" />
            <div className="text-2xl font-bold">4.8/5</div>
            <div className="text-sm text-muted-foreground">Average User Rating</div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}