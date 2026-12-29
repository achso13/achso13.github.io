import { Component, useMemo, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import type { ArchitectureLayerId, PageId, ProjectItem } from '../../types/portfolio';
import CameraRig from './CameraRig';
import FallbackCoreBackdrop from './FallbackCoreBackdrop';
import ServerMonolith from './ServerMonolith';
import ThreeErrorBoundary from './ThreeErrorBoundary';
import { isWebGL2Available, isWebGLAvailable, useIsMobile, useReducedMotion } from './webglUtils';

class PostEffectsBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export interface MonolithCanvasProps {
  activePage: PageId;
  activeLayer: ArchitectureLayerId;
  activeExperienceIndex: number;
  activeProject: ProjectItem;
  projectSwapKey: number;
  resetToken: number;
  onSelectLayer: (layer: ArchitectureLayerId) => void;
  onSelectExperience: (index: number) => void;
  onCycleProject: () => void;
  onUserOrbitChange: (hasOrbited: boolean) => void;
}

export default function MonolithCanvas({
  activePage,
  activeLayer,
  activeExperienceIndex,
  activeProject,
  projectSwapKey,
  resetToken,
  onSelectLayer,
  onSelectExperience,
  onCycleProject,
  onUserOrbitChange,
}: MonolithCanvasProps) {
  const webglReady = useMemo(() => isWebGLAvailable(), []);
  const webgl2Ready = useMemo(() => isWebGL2Available(), []);
  const reducedMotion = useReducedMotion();
  const isMobile = useIsMobile(1024);

  if (!webglReady || reducedMotion) {
    return <FallbackCoreBackdrop />;
  }

  return (
    <ThreeErrorBoundary>
      <div
        className="h-full w-full"
        aria-label="Interactive 3D server monolith architecture"
      >
        <Canvas
          dpr={isMobile ? [1, 1.25] : [1, 2]}
          camera={{
            position: isMobile ? [2.4, 0.85, 7.2] : [2.5, 0.85, 6.2],
            fov: isMobile ? 46 : 40,
            near: 0.1,
            far: 45,
          }}
          gl={{
            antialias: true,
            alpha: false,
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.08,
            powerPreference: 'high-performance',
          }}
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
          <color attach="background" args={['#141414']} />
          <fog attach="fog" args={['#141414', 9.5, 24]} />

          {/* Procedural studio reflections — zero external HDRI/CDN fetch */}
          <Environment resolution={256} frames={1}>
            <Lightformer
              form="rect"
              intensity={3.0}
              position={[0, 6, 4]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[12, 8, 1]}
              color="#ffffff"
            />
            <Lightformer
              form="rect"
              intensity={2.4}
              position={[6, 2, 6]}
              rotation={[0, -Math.PI / 2.6, 0]}
              scale={[8, 9, 1]}
              color="#f5f5f5"
            />
            <Lightformer
              form="rect"
              intensity={1.9}
              position={[-6, 3, 5]}
              rotation={[0, Math.PI / 2.4, 0]}
              scale={[8, 8, 1]}
              color="#d4d4d4"
            />
            <Lightformer
              form="rect"
              intensity={2.4}
              position={[-6, 1, -3]}
              rotation={[0, Math.PI / 2, 0]}
              scale={[6, 6, 1]}
              color="#b91c1c"
            />
            <Lightformer
              form="ring"
              intensity={1.6}
              position={[0, -5, 2]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={10}
              color="#525252"
            />
          </Environment>

          <ambientLight intensity={0.62} />
          <hemisphereLight args={['#f5f5f5', '#2b2b2b', 0.65]} />
          <directionalLight position={[6, 7, 6]} intensity={1.65} color="#ffffff" />
          <directionalLight position={[-5, 3, 4]} intensity={0.75} color="#d4d4d4" />
          <directionalLight position={[-6, 2, -4]} intensity={0.85} color="#dc2626" />
          <pointLight position={[0, 0.16, -0.25]} intensity={2.6} distance={4.5} color="#ef4444" decay={2} />

          <ServerMonolith
            activePage={activePage}
            activeLayer={activeLayer}
            activeExperienceIndex={activeExperienceIndex}
            activeProject={activeProject}
            projectSwapKey={projectSwapKey}
            onSelectLayer={onSelectLayer}
            onSelectExperience={onSelectExperience}
            onCycleProject={onCycleProject}
            isMobile={isMobile}
          />

          <CameraRig
            activePage={activePage}
            isMobile={isMobile}
            resetToken={resetToken}
            onUserOrbitChange={onUserOrbitChange}
          />

          {!isMobile && webgl2Ready && (
            <PostEffectsBoundary>
              <EffectComposer multisampling={0}>
                <Bloom mipmapBlur luminanceThreshold={1.0} intensity={0.68} radius={0.62} />
              </EffectComposer>
            </PostEffectsBoundary>
          )}
        </Canvas>
      </div>
    </ThreeErrorBoundary>
  );
}
