'use client';
import { useEffect } from 'react';
import useGenerativeMindCursor from '@/hooks/useGenerativeMindCursor';

const GenerativeMindCursor = () => {
  useGenerativeMindCursor('generative-mind');

  return (
    <div className="pointer-events-none fixed left-0 top-0 z-0">
      <canvas id="generative-mind" className="h-screen w-screen" />
    </div>
  );
};

export default GenerativeMindCursor;