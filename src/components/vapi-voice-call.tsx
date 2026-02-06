'use client';

import { Phone, PhoneOff } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { toast } from 'sonner';
import Vapi from '@vapi-ai/web';

interface VapiVoiceCallProps {
  assistantId: string;
  apiKey: string;
  voiceId?: string;
  className?: string;
}

export default function VapiVoiceCall({
  assistantId,
  apiKey,
  voiceId = '0bsECKjkAEZsVvekrkDP',
  className = '',
}: VapiVoiceCallProps) {
  const [isCallActive, setIsCallActive] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const vapiRef = useRef<Vapi | null>(null);

  useEffect(() => {
    // Initialize Vapi instance
    if (!vapiRef.current && apiKey && assistantId) {
      vapiRef.current = new Vapi(apiKey);

      // Set up event listeners
      vapiRef.current.on('call-start', () => {
        console.log('Call started');
        setIsCallActive(true);
        setIsConnecting(false);
      });

      vapiRef.current.on('call-end', () => {
        console.log('Call ended');
        setIsCallActive(false);
        setIsConnecting(false);
      });

      vapiRef.current.on('error', (error) => {
        console.error('Vapi error:', error);
        setIsCallActive(false);
        setIsConnecting(false);
        toast.error('Voice call error. Please check your microphone permissions.');
      });

      vapiRef.current.on('message', (message) => {
        if (message.type === 'transcript') {
          console.log(`${message.role}: ${message.transcript}`);
        }
      });
    }

    // Cleanup on unmount
    return () => {
      if (vapiRef.current) {
        vapiRef.current.stop();
        vapiRef.current = null;
      }
    };
  }, [apiKey, assistantId]);

  const handleToggleCall = async () => {
    if (!vapiRef.current) return;

    try {
      if (isCallActive) {
        // End the call
        vapiRef.current.stop();
        setIsCallActive(false);
      } else {
        // Start the call
        setIsConnecting(true);
        await vapiRef.current.start(assistantId);
      }
    } catch (error) {
      console.error('Error toggling call:', error);
      setIsConnecting(false);
      setIsCallActive(false);
      toast.error(
        error instanceof Error
          ? `Failed to start call: ${error.message}`
          : 'Failed to start voice call. Please try again.'
      );
    }
  };

  return (
    <button
      onClick={handleToggleCall}
      disabled={isConnecting || !apiKey || !assistantId}
      className={`
        group relative flex items-center justify-center
        rounded-full p-4 transition-all duration-200
        ${
          isCallActive
            ? 'bg-red-500 hover:bg-red-600 text-white'
            : 'bg-green-500 hover:bg-green-600 text-white'
        }
        ${isConnecting ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
      aria-label={isCallActive ? 'End call' : 'Start voice call'}
    >
      {isConnecting ? (
        <div className="h-6 w-6 animate-spin rounded-full border-2 border-white border-t-transparent" />
      ) : isCallActive ? (
        <PhoneOff className="h-6 w-6" />
      ) : (
        <Phone className="h-6 w-6" />
      )}
      {isCallActive && (
        <span className="absolute inset-0 animate-ping rounded-full bg-red-400 opacity-75" />
      )}
    </button>
  );
}

