import { useState, useRef, useCallback } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Mic, MicOff, Send, Bot } from 'lucide-react';
import { useAgentTasks } from '@/hooks/useAgentTasks';
import { toast } from 'sonner';

interface AgentCommandProps {
  onTaskCreated?: (taskId: string) => void;
}

export const AgentCommand = ({ onTaskCreated }: AgentCommandProps) => {
  const { personas, createTask, transcribeAudio, loading } = useAgentTasks();
  const [selectedPersona, setSelectedPersona] = useState<string>('');
  const [textInput, setTextInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [audioRecording, setAudioRecording] = useState<Blob | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordingStartTime = useRef<number>(0);

  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          sampleRate: 24000,
          channelCount: 1,
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });

      const chunks: BlobPart[] = [];
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(chunks, { type: 'audio/webm' });
        setAudioRecording(audioBlob);
        
        // Stop all tracks to release microphone
        stream.getTracks().forEach(track => track.stop());
      };

      mediaRecorderRef.current = mediaRecorder;
      recordingStartTime.current = Date.now();
      
      mediaRecorder.start(1000); // Collect data every second
      setIsRecording(true);
      toast.success('Recording started');
    } catch (error) {
      console.error('Error starting recording:', error);
      toast.error('Failed to start recording. Please check microphone permissions.');
    }
  }, []);

  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      toast.success('Recording stopped');
    }
  }, [isRecording]);

  const handleSubmit = useCallback(async () => {
    if (!selectedPersona) {
      toast.error('Please select an AI persona');
      return;
    }

    let finalText = textInput.trim();
    let voiceSeconds = 0;

    // Process audio if available
    if (audioRecording) {
      const duration = Math.ceil((Date.now() - recordingStartTime.current) / 1000);
      const transcription = await transcribeAudio(audioRecording, duration);
      
      if (transcription) {
        finalText = transcription.text;
        voiceSeconds = transcription.duration;
        setTextInput(finalText); // Show transcription in input
      } else {
        toast.error('Failed to transcribe audio');
        return;
      }
    }

    if (!finalText) {
      toast.error('Please enter a command or record audio');
      return;
    }

    const taskId = await createTask(selectedPersona, finalText, voiceSeconds);
    
    if (taskId) {
      setTextInput('');
      setAudioRecording(null);
      onTaskCreated?.(taskId);
    }
  }, [selectedPersona, textInput, audioRecording, transcribeAudio, createTask, onTaskCreated]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot className="w-5 h-5" />
          AI Agent Command Center
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Persona Selection */}
        <div>
          <label className="block text-sm font-medium mb-2">Choose AI Persona</label>
          <Select value={selectedPersona} onValueChange={setSelectedPersona}>
            <SelectTrigger>
              <SelectValue placeholder="Select an AI persona..." />
            </SelectTrigger>
            <SelectContent>
              {personas.map((persona) => (
                <SelectItem key={persona.id} value={persona.slug}>
                  <div className="flex flex-col">
                    <span className="font-medium">{persona.name}</span>
                    <span className="text-sm text-muted-foreground">{persona.description}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Selected Persona Info */}
        {selectedPersona && (
          <div className="bg-primary/5 p-3 rounded-lg">
            {(() => {
              const persona = personas.find(p => p.slug === selectedPersona);
              return persona ? (
                <div>
                  <h4 className="font-medium text-sm">{persona.name}</h4>
                  <p className="text-sm text-muted-foreground mb-2">{persona.description}</p>
                  <div className="flex flex-wrap gap-1">
                    {Object.entries(persona.capabilities)
                      .filter(([_, enabled]) => enabled)
                      .map(([capability]) => (
                        <Badge key={capability} variant="secondary" className="text-xs">
                          {capability.replace('can_', '').replace('_', ' ')}
                        </Badge>
                      ))}
                  </div>
                </div>
              ) : null;
            })()}
          </div>
        )}

        {/* Command Input */}
        <div className="space-y-2">
          <label className="block text-sm font-medium">Command</label>
          <div className="flex gap-2">
            <Input
              value={textInput}
              onChange={(e) => setTextInput(e.target.value)}
              placeholder="Type your command or use voice..."
              className="flex-1"
              disabled={loading}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit();
                }
              }}
            />
            <Button
              type="button"
              variant={isRecording ? "destructive" : "outline"}
              size="icon"
              onClick={isRecording ? stopRecording : startRecording}
              disabled={loading}
            >
              {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </Button>
          </div>
          
          {isRecording && (
            <p className="text-sm text-muted-foreground animate-pulse">
              🎤 Recording... Click the mic button to stop
            </p>
          )}
          
          {audioRecording && !isRecording && (
            <p className="text-sm text-green-600">
              ✓ Audio recorded. Click Submit to transcribe and process.
            </p>
          )}
        </div>

        {/* Submit Button */}
        <Button 
          onClick={handleSubmit}
          disabled={loading || (!textInput.trim() && !audioRecording) || !selectedPersona}
          className="w-full"
        >
          {loading ? (
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
              Processing...
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <Send className="w-4 h-4" />
              Send Command
            </div>
          )}
        </Button>

        {/* Example Commands */}
        <div className="bg-muted/50 p-3 rounded-lg">
          <h4 className="text-sm font-medium mb-2">Example Commands:</h4>
          <ul className="text-sm text-muted-foreground space-y-1">
            <li>• "Find me 5 compatible matches in Sydney aged 25-35"</li>
            <li>• "Analyze my dating profile and suggest improvements"</li>
            <li>• "Plan a creative first date for this weekend"</li>
            <li>• "Help me draft a conversation starter about travel"</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
};