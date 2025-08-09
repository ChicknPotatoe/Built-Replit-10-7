import React, { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Mic, MicOff, Play, Pause, Send, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

interface VoiceMessage {
  id: string;
  audioUrl: string;
  duration: number;
  createdAt: string;
  senderId: string;
  senderName: string;
}

interface VoiceMessagesProps {
  orderId: string;
  currentUserId: string;
  onVoiceMessageSent?: (message: VoiceMessage) => void;
}

export function VoiceMessages({ orderId, currentUserId, onVoiceMessageSent }: VoiceMessagesProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioBlob, setAudioBlob] = useState<Blob | null>(null);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackTime, setPlaybackTime] = useState(0);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const audioRef = useRef<HTMLAudioElement>(null);
  const recordingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const playbackIntervalRef = useRef<NodeJS.Timeout | null>(null);
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const sendVoiceMessageMutation = useMutation({
    mutationFn: async (audioBlob: Blob) => {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'voice-message.webm');
      formData.append('orderId', orderId);
      
      const response = await apiRequest('POST', '/api/voice-messages', formData);
      return response.json();
    },
    onSuccess: (data) => {
      toast({
        title: "Voice message sent",
        description: "Your voice message has been sent successfully"
      });
      
      queryClient.invalidateQueries({ queryKey: ['/api/messages', orderId] });
      onVoiceMessageSent?.(data);
      
      // Clean up
      setAudioBlob(null);
      setRecordingDuration(0);
      setPlaybackTime(0);
    },
    onError: (error) => {
      toast({
        title: "Failed to send voice message",
        description: "Please try again",
        variant: "destructive"
      });
    }
  });

  useEffect(() => {
    return () => {
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
      if (playbackIntervalRef.current) {
        clearInterval(playbackIntervalRef.current);
      }
    };
  }, []);

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      
      mediaRecorderRef.current = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      audioChunksRef.current = [];
      
      mediaRecorderRef.current.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };
      
      mediaRecorderRef.current.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        setAudioBlob(audioBlob);
        
        // Create audio URL for playback
        if (audioRef.current) {
          audioRef.current.src = URL.createObjectURL(audioBlob);
        }
        
        // Stop all tracks
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorderRef.current.start(100); // Record in 100ms chunks
      setIsRecording(true);
      setRecordingDuration(0);
      
      // Start duration timer
      recordingIntervalRef.current = setInterval(() => {
        setRecordingDuration(prev => prev + 1);
      }, 1000);
      
      toast({
        title: "Recording started",
        description: "Speak your message now"
      });
      
    } catch (error) {
      console.error('Error starting recording:', error);
      toast({
        title: "Recording failed",
        description: "Unable to access microphone. Please check permissions.",
        variant: "destructive"
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);
      
      if (recordingIntervalRef.current) {
        clearInterval(recordingIntervalRef.current);
      }
      
      toast({
        title: "Recording completed",
        description: "You can now preview and send your message"
      });
    }
  };

  const playRecording = () => {
    if (audioRef.current && audioBlob) {
      audioRef.current.play();
      setIsPlaying(true);
      
      // Update playback time
      playbackIntervalRef.current = setInterval(() => {
        if (audioRef.current) {
          setPlaybackTime(audioRef.current.currentTime);
        }
      }, 100);
      
      audioRef.current.onended = () => {
        setIsPlaying(false);
        setPlaybackTime(0);
        if (playbackIntervalRef.current) {
          clearInterval(playbackIntervalRef.current);
        }
      };
    }
  };

  const pauseRecording = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      setIsPlaying(false);
      
      if (playbackIntervalRef.current) {
        clearInterval(playbackIntervalRef.current);
      }
    }
  };

  const deleteRecording = () => {
    setAudioBlob(null);
    setRecordingDuration(0);
    setPlaybackTime(0);
    setIsPlaying(false);
    
    if (audioRef.current) {
      audioRef.current.src = '';
    }
  };

  const sendVoiceMessage = () => {
    if (audioBlob) {
      sendVoiceMessageMutation.mutate(audioBlob);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Card className="w-full">
      <CardContent className="pt-6">
        <audio ref={audioRef} className="hidden" />
        
        {!audioBlob && !isRecording ? (
          // Initial state - ready to record
          <div className="flex flex-col items-center space-y-4">
            <Button
              onMouseDown={startRecording}
              size="lg"
              className="w-16 h-16 rounded-full"
              data-testid="button-start-recording"
            >
              <Mic className="w-6 h-6" />
            </Button>
            <p className="text-sm text-muted-foreground">
              Press and hold to record a voice message
            </p>
          </div>
        ) : isRecording ? (
          // Recording state
          <div className="flex flex-col items-center space-y-4">
            <div className="flex items-center space-x-4">
              <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse" />
              <span className="text-lg font-mono" data-testid="text-recording-duration">
                {formatTime(recordingDuration)}
              </span>
            </div>
            
            <Button
              onClick={stopRecording}
              variant="destructive"
              size="lg"
              className="w-16 h-16 rounded-full"
              data-testid="button-stop-recording"
            >
              <MicOff className="w-6 h-6" />
            </Button>
            
            <p className="text-sm text-muted-foreground">
              Recording... Click to stop
            </p>
          </div>
        ) : (
          // Playback state - recorded message ready
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Voice Message</span>
              <span className="text-sm text-muted-foreground">
                {formatTime(recordingDuration)}
              </span>
            </div>
            
            {/* Waveform visualization (simplified) */}
            <div className="h-12 bg-muted rounded flex items-center justify-center">
              <div className="flex items-center space-x-1">
                {Array.from({ length: 20 }).map((_, i) => (
                  <div
                    key={i}
                    className={`w-1 bg-primary transition-all duration-200 ${
                      isPlaying && i < (playbackTime / recordingDuration) * 20
                        ? 'h-8'
                        : 'h-4'
                    }`}
                  />
                ))}
              </div>
            </div>
            
            {/* Playback controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={isPlaying ? pauseRecording : playRecording}
                  data-testid="button-play-pause"
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </Button>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={deleteRecording}
                  data-testid="button-delete-recording"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
              
              <Button
                onClick={sendVoiceMessage}
                disabled={sendVoiceMessageMutation.isPending}
                data-testid="button-send-voice-message"
              >
                <Send className="w-4 h-4 mr-2" />
                {sendVoiceMessageMutation.isPending ? 'Sending...' : 'Send'}
              </Button>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface VoiceMessagePlayerProps {
  message: VoiceMessage;
  isOwnMessage: boolean;
}

export function VoiceMessagePlayer({ message, isOwnMessage }: VoiceMessagePlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`flex items-center space-x-3 p-3 rounded-lg max-w-xs ${
      isOwnMessage ? 'bg-primary text-primary-foreground ml-auto' : 'bg-muted'
    }`}>
      <audio
        ref={audioRef}
        src={message.audioUrl}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        onTimeUpdate={(e) => setCurrentTime((e.target as HTMLAudioElement).currentTime)}
        onEnded={() => {
          setIsPlaying(false);
          setCurrentTime(0);
        }}
      />
      
      <Button
        variant="ghost"
        size="sm"
        onClick={togglePlay}
        className="w-8 h-8 p-0"
        data-testid={`button-play-voice-${message.id}`}
      >
        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
      </Button>
      
      <div className="flex-1">
        <div className="flex items-center space-x-1">
          {Array.from({ length: 15 }).map((_, i) => (
            <div
              key={i}
              className={`w-0.5 bg-current transition-all duration-200 ${
                isPlaying && i < (currentTime / message.duration) * 15
                  ? 'h-4'
                  : 'h-2'
              }`}
            />
          ))}
        </div>
        
        <div className="text-xs opacity-70 mt-1">
          {formatTime(currentTime)} / {formatTime(message.duration)}
        </div>
      </div>
    </div>
  );
}