'use client';
import useBoidsCursor from '@/hooks/useBoidsCursor';

const BoidsCursor = () => {
  // Use the new hook and provide the ID of our canvas
  useBoidsCursor('boids-canvas');

  return (
    <div className="pointer-events-none fixed left-0 top-0 z-0">
      <canvas id="boids-canvas" className="h-screen w-screen" />
    </div>
  );
};

export default BoidsCursor;