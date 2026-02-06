'use client';
import { useEffect } from 'react';
import useLatentSpaceCursor from '@/hooks/useLatentSpaceCursor';

const AiCursor = () => {
  // Use the new hook and provide the ID of our canvas
  useLatentSpaceCursor('ai-cursor-canvas');

  return (
    <div className="pointer-events-none fixed left-0 top-0 z-0">
      <canvas id="ai-cursor-canvas" className="h-screen w-screen" />
    </div>
  );
};

export default AiCursor; 