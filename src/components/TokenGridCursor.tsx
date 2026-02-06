'use client';
import useTokenGrid from '@/hooks/useTokenGrid';

const TokenGridCursor = () => {
  useTokenGrid('token-grid-canvas');

  return (
    <div className="pointer-events-none fixed left-0 top-0 -z-10 h-full w-full">
      <canvas id="token-grid-canvas" className="h-full w-full" />
    </div>
  );
};

export default TokenGridCursor;