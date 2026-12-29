import { Component, useMemo, type ReactNode } from 'react';
import { Canvas } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer } from '@react-three/drei';
import { Bloom, EffectComposer, ToneMapping } from '@react-three/postprocessing';
import { ToneMappingMode } from 'postprocessing';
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
  forceExplode: boolean;
  autoRotate: boolean;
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
  forceExplode,
  autoRotate,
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

  const useDesktopPostFx = !isMobile && webgl2Ready;

  return (
    <ThreeErrorBoundary>
      <div
        className="h-full w-full"
        aria-label="Interactive 3D HD server monolith architecture"
      >
        <Canvas
          dpr={isMobile ? [1, 1.5] : [1, 1.75]}
          camera={{
            position: isMobile ? [2.5, 0.85, 7.6] : [2.75, 0.9, 6.85],
            fov: isMobile ? 46 : 40,
            near: 0.1,
            far: 45,
          }}
          gl={{
            antialias: true,
            alpha: false,
            toneMapping: useDesktopPostFx
              ? THREE.NoToneMapping
              : THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.06,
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
          <fog attach="fog" args={['#141414', 10.5, 25]} />

          {/* Procedural Studio Cyclorama Reflections (Zero External CDN Fetch) */}
          <Environment resolution={256} frames={1}>
            <Lightformer
              form="rect"
              intensity={3.6}
              position={[0, 7, 4]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[14, 9, 1]}
              color="#ffffff"
            />
            <Lightformer
              form="rect"
              intensity={2.8}
              position={[7, 2.5, 6]}
              rotation={[0, -Math.PI / 2.5, 0]}
              scale={[8, 10, 1]}
              color="#f5f5f5"
            />
            <Lightformer
              form="rect"
              intensity={2.2}
              position={[-6, 3.2, 5.5]}
              rotation={[0, Math.PI / 2.3, 0]}
              scale={[9, 9, 1]}
              color="#e5e5e5"
            />
            <Lightformer
              form="rect"
              intensity={2.4}
              position={[-7, 1, -3]}
              rotation={[0, Math.PI / 2, 0]}
              scale={[6, 7, 1]}
              color="#b91c1c"
            />
            <Lightformer
              form="ring"
              intensity={1.8}
              position={[0, -5, 2]}
              rotation={[-Math.PI / 2, 0, 0]}
              scale={10}
              color="#5c5c5c"
            />
          </Environment>

          <ambientLight intensity={0.58} />
          <hemisphereLight args={['#ffffff', '#2e2e2e', 0.7]} />
          <directionalLight position={[6, 7, 6]} intensity={1.75} color="#ffffff" />
          <directionalLight position={[-5, 3, 5]} intensity={0.85} color="#e5e5e5" />
          <directionalLight position={[-6, 2, -4]} intensity={0.85} color="#b91c1c" />
          <pointLight position={[0, 0.16, -0.25]} intensity={2.4} distance={4.2} color="#dc2626" decay={2} />

          <ServerMonolith
            activePage={activePage}
            activeLayer={activeLayer}
            activeExperienceIndex={activeExperienceIndex}
            activeProject={activeProject}
            projectSwapKey={projectSwapKey}
            forceExplode={forceExplode}
            onSelectLayer={onSelectLayer}
            onSelectExperience={onSelectExperience}
            onCycleProject={onCycleProject}
            isMobile={isMobile}
          />

          {!isMobile && (
            <ContactShadows
              position={[0, -1.94, 0]}
              frames={1}
              opacity={0.45}
              scale={5.2}
              blur={2.4}
              far={3.5}
              resolution={256}
              color="#000000"
            />
          )}

          <CameraRig
            activePage={activePage}
            isMobile={isMobile}
            resetToken={resetToken}
            autoRotate={autoRotate}
            onUserOrbitChange={onUserOrbitChange}
          />

          {useDesktopPostFx && (
            <PostEffectsBoundary>
              <EffectComposer multisampling={0}>
                <Bloom mipmapBlur luminanceThreshold={1.15} intensity={0.48} radius={0.55} />
                <ToneMapping mode={ToneMappingMode.AGX} />
              </EffectComposer>
            </PostEffectsBoundary>
          )}
        </Canvas>
      </div>
    </ThreeErrorBoundary>
  );
}
