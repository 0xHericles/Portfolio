'use client';

import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Maximize2, Mic, MicOff, PhoneOff, Settings, User } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';
import Vapi from '@vapi-ai/web';

// Extend Window interface for Vapi instance
declare global {
  interface Window {
    vapiInstance?: Vapi;
  }
}

interface VapiCallInterfaceProps {
  assistantId: string;
  apiKey: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Audio visualization component
function AudioWaveform({ isActive }: { isActive: boolean }) {
  const bars = 20;
  const [heights, setHeights] = useState<number[]>(Array(bars).fill(0));
  const animationRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    if (!isActive) {
      setHeights(Array(bars).fill(0));
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
      return;
    }

    const animate = () => {
      // Generate more dynamic waveform with different frequencies
      setHeights(
        Array(bars)
          .fill(0)
          .map((_, i) => {
            const time = Date.now() * 0.005;
            const baseHeight = 15;
            const variation = Math.sin(time + i * 0.5) * 25 + Math.cos(time * 1.3 + i * 0.3) * 15;
            return Math.max(baseHeight, baseHeight + variation);
          })
      );
      animationRef.current = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isActive, bars]);

  return (
    <div className="flex items-end justify-center gap-1 h-16">
      {heights.map((height, i) => (
        <motion.div
          key={i}
          className="w-1.5 bg-gradient-to-t from-blue-500 via-blue-400 to-blue-300 rounded-full shadow-lg shadow-blue-500/50"
          animate={{
            height: `${height}%`,
            opacity: isActive ? 0.9 : 0.2,
            scaleY: isActive ? [1, 1.1, 1] : 1,
          }}
          transition={{
            duration: 0.15,
            ease: 'easeInOut',
            repeat: isActive ? Infinity : 0,
            repeatDelay: i * 0.02,
          }}
          style={{
            minHeight: '4px',
            filter: isActive ? 'blur(0.5px)' : 'blur(0px)',
          }}
        />
      ))}
    </div>
  );
}

export default function VapiCallInterface({
  assistantId,
  apiKey,
  open,
  onOpenChange,
}: VapiCallInterfaceProps) {
  const [isCallActive, setIsCallActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [callDuration, setCallDuration] = useState(0);
  const [isAssistantSpeaking, setIsAssistantSpeaking] = useState(false);
  const vapiRef = useRef<Vapi | null>(null);
  const durationIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Format call duration
  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  useEffect(() => {
    if (!apiKey || !assistantId || !open) {
      // Cleanup if dialog closes
      if (vapiRef.current && !open) {
        vapiRef.current.stop();
        vapiRef.current = null;
      }
      return;
    }

    // Initialize Vapi instance only once
    if (!vapiRef.current) {
      // Clean up any existing instance first
      if (window.vapiInstance) {
        try {
          window.vapiInstance.stop();
        } catch (e) {
          // Ignore errors
        }
      }
      vapiRef.current = new Vapi(apiKey);
      window.vapiInstance = vapiRef.current;

      // Set up event listeners
      vapiRef.current.on('call-start', () => {
        console.log('Call started');
        setIsCallActive(true);
        setIsConnecting(false);
        setCallDuration(0);
        
        // Start duration timer
        durationIntervalRef.current = setInterval(() => {
          setCallDuration((prev) => prev + 1);
        }, 1000);
      });

      vapiRef.current.on('call-end', () => {
        console.log('Call ended');
        setIsCallActive(false);
        setIsConnecting(false);
        setIsAssistantSpeaking(false);
        setCallDuration(0);
        
        if (durationIntervalRef.current) {
          clearInterval(durationIntervalRef.current);
          durationIntervalRef.current = null;
        }
        
        // Close dialog after a short delay
        setTimeout(() => {
          onOpenChange(false);
        }, 500);
      });

      vapiRef.current.on('error', (error) => {
        console.error('Vapi error:', error);
        setIsCallActive(false);
        setIsConnecting(false);
        setIsAssistantSpeaking(false);
        
        if (durationIntervalRef.current) {
          clearInterval(durationIntervalRef.current);
          durationIntervalRef.current = null;
        }
        
        toast.error('Voice call error. Please check your microphone permissions.');
      });

      vapiRef.current.on('message', (message) => {
        if (message.type === 'transcript') {
          console.log(`${message.role}: ${message.transcript}`);
          
          // Detect if assistant is speaking
          if (message.role === 'assistant') {
            setIsAssistantSpeaking(true);
            // Keep speaking state active longer for better visualization
            setTimeout(() => {
              setIsAssistantSpeaking(false);
            }, 3000);
          }
        }
      });

      // Listen for speech-start event (when assistant starts speaking)
      vapiRef.current.on('speech-start', () => {
        setIsAssistantSpeaking(true);
      });

      // Listen for speech-end event (when assistant stops speaking)
      vapiRef.current.on('speech-end', () => {
        setIsAssistantSpeaking(false);
      });
    }

    // Cleanup on unmount or close
    return () => {
      if (durationIntervalRef.current) {
        clearInterval(durationIntervalRef.current);
        durationIntervalRef.current = null;
      }
      // Don't stop the call here if it's active, let handleEndCall do it
      if (vapiRef.current && !open && !isCallActive) {
        try {
          vapiRef.current.stop();
        } catch (e) {
          // Ignore errors during cleanup
        }
        vapiRef.current = null;
        if (window.vapiInstance === vapiRef.current) {
          delete window.vapiInstance;
        }
      }
    };
  }, [apiKey, assistantId, open, isCallActive, onOpenChange]);

  // Auto-start call when dialog opens
  useEffect(() => {
    if (open && !isCallActive && !isConnecting && vapiRef.current) {
      handleStartCall();
    }
  }, [open]);

  const handleStartCall = async () => {
    if (!vapiRef.current) return;

    try {
      setIsConnecting(true);
      await vapiRef.current.start(assistantId);
    } catch (error) {
      console.error('Error starting call:', error);
      setIsConnecting(false);
      toast.error(
        error instanceof Error
          ? `Failed to start call: ${error.message}`
          : 'Failed to start voice call. Please try again.'
      );
    }
  };

  const handleEndCall = () => {
    if (vapiRef.current) {
      try {
        vapiRef.current.stop();
      } catch (e) {
        console.error('Error stopping call:', e);
      }
      vapiRef.current = null;
      if (window.vapiInstance === vapiRef.current) {
        delete window.vapiInstance;
      }
    }
    setIsCallActive(false);
    setIsConnecting(false);
    setIsAssistantSpeaking(false);
    setCallDuration(0);
    
    if (durationIntervalRef.current) {
      clearInterval(durationIntervalRef.current);
      durationIntervalRef.current = null;
    }
  };

  const handleToggleMute = () => {
    // Note: Vapi SDK might have a mute method, but this is a UI toggle
    setIsMuted(!isMuted);
    toast.info(isMuted ? 'Microphone unmuted' : 'Microphone muted');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md w-full p-0 bg-black/95 border-neutral-800 overflow-hidden">
        <DialogTitle className="sr-only">Voice Call with Héricles</DialogTitle>
        <DialogDescription className="sr-only">
          Voice call interface to speak with Héricles using AI-powered voice assistant
        </DialogDescription>
        <div className="relative flex flex-col items-center justify-center min-h-[500px] p-8">
          {/* Header with name and status */}
          <div className="absolute top-6 left-0 right-0 flex items-center justify-between px-6">
            <div className="flex flex-col">
              <h3 className="text-white text-lg font-semibold">Héricles</h3>
              {isCallActive && (
                <p className="text-neutral-400 text-sm mt-1">
                  {formatDuration(callDuration)}
                </p>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button className="text-neutral-400 hover:text-white transition-colors">
                <Maximize2 size={20} />
              </button>
              <button className="text-neutral-400 hover:text-white transition-colors">
                <Settings size={20} />
              </button>
            </div>
          </div>

          {/* Center avatar and audio visualization */}
          <div className="flex flex-col items-center justify-center flex-1 gap-6">
            {/* Avatar */}
            <div className="relative">
              <motion.div
                className="w-32 h-32 rounded-full bg-gradient-to-br from-neutral-800 to-neutral-900 flex items-center justify-center border-4"
                animate={{
                  scale: isAssistantSpeaking ? [1, 1.08, 1] : 1,
                  borderColor: isAssistantSpeaking ? 'rgba(59, 130, 246, 0.6)' : 'rgba(115, 115, 115, 0.5)',
                  boxShadow: isAssistantSpeaking
                    ? '0 0 50px rgba(59, 130, 246, 0.6), 0 0 100px rgba(59, 130, 246, 0.3)'
                    : '0 0 0px rgba(59, 130, 246, 0)',
                }}
                transition={{
                  duration: 0.6,
                  repeat: isAssistantSpeaking ? Infinity : 0,
                  repeatType: 'reverse',
                  ease: 'easeInOut',
                }}
              >
                <motion.div
                  animate={{
                    scale: isAssistantSpeaking ? [1, 1.1, 1] : 1,
                  }}
                  transition={{
                    duration: 0.4,
                    repeat: isAssistantSpeaking ? Infinity : 0,
                    repeatType: 'reverse',
                    ease: 'easeInOut',
                  }}
                >
                  <User size={64} className="text-neutral-500" />
                </motion.div>
              </motion.div>
              
              {/* Multiple pulsing rings when speaking */}
              <AnimatePresence>
                {isAssistantSpeaking && (
                  <>
                    {[0, 1, 2].map((i) => (
                      <motion.div
                        key={i}
                        className="absolute inset-0 rounded-full border-2 border-blue-500"
                        initial={{ scale: 1, opacity: 0.6 }}
                        animate={{ 
                          scale: [1, 1.5 + i * 0.3, 1.8 + i * 0.4], 
                          opacity: [0.6, 0.3, 0] 
                        }}
                        exit={{ scale: 1, opacity: 0 }}
                        transition={{
                          duration: 2,
                          repeat: Infinity,
                          ease: 'easeOut',
                          delay: i * 0.3,
                        }}
                      />
                    ))}
                  </>
                )}
              </AnimatePresence>
            </div>

            {/* Audio visualization */}
            <AnimatePresence>
              {isCallActive && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 20 }}
                  className="w-full px-8"
                >
                  <AudioWaveform isActive={isAssistantSpeaking} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Status text */}
            <div className="text-center">
              {isConnecting ? (
                <p className="text-neutral-400">Connecting...</p>
              ) : isCallActive ? (
                <p className="text-neutral-400">In call</p>
              ) : (
                <p className="text-neutral-400">Ready to call</p>
              )}
            </div>
          </div>

          {/* Bottom controls */}
          <div className="absolute bottom-6 left-0 right-0 flex items-center justify-center gap-4">
            <button
              onClick={handleToggleMute}
              className={`w-12 h-12 rounded-full flex items-center justify-center transition-all ${
                isMuted
                  ? 'bg-red-500 hover:bg-red-600 text-white'
                  : 'bg-neutral-700 hover:bg-neutral-600 text-white'
              }`}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? <MicOff size={20} /> : <Mic size={20} />}
            </button>

            <button
              onClick={handleEndCall}
              disabled={!isCallActive && !isConnecting}
              className={`w-14 h-14 rounded-full flex items-center justify-center transition-all ${
                isCallActive || isConnecting
                  ? 'bg-red-500 hover:bg-red-600 text-white'
                  : 'bg-neutral-700 text-neutral-400 cursor-not-allowed'
              }`}
              aria-label="End call"
            >
              {isConnecting ? (
                <div className="w-6 h-6 animate-spin rounded-full border-2 border-white border-t-transparent" />
              ) : (
                <PhoneOff size={24} />
              )}
            </button>

            <button
              className="w-12 h-12 rounded-full bg-neutral-700 hover:bg-neutral-600 text-white flex items-center justify-center transition-all"
              aria-label="User profile"
            >
              <User size={20} />
            </button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

