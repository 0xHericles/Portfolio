'use client';
import useNeuralFlowCursor from '@/hooks/useNeuralFlowCursor';

const NeuralFlowCursor = () => {
  useNeuralFlowCursor('neural-flow-canvas');

  return (
    <div className="pointer-events-none fixed left-0 top-0 z-0">
      <canvas id="neural-flow-canvas" className="h-screen w-screen" />
    </div>
  );
};

export default NeuralFlowCursor; 