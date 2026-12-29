import { useEffect, useMemo, useRef, type ComponentRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import type { PageId } from '../../types/portfolio';

interface CameraRigProps {
  activePage: PageId;
  isMobile: boolean;
  resetToken: number;
  autoRotate: boolean;
  onUserOrbitChange: (hasOrbited: boolean) => void;
}

interface Pose {
  position: [number, number, number];
  target: [number, number, number];
}

const DESKTOP_POSES: Record<PageId, Pose> = {
  home: { position: [2.75, 0.9, 6.85], target: [-1.18, -0.05, 0] },
  about: { position: [3.35, 1.05, 5.75], target: [-1.12, 0.25, 0.2] },
  experience: { position: [2.35, -0.42, 5.35], target: [-1.08, -0.78, 0.28] },
  projects: { position: [0.45, 0.44, 6.95], target: [-1.25, 0.28, 0.42] },
  contact: { position: [2.2, 2.35, 6.2], target: [-1.1, 0.92, 0] },
};

const MOBILE_POSES: Record<PageId, Pose> = {
  home: { position: [2.5, 0.85, 7.6], target: [0, -0.05, 0] },
  about: { position: [2.75, 1.0, 6.8], target: [0, 0.22, 0.2] },
  experience: { position: [2.15, -0.42, 6.5], target: [0, -0.78, 0.25] },
  projects: { position: [0.28, 0.42, 7.45], target: [0, 0.28, 0.45] },
  contact: { position: [2.0, 2.25, 7.2], target: [0, 0.82, 0] },
};

export default function CameraRig({
  activePage,
  isMobile,
  resetToken,
  autoRotate,
  onUserOrbitChange,
}: CameraRigProps) {
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);
  const { camera } = useThree();
  const transitioningRef = useRef(true);

  const desiredPos = useMemo(() => new THREE.Vector3(), []);
  const desiredTarget = useMemo(() => new THREE.Vector3(), []);

  useEffect(() => {
    const pose = (isMobile ? MOBILE_POSES : DESKTOP_POSES)[activePage];
    desiredPos.set(...pose.position);
    desiredTarget.set(...pose.target);
    transitioningRef.current = true;
    onUserOrbitChange(false);
  }, [activePage, isMobile, resetToken, desiredPos, desiredTarget, onUserOrbitChange]);

  useFrame((_state, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    if (transitioningRef.current) {
      const step = Math.min(delta, 0.05);
      camera.position.x = THREE.MathUtils.damp(camera.position.x, desiredPos.x, 4.5, step);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, desiredPos.y, 4.5, step);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, desiredPos.z, 4.5, step);

      controls.target.x = THREE.MathUtils.damp(controls.target.x, desiredTarget.x, 4.5, step);
      controls.target.y = THREE.MathUtils.damp(controls.target.y, desiredTarget.y, 4.5, step);
      controls.target.z = THREE.MathUtils.damp(controls.target.z, desiredTarget.z, 4.5, step);
      controls.update();

      if (
        camera.position.distanceTo(desiredPos) < 0.025 &&
        controls.target.distanceTo(desiredTarget) < 0.025
      ) {
        transitioningRef.current = false;
      }
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      enablePan={false}
      autoRotate={autoRotate}
      autoRotateSpeed={0.85}
      minDistance={3.2}
      maxDistance={11.5}
      minPolarAngle={0.3}
      maxPolarAngle={Math.PI - 0.35}
      onStart={() => {
        transitioningRef.current = false;
        onUserOrbitChange(true);
      }}
    />
  );
}
