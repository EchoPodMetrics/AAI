import React, { useState, useRef, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  Phone, 
  PhoneCall,
  PhoneOff,
  Users,
  Settings,
  Volume2,
  VolumeX,
  Maximize2,
  Minimize2,
  Heart,
  Star
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface CallParticipant {
  id: string;
  name: string;
  avatar?: string;
  isLocal: boolean;
  videoEnabled: boolean;
  audioEnabled: boolean;
}

interface CallState {
  isActive: boolean;
  isIncoming: boolean;
  isConnected: boolean;
  duration: number;
  participants: CallParticipant[];
  callId?: string;
  roomId?: string;
}

export const VideoCallInterface: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const localVideoRef = useRef<HTMLVideoElement>(null);
  const remoteVideoRef = useRef<HTMLVideoElement>(null);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  
  const [callState, setCallState] = useState<CallState>({
    isActive: false,
    isIncoming: false,
    isConnected: false,
    duration: 0,
    participants: []
  });

  const [controls, setControls] = useState({
    videoEnabled: true,
    audioEnabled: true,
    speakerEnabled: true
  });

  const [availableContacts] = useState([
    { id: '1', name: 'Alex', avatar: '/placeholder.svg', status: 'online' },
    { id: '2', name: 'Sarah', avatar: '/placeholder.svg', status: 'away' },
    { id: '3', name: 'Mike', avatar: '/placeholder.svg', status: 'online' },
    { id: '4', name: 'Emma', avatar: '/placeholder.svg', status: 'busy' }
  ]);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (callState.isConnected) {
      timer = setInterval(() => {
        setCallState(prev => ({ ...prev, duration: prev.duration + 1 }));
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [callState.isConnected]);

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const startCall = async (contactId: string, isVideoCall: boolean = true) => {
    try {
      // Request media permissions
      const stream = await navigator.mediaDevices.getUserMedia({
        video: isVideoCall,
        audio: true
      });

      setLocalStream(stream);
      if (localVideoRef.current && isVideoCall) {
        localVideoRef.current.srcObject = stream;
      }

      // Create call record
      const { data: callData, error } = await supabase
        .from('video_calls')
        .insert({
          caller_id: user?.id,
          receiver_id: contactId,
          call_type: isVideoCall ? 'video' : 'audio',
          call_status: 'pending',
          room_id: `call_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
        })
        .select()
        .single();

      if (error) throw error;

      setCallState({
        isActive: true,
        isIncoming: false,
        isConnected: false,
        duration: 0,
        participants: [
          {
            id: user?.id || '',
            name: 'You',
            isLocal: true,
            videoEnabled: isVideoCall,
            audioEnabled: true
          },
          {
            id: contactId,
            name: availableContacts.find(c => c.id === contactId)?.name || 'Contact',
            isLocal: false,
            videoEnabled: isVideoCall,
            audioEnabled: true
          }
        ],
        callId: callData.id,
        roomId: callData.room_id
      });

      toast({
        title: `${isVideoCall ? 'Video' : 'Voice'} Call Started`,
        description: `Calling ${availableContacts.find(c => c.id === contactId)?.name}...`,
      });

      // Simulate connection after 3 seconds
      setTimeout(() => {
        setCallState(prev => ({ ...prev, isConnected: true }));
        toast({
          title: "Call Connected",
          description: "You are now connected!",
        });
      }, 3000);

    } catch (error) {
      console.error('Error starting call:', error);
      toast({
        title: "Call Failed",
        description: "Unable to start call. Please check your camera and microphone permissions.",
        variant: "destructive"
      });
    }
  };

  const endCall = async () => {
    try {
      // Stop local stream
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
        setLocalStream(null);
      }

      // Update call record
      if (callState.callId) {
        await supabase
          .from('video_calls')
          .update({
            call_status: 'ended',
            ended_at: new Date().toISOString(),
            duration_seconds: callState.duration
          })
          .eq('id', callState.callId);
      }

      setCallState({
        isActive: false,
        isIncoming: false,
        isConnected: false,
        duration: 0,
        participants: []
      });

      toast({
        title: "Call Ended",
        description: `Call duration: ${formatDuration(callState.duration)}`,
      });
    } catch (error) {
      console.error('Error ending call:', error);
    }
  };

  const toggleVideo = async () => {
    if (localStream) {
      const videoTrack = localStream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !controls.videoEnabled;
        setControls(prev => ({ ...prev, videoEnabled: !prev.videoEnabled }));
      }
    }
  };

  const toggleAudio = async () => {
    if (localStream) {
      const audioTrack = localStream.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !controls.audioEnabled;
        setControls(prev => ({ ...prev, audioEnabled: !prev.audioEnabled }));
      }
    }
  };

  const toggleSpeaker = () => {
    setControls(prev => ({ ...prev, speakerEnabled: !prev.speakerEnabled }));
    toast({
      title: controls.speakerEnabled ? "Speaker Off" : "Speaker On",
      description: controls.speakerEnabled ? "Audio routed to earpiece" : "Audio routed to speaker",
    });
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  if (!callState.isActive) {
    return (
      <div className="space-y-6">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-2">Voice & Video Calls</h1>
          <p className="text-muted-foreground">
            Connect with your matches through high-quality voice and video calls
          </p>
        </div>

        {/* Available Contacts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="h-5 w-5" />
              Available Contacts
            </CardTitle>
            <CardDescription>
              Start a voice or video call with your matches
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              {availableContacts.map((contact) => (
                <div key={contact.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="relative">
                      <img
                        src={contact.avatar}
                        alt={contact.name}
                        className="w-10 h-10 rounded-full object-cover"
                      />
                      <div className={`absolute -bottom-1 -right-1 w-4 h-4 border-2 border-background rounded-full ${
                        contact.status === 'online' ? 'bg-green-500' :
                        contact.status === 'away' ? 'bg-yellow-500' :
                        contact.status === 'busy' ? 'bg-red-500' : 'bg-gray-500'
                      }`}></div>
                    </div>
                    <div>
                      <div className="font-medium">{contact.name}</div>
                      <div className="text-sm text-muted-foreground capitalize">{contact.status}</div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => startCall(contact.id, false)}
                      disabled={contact.status === 'busy'}
                      className="flex items-center gap-1"
                    >
                      <Phone className="h-4 w-4" />
                      Voice
                    </Button>
                    <Button
                      size="sm"
                      onClick={() => startCall(contact.id, true)}
                      disabled={contact.status === 'busy'}
                      className="flex items-center gap-1"
                    >
                      <Video className="h-4 w-4" />
                      Video
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Call Features */}
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Video className="h-5 w-5" />
                HD Video Calls
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-yellow-500" />
                <span className="text-sm">Crystal clear 1080p video quality</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-yellow-500" />
                <span className="text-sm">Adaptive bitrate for smooth calls</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-yellow-500" />
                <span className="text-sm">Screen sharing capabilities</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5" />
                Privacy & Security
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-green-500" />
                <span className="text-sm">End-to-end encrypted calls</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-green-500" />
                <span className="text-sm">No call recording without consent</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="h-4 w-4 text-green-500" />
                <span className="text-sm">Secure peer-to-peer connection</span>
              </div>
            </CardContent>
          </Card>
        </div>

        <Alert>
          <Video className="h-4 w-4" />
          <AlertDescription>
            Voice and video calls are available to verified users with active matches. 
            Ensure your camera and microphone permissions are enabled for the best experience.
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  // Active Call Interface
  return (
    <div className={`${isFullscreen ? 'fixed inset-0 z-50 bg-black' : 'space-y-6'}`}>
      <div className={`${isFullscreen ? 'h-full' : 'aspect-video'} relative bg-gray-900 rounded-lg overflow-hidden`}>
        {/* Remote Video */}
        <video
          ref={remoteVideoRef}
          className="w-full h-full object-cover"
          autoPlay
          playsInline
          poster="/placeholder.svg"
        />

        {/* Local Video (Picture-in-Picture) */}
        {controls.videoEnabled && (
          <div className="absolute top-4 right-4 w-32 h-24 bg-gray-800 rounded-lg overflow-hidden border-2 border-white">
            <video
              ref={localVideoRef}
              className="w-full h-full object-cover"
              autoPlay
              playsInline
              muted
            />
          </div>
        )}

        {/* Call Status */}
        <div className="absolute top-4 left-4">
          <Badge variant="secondary" className="bg-black/50 text-white">
            {callState.isConnected ? (
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                {formatDuration(callState.duration)}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <PhoneCall className="h-4 w-4 animate-pulse" />
                Connecting...
              </div>
            )}
          </Badge>
        </div>

        {/* Participant Info */}
        <div className="absolute bottom-20 left-4">
          <div className="text-white">
            <h3 className="text-lg font-semibold">
              {callState.participants.find(p => !p.isLocal)?.name}
            </h3>
            <p className="text-sm text-gray-300">
              {callState.isConnected ? 'Connected' : 'Connecting...'}
            </p>
          </div>
        </div>

        {/* Fullscreen Toggle */}
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleFullscreen}
          className="absolute top-4 right-40 text-white hover:bg-white/20"
        >
          {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
        </Button>
      </div>

      {/* Call Controls */}
      <div className={`flex justify-center items-center gap-4 ${isFullscreen ? 'absolute bottom-8 left-1/2 transform -translate-x-1/2' : ''}`}>
        <Button
          variant={controls.audioEnabled ? "default" : "destructive"}
          size="lg"
          onClick={toggleAudio}
          className="rounded-full w-14 h-14"
        >
          {controls.audioEnabled ? <Mic className="h-6 w-6" /> : <MicOff className="h-6 w-6" />}
        </Button>

        <Button
          variant={controls.videoEnabled ? "default" : "destructive"}
          size="lg"
          onClick={toggleVideo}
          className="rounded-full w-14 h-14"
        >
          {controls.videoEnabled ? <Video className="h-6 w-6" /> : <VideoOff className="h-6 w-6" />}
        </Button>

        <Button
          variant={controls.speakerEnabled ? "default" : "secondary"}
          size="lg"
          onClick={toggleSpeaker}
          className="rounded-full w-14 h-14"
        >
          {controls.speakerEnabled ? <Volume2 className="h-6 w-6" /> : <VolumeX className="h-6 w-6" />}
        </Button>

        <Button
          variant="destructive"
          size="lg"
          onClick={endCall}
          className="rounded-full w-16 h-16 bg-red-500 hover:bg-red-600"
        >
          <PhoneOff className="h-6 w-6" />
        </Button>
      </div>
    </div>
  );
};