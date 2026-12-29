import { useMemo, type MutableRefObject } from 'react';
import { Canvas } from '@react-three/fiber';
import type { ArchitectureLayerId } from '../../types/portfolio';
import FallbackCoreBackdrop from './FallbackCoreBackdrop';
import SystemCoreScene from './SystemCoreScene';
import ThreeErrorBoundary from './ThreeErrorBoundary';
import { isWebGLAvailable, useIsMobile, useReducedMotion } from './webglUtils';

interface SystemCoreCanvasProps {
  activeLayer: ArchitectureLayerId;
  onSelectLayer: (layer: ArchitectureLayerId) => void;
  scrollProgressRef: MutableRefObject<number>;
}

export default function SystemCoreCanvas({
  activeLayer,
  onSelectLayer,
  scrollProgressRef,
}: SystemCoreCanvasProps) {
  const webglReady = useMemo(() => isWebGLAvailable(), []);
  const reducedMotion = useReducedMotion();
  const isMobile = useIsMobile();

  if (!webglReady || reducedMotion) {
    return <FallbackCoreBackdrop />;
  }

  return (
    <ThreeErrorBoundary>
      <div
        className="fixed inset-0 z-0"
        aria-label="Interactive 3D fullstack system architecture"
      >
        <Canvas
          dpr={isMobile ? [1, 1.25] : [1, 2]}
          camera={{ position: [0.2, 0.45, isMobile ? 9.6 : 7.8], fov: isMobile ? 48 : 42, near: 0.1, far: 40 }}
          gl={{ antialias: !isMobile, alpha: false, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener(
              'webglcontextlost',
              (event) => {
                event.preventDefault();
              },
              false,
            );
          }}
        >
          <SystemCoreScene
            activeLayer={activeLayer}
            onSelectLayer={onSelectLayer}
            scrollProgressRef={scrollProgressRef}
            isMobile={isMobile}
          />
        </Canvas>
        {/* Subtle vignette keeps copy crisp over the 3D viewport */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 bg-[#171717]/45 md:bg-transparent"
          style={{
            backgroundImage:
              'radial-gradient(circle at 75% 42%, transparent 18%, rgba(23,23,23,0.45) 68%, rgba(23,23,23,0.82) 100%)',
          }}
        />
      </div>
    </ThreeErrorBoundary>
  );
}
