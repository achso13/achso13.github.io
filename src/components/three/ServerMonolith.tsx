import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { ArchitectureLayerId, PageId, ProjectItem } from '../../types/portfolio';
import {
  createBrushedMetalTextures,
  createPcbCircuitTextures,
  createProjectDisplayTexture,
  createVentGrilleTextures,
} from './proceduralTextures';

interface ServerMonolithProps {
  activePage: PageId;
  activeLayer: ArchitectureLayerId;
  activeExperienceIndex: number;
  activeProject: ProjectItem;
  projectSwapKey: number;
  onSelectLayer: (layer: ArchitectureLayerId) => void;
  onSelectExperience: (index: number) => void;
  onCycleProject: () => void;
  isMobile: boolean;
}

const LAYER_ORDER: { id: ArchitectureLayerId; y: number }[] = [
  { id: 'frontend', y: 1.08 },
  { id: 'backend', y: 0.66 },
  { id: 'database', y: 0.24 },
  { id: 'devops', y: -0.18 },
];

const EXP_SLOT_Y = [-0.72, -1.04, -1.36];
const IRIS_PETAL_COUNT = 6;

const FIBER_CURVES = [
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, 0.42, -0.34),
    new THREE.Vector3(-0.88, 0.85, -0.25),
    new THREE.Vector3(-0.76, 1.08, 0.16),
  ]),
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.34, 0.42, -0.34),
    new THREE.Vector3(0.88, 0.62, -0.2),
    new THREE.Vector3(0.76, 0.66, 0.16),
  ]),
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.32, 0.08, -0.34),
    new THREE.Vector3(-0.86, 0.2, -0.18),
    new THREE.Vector3(-0.72, 0.24, 0.18),
  ]),
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.32, -0.05, -0.34),
    new THREE.Vector3(0.88, -0.15, -0.22),
    new THREE.Vector3(0.74, -0.18, 0.16),
  ]),
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.28, -0.22, -0.32),
    new THREE.Vector3(-0.92, -0.74, -0.22),
    new THREE.Vector3(-0.7, -1.04, 0.18),
  ]),
  new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.28, -0.22, -0.32),
    new THREE.Vector3(0.92, -0.72, -0.24),
    new THREE.Vector3(0.7, -0.72, 0.18),
  ]),
];

function useHoverCursor(hovered: boolean) {
  useEffect(() => {
    if (!hovered) return;
    const prev = document.body.style.cursor;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = prev;
    };
  }, [hovered]);
}

export default function ServerMonolith({
  activePage,
  activeLayer,
  activeExperienceIndex,
  activeProject,
  projectSwapKey,
  onSelectLayer,
  onSelectExperience,
  onCycleProject,
  isMobile,
}: ServerMonolithProps) {
  const monolithRef = useRef<THREE.Group>(null);
  const leftDoorRef = useRef<THREE.Group>(null);
  const rightDoorRef = useRef<THREE.Group>(null);
  const coreCrystalRef = useRef<THREE.Mesh>(null);
  const turbineARef = useRef<THREE.Mesh>(null);
  const turbineBRef = useRef<THREE.Mesh>(null);
  const bladeRefs = useRef<(THREE.Group | null)[]>([]);
  const expTrayRefs = useRef<(THREE.Group | null)[]>([]);
  const displayGroupRef = useRef<THREE.Group>(null);
  const beaconDomeRef = useRef<THREE.Mesh>(null);
  const irisRefs = useRef<(THREE.Group | null)[]>([]);
  const waveRingRefs = useRef<(THREE.Mesh | null)[]>([]);
  const pulseRefs = useRef<(THREE.Mesh | null)[]>([]);
  const swapImpulseRef = useRef(0);
  const prevSwapKeyRef = useRef(projectSwapKey);

  const [hoveredLayer, setHoveredLayer] = useState<ArchitectureLayerId | null>(null);
  const [hoveredExp, setHoveredExp] = useState<number | null>(null);
  const [hoveredSlab, setHoveredSlab] = useState(false);

  useHoverCursor(Boolean(hoveredLayer || hoveredExp !== null || hoveredSlab));

  // Procedural PBR textures (0 external CDN fetches)
  const brushed = useMemo(() => createBrushedMetalTextures(), []);
  const pcb = useMemo(() => createPcbCircuitTextures(), []);
  const vent = useMemo(() => createVentGrilleTextures(), []);

  useEffect(() => {
    return () => {
      brushed.dispose();
      pcb.dispose();
      vent.dispose();
    };
  }, [brushed, pcb, vent]);

  // Live 3D project display texture
  const displayTexture = useMemo(() => createProjectDisplayTexture(activeProject), [activeProject]);
  useEffect(() => {
    return () => {
      displayTexture.dispose();
    };
  }, [displayTexture]);

  // Fiber optic tube geometries
  const fiberGeometries = useMemo(
    () =>
      FIBER_CURVES.map((curve) => new THREE.TubeGeometry(curve, isMobile ? 16 : 28, 0.015, 6, false)),
    [isMobile],
  );
  useEffect(() => {
    return () => {
      fiberGeometries.forEach((g) => g.dispose());
    };
  }, [fiberGeometries]);

  const pulsePos = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const clampedDelta = Math.min(delta, 0.05);

    if (prevSwapKeyRef.current !== projectSwapKey) {
      prevSwapKeyRef.current = projectSwapKey;
      swapImpulseRef.current = 1.0;
    }
    swapImpulseRef.current = THREE.MathUtils.damp(swapImpulseRef.current, 0, 7.5, clampedDelta);

    // Subtle heroic idle hover
    if (monolithRef.current) {
      monolithRef.current.position.y = Math.sin(t * 0.65) * 0.04;
    }

    // Articulated side armor doors
    let doorX = 1.12;
    let doorRot = 0;
    if (activePage === 'about') {
      doorX = 1.78;
      doorRot = 0.42;
    } else if (activePage === 'experience') {
      doorX = 1.36;
      doorRot = 0.16;
    } else if (activePage === 'projects') {
      doorX = 1.5;
      doorRot = 0.24;
    } else if (activePage === 'contact') {
      doorX = 1.08;
      doorRot = 0;
    }

    if (leftDoorRef.current) {
      leftDoorRef.current.position.x = THREE.MathUtils.damp(leftDoorRef.current.position.x, -doorX, 5.2, clampedDelta);
      leftDoorRef.current.rotation.y = THREE.MathUtils.damp(leftDoorRef.current.rotation.y, -doorRot, 5.2, clampedDelta);
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.position.x = THREE.MathUtils.damp(rightDoorRef.current.position.x, doorX, 5.2, clampedDelta);
      rightDoorRef.current.rotation.y = THREE.MathUtils.damp(rightDoorRef.current.rotation.y, doorRot, 5.2, clampedDelta);
    }

    // Internal core crystal & cooling turbine rings
    if (coreCrystalRef.current) {
      coreCrystalRef.current.rotation.y += clampedDelta * (activePage === 'about' ? 0.9 : 0.42);
      coreCrystalRef.current.rotation.x += clampedDelta * 0.22;
      const corePulse = 1 + Math.sin(t * 2.5) * 0.055;
      coreCrystalRef.current.scale.setScalar(corePulse);
    }
    if (turbineARef.current) {
      turbineARef.current.rotation.z += clampedDelta * 0.55;
    }
    if (turbineBRef.current) {
      turbineBRef.current.rotation.z -= clampedDelta * 0.4;
    }

    // 4 Modular Stack Blades (Exploded View on About)
    LAYER_ORDER.forEach((layer, idx) => {
      const blade = bladeRefs.current[idx];
      if (!blade) return;
      const isSelected = activeLayer === layer.id;
      let targetZ = 0.08;
      let targetY = layer.y;
      if (activePage === 'about') {
        targetZ = isSelected ? 1.12 : 0.36 + idx * 0.09;
        targetY = layer.y + (idx - 1.5) * -0.04;
      } else if (activePage === 'projects') {
        targetZ = -0.06;
      }
      if (hoveredLayer === layer.id && activePage !== 'contact') {
        targetZ += 0.14;
      }
      blade.position.z = THREE.MathUtils.damp(blade.position.z, targetZ, 6.2, clampedDelta);
      blade.position.y = THREE.MathUtils.damp(blade.position.y, targetY, 6.2, clampedDelta);
    });

    // 3 Experience Rack Cartridges (Slide-out drawer on Experience)
    EXP_SLOT_Y.forEach((slotY, idx) => {
      const tray = expTrayRefs.current[idx];
      if (!tray) return;
      const isSelected = activeExperienceIndex === idx;
      let targetZ = 0.08;
      if (activePage === 'experience') {
        targetZ = isSelected ? 1.05 : 0.2;
      }
      if (hoveredExp === idx && activePage !== 'contact') {
        targetZ += 0.12;
      }
      tray.position.z = THREE.MathUtils.damp(tray.position.z, targetZ, 6.4, clampedDelta);
      tray.position.y = slotY;
    });

    // Deployable 3D Project Display Slab (Projects mode + mechanical cartridge swap impulse)
    if (displayGroupRef.current) {
      const showSlab = activePage === 'projects';
      const targetScale = showSlab ? 1.0 : 0.01;
      const recoilZ = swapImpulseRef.current * -0.38;
      const recoilRotX = swapImpulseRef.current * -0.22;
      const targetZ = showSlab ? 1.28 + recoilZ : 0.25;
      const targetY = showSlab ? 0.32 : 0.0;

      const s = THREE.MathUtils.damp(displayGroupRef.current.scale.x, targetScale, 6.5, clampedDelta);
      displayGroupRef.current.scale.setScalar(s);
      displayGroupRef.current.position.z = THREE.MathUtils.damp(displayGroupRef.current.position.z, targetZ, 6.2, clampedDelta);
      displayGroupRef.current.position.y = THREE.MathUtils.damp(displayGroupRef.current.position.y, targetY, 6.2, clampedDelta);
      displayGroupRef.current.rotation.x = THREE.MathUtils.damp(displayGroupRef.current.rotation.x, recoilRotX, 7.0, clampedDelta);
      displayGroupRef.current.visible = s > 0.03;
    }

    // Top Optical Signal Beacon / Iris Aperture (Contact mode)
    const isContact = activePage === 'contact';
    irisRefs.current.forEach((petal) => {
      if (!petal) return;
      petal.rotation.x = THREE.MathUtils.damp(petal.rotation.x, isContact ? -1.05 : 0.0, 5.5, clampedDelta);
    });
    if (beaconDomeRef.current) {
      const targetY = isContact ? 2.02 : 1.72;
      beaconDomeRef.current.position.y = THREE.MathUtils.damp(beaconDomeRef.current.position.y, targetY, 5.5, clampedDelta);
      const s = THREE.MathUtils.damp(beaconDomeRef.current.scale.x, isContact ? 1.0 : 0.01, 6.2, clampedDelta);
      beaconDomeRef.current.scale.setScalar(s);
      beaconDomeRef.current.visible = s > 0.04;
    }

    waveRingRefs.current.forEach((ring, i) => {
      if (!ring) return;
      ring.visible = isContact;
      if (!isContact) return;
      const phase = (t * 0.65 + i / 3) % 1;
      ring.position.y = 2.05 + phase * 1.15;
      ring.scale.setScalar(0.55 + phase * 2.15);
      const mat = ring.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - phase) * 0.72;
    });

    // Fiber-optic crimson pulses
    FIBER_CURVES.forEach((curve, i) => {
      const pulse = pulseRefs.current[i];
      if (!pulse) return;
      const speed = activePage === 'about' ? 0.58 : 0.34;
      const u = (t * speed + i * 0.17) % 1;
      curve.getPointAt(u, pulsePos);
      pulse.position.copy(pulsePos);
    });
  });

  const boltPositions: [number, number, number][] = [
    [-0.96, 1.58, 0.74],
    [0.96, 1.58, 0.74],
    [-0.96, -1.58, 0.74],
    [0.96, -1.58, 0.74],
    [-0.96, 1.58, -0.74],
    [0.96, 1.58, -0.74],
    [-0.96, -1.58, -0.74],
    [0.96, -1.58, -0.74],
  ];

  return (
    <group ref={monolithRef}>
      {/* Ground plinth & subtle architectural halo */}
      <group position={[0, -1.86, 0]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[1.62, 1.72, 0.14, 48]} />
          <meshStandardMaterial
            color="#262626"
            metalness={0.82}
            roughness={0.34}
            roughnessMap={brushed.roughnessMap}
            bumpMap={brushed.bumpMap}
            bumpScale={0.008}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.075, 0]}>
          <ringGeometry args={[1.54, 1.59, 64]} />
          <meshBasicMaterial color="#b91c1c" transparent opacity={0.65} />
        </mesh>
      </group>

      {/* Outer chassis frame: 4 machined corner rails */}
      {[
        [-0.96, 0, 0.68],
        [0.96, 0, 0.68],
        [-0.96, 0, -0.68],
        [0.96, 0, -0.68],
      ].map(([x, y, z], idx) => (
        <mesh key={`rail-${idx}`} position={[x, y, z]}>
          <boxGeometry args={[0.16, 3.44, 0.16]} />
          <meshStandardMaterial
            color="#353535"
            metalness={0.82}
            roughness={0.32}
            roughnessMap={brushed.roughnessMap}
            bumpMap={brushed.bumpMap}
            bumpScale={0.01}
          />
        </mesh>
      ))}

      {/* Top & bottom exhaust caps with perforated vent grille */}
      {[1.66, -1.66].map((yPos, i) => (
        <group key={`cap-${i}`} position={[0, yPos, 0]}>
          <mesh>
            <boxGeometry args={[2.12, 0.18, 1.56]} />
            <meshStandardMaterial
              color="#2f2f2f"
              metalness={0.82}
              roughness={0.32}
              roughnessMap={brushed.roughnessMap}
            />
          </mesh>
          <mesh position={[0, i === 0 ? 0.095 : -0.095, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.68, 1.12]} />
            <meshStandardMaterial
              map={vent.map}
              bumpMap={vent.bumpMap}
              bumpScale={0.03}
              metalness={0.6}
              roughness={0.5}
            />
          </mesh>
        </group>
      ))}

      {/* Front recessed bolts */}
      {boltPositions.map((pos, i) => (
        <mesh key={`bolt-${i}`} position={pos} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.032, 0.032, 0.03, 6]} />
          <meshStandardMaterial color="#737373" metalness={0.95} roughness={0.2} />
        </mesh>
      ))}

      {/* Vertical crimson edge status pipes (selective bloom) */}
      {[-0.86, 0.86].map((xPos) => (
        <mesh key={`pipe-${xPos}`} position={[xPos, 0, 0.74]}>
          <boxGeometry args={[0.022, 3.04, 0.022]} />
          <meshStandardMaterial
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={activePage === 'contact' ? 2.6 : 1.7}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Internal PCB backplane */}
      <mesh position={[0, 0, -0.58]}>
        <boxGeometry args={[1.82, 3.16, 0.08]} />
        <meshStandardMaterial
          map={pcb.map}
          emissive="#dc2626"
          emissiveMap={pcb.emissiveMap}
          emissiveIntensity={activePage === 'about' ? 2.2 : 1.0}
          bumpMap={pcb.bumpMap}
          bumpScale={0.02}
          metalness={0.55}
          roughness={0.42}
        />
      </mesh>

      {/* Smoked glass optical core chamber & crimson emitter */}
      <group position={[0, 0.16, -0.28]}>
        <mesh>
          <cylinderGeometry args={[0.42, 0.42, 1.08, 24]} />
          <meshPhysicalMaterial
            color="#171717"
            roughness={0.12}
            metalness={0.2}
            clearcoat={1}
            clearcoatRoughness={0.1}
            transparent
            opacity={0.42}
          />
        </mesh>
        <mesh ref={coreCrystalRef}>
          <octahedronGeometry args={[0.24, 0]} />
          <meshStandardMaterial
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={2.6}
            metalness={0.3}
            roughness={0.15}
            toneMapped={false}
          />
        </mesh>
        <mesh ref={turbineARef} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.35, 0.018, 10, 36]} />
          <meshStandardMaterial color="#a3a3a3" metalness={0.95} roughness={0.18} />
        </mesh>
        <mesh ref={turbineBRef} rotation={[Math.PI / 3, 0.4, 0]}>
          <torusGeometry args={[0.31, 0.014, 10, 36]} />
          <meshStandardMaterial color="#dc2626" emissive="#dc2626" emissiveIntensity={1.6} toneMapped={false} />
        </mesh>
      </group>

      {/* Curved fiber-optic conduits + flowing data pulses */}
      {fiberGeometries.map((geometry, idx) => (
        <mesh key={`fiber-${idx}`} geometry={geometry}>
          <meshStandardMaterial
            color="#7f1d1d"
            emissive="#b91c1c"
            emissiveIntensity={activePage === 'about' ? 1.5 : 0.75}
            metalness={0.4}
            roughness={0.25}
          />
        </mesh>
      ))}
      {FIBER_CURVES.map((_, idx) => (
        <mesh
          key={`pulse-${idx}`}
          ref={(el) => {
            pulseRefs.current[idx] = el;
          }}
        >
          <sphereGeometry args={[0.032, 8, 8]} />
          <meshBasicMaterial color="#ffffff" toneMapped={false} />
        </mesh>
      ))}

      {/* Articulated Left Armor Door */}
      <group ref={leftDoorRef} position={[-1.12, 0, 0]}>
        <mesh>
          <boxGeometry args={[0.14, 3.06, 1.24]} />
          <meshStandardMaterial
            color="#202020"
            metalness={0.86}
            roughness={0.32}
            roughnessMap={brushed.roughnessMap}
            bumpMap={brushed.bumpMap}
            bumpScale={0.012}
          />
        </mesh>
        {[-0.9, -0.45, 0, 0.45, 0.9].map((ly) => (
          <mesh key={`llv-${ly}`} position={[-0.08, ly, 0]}>
            <boxGeometry args={[0.03, 0.14, 0.92]} />
            <meshStandardMaterial color="#303030" metalness={0.9} roughness={0.26} />
          </mesh>
        ))}
        <mesh position={[-0.08, 0, 0.56]}>
          <boxGeometry args={[0.02, 2.75, 0.03]} />
          <meshStandardMaterial color="#b91c1c" emissive="#dc2626" emissiveIntensity={1.2} toneMapped={false} />
        </mesh>
      </group>

      {/* Articulated Right Armor Door */}
      <group ref={rightDoorRef} position={[1.12, 0, 0]}>
        <mesh>
          <boxGeometry args={[0.14, 3.06, 1.24]} />
          <meshStandardMaterial
            color="#202020"
            metalness={0.86}
            roughness={0.32}
            roughnessMap={brushed.roughnessMap}
            bumpMap={brushed.bumpMap}
            bumpScale={0.012}
          />
        </mesh>
        {[-0.9, -0.45, 0, 0.45, 0.9].map((ly) => (
          <mesh key={`rlv-${ly}`} position={[0.08, ly, 0]}>
            <boxGeometry args={[0.03, 0.14, 0.92]} />
            <meshStandardMaterial color="#303030" metalness={0.9} roughness={0.26} />
          </mesh>
        ))}
        <mesh position={[0.08, 0, 0.56]}>
          <boxGeometry args={[0.02, 2.75, 0.03]} />
          <meshStandardMaterial color="#b91c1c" emissive="#dc2626" emissiveIntensity={1.2} toneMapped={false} />
        </mesh>
      </group>

      {/* 4 Interactive Stack Blades (Exploded View on About) */}
      {LAYER_ORDER.map((layer, idx) => {
        const isActive = activeLayer === layer.id;
        const isHovered = hoveredLayer === layer.id;
        const ledColor = isActive ? '#ef4444' : isHovered ? '#dc2626' : '#404040';
        const ledIntensity = isActive ? 2.4 : isHovered ? 1.5 : 0.3;

        return (
          <group
            key={layer.id}
            ref={(el) => {
              bladeRefs.current[idx] = el;
            }}
            position={[0, layer.y, 0.08]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectLayer(layer.id);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredLayer(layer.id);
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              setHoveredLayer(null);
            }}
          >
            {/* Internal PCB blade deck */}
            <mesh position={[0, -0.02, 0.02]}>
              <boxGeometry args={[1.54, 0.12, 0.88]} />
              <meshStandardMaterial
                map={pcb.map}
                emissive="#dc2626"
                emissiveMap={pcb.emissiveMap}
                emissiveIntensity={isActive ? 1.8 : 0.5}
                metalness={0.6}
                roughness={0.42}
              />
            </mesh>
            {/* Heatsink fins */}
            {[-0.56, -0.34, -0.12, 0.12, 0.34, 0.56].map((fx) => (
              <mesh key={`fin-${fx}`} position={[fx, 0.08, -0.08]}>
                <boxGeometry args={[0.04, 0.12, 0.62]} />
                <meshStandardMaterial color="#353535" metalness={0.92} roughness={0.22} />
              </mesh>
            ))}
            {/* Front machined faceplate */}
            <mesh position={[0, 0, 0.48]}>
              <boxGeometry args={[1.6, 0.28, 0.08]} />
              <meshStandardMaterial
                color={isActive ? '#2d2d2d' : '#212121'}
                metalness={0.86}
                roughness={0.28}
                roughnessMap={brushed.roughnessMap}
              />
            </mesh>
            {/* Recessed pull handle */}
            <mesh position={[0.48, 0, 0.54]}>
              <boxGeometry args={[0.38, 0.045, 0.04]} />
              <meshStandardMaterial color="#737373" metalness={0.95} roughness={0.2} />
            </mesh>
            {/* Active status LED bar */}
            <mesh position={[-0.36, 0, 0.53]}>
              <boxGeometry args={[0.62, 0.036, 0.025]} />
              <meshStandardMaterial
                color={ledColor}
                emissive={ledColor}
                emissiveIntensity={ledIntensity}
                toneMapped={false}
              />
            </mesh>
          </group>
        );
      })}

      {/* Divider beam separating stack bay and experience rack */}
      <mesh position={[0, -0.46, 0.38]}>
        <boxGeometry args={[1.78, 0.09, 0.88]} />
        <meshStandardMaterial color="#2b2b2b" metalness={0.9} roughness={0.25} />
      </mesh>

      {/* 3 Interactive Experience Rack Cartridges */}
      {EXP_SLOT_Y.map((slotY, idx) => {
        const isActive = activeExperienceIndex === idx;
        const isHovered = hoveredExp === idx;
        const ledColor = isActive ? '#ef4444' : isHovered ? '#dc2626' : '#3a3a3a';
        const ledIntensity = isActive ? 2.5 : isHovered ? 1.4 : 0.25;

        return (
          <group
            key={`exp-${idx}`}
            ref={(el) => {
              expTrayRefs.current[idx] = el;
            }}
            position={[0, slotY, 0.08]}
            onClick={(e) => {
              e.stopPropagation();
              onSelectExperience(idx);
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredExp(idx);
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              setHoveredExp(null);
            }}
          >
            {/* Tray chassis */}
            <mesh position={[0, 0, 0.02]}>
              <boxGeometry args={[1.56, 0.22, 0.92]} />
              <meshStandardMaterial
                color={isActive ? '#2c2c2c' : '#1e1e1e'}
                metalness={0.85}
                roughness={0.32}
                roughnessMap={brushed.roughnessMap}
              />
            </mesh>
            {/* Dual slide rails */}
            {[-0.78, 0.78].map((rx) => (
              <mesh key={`rail-${rx}`} position={[rx, 0, 0]}>
                <boxGeometry args={[0.024, 0.06, 0.84]} />
                <meshStandardMaterial
                  color={ledColor}
                  emissive={ledColor}
                  emissiveIntensity={ledIntensity}
                  toneMapped={false}
                />
              </mesh>
            ))}
            {/* Front faceplate */}
            <mesh position={[0, 0, 0.5]}>
              <boxGeometry args={[1.6, 0.24, 0.06]} />
              <meshStandardMaterial color="#252525" metalness={0.88} roughness={0.28} />
            </mesh>
            {/* Pull bar */}
            <mesh position={[0, 0, 0.55]}>
              <boxGeometry args={[0.56, 0.036, 0.04]} />
              <meshStandardMaterial color="#7a7a7a" metalness={0.95} roughness={0.2} />
            </mesh>
            {/* Dual LED indicator pips */}
            {[-0.64, -0.52].map((lx) => (
              <mesh key={`led-${lx}`} position={[lx, 0, 0.54]}>
                <boxGeometry args={[0.055, 0.055, 0.02]} />
                <meshStandardMaterial
                  color={ledColor}
                  emissive={ledColor}
                  emissiveIntensity={ledIntensity}
                  toneMapped={false}
                />
              </mesh>
            ))}
          </group>
        );
      })}

      {/* Deployable 3D Live Project Display Slab */}
      <group
        ref={displayGroupRef}
        position={[0, 0, 0.25]}
        scale={0.01}
        visible={false}
        onClick={(e) => {
          e.stopPropagation();
          onCycleProject();
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredSlab(true);
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredSlab(false);
        }}
      >
        {/* Twin articulated mounting arms */}
        {[-0.78, 0.78].map((ax) => (
          <mesh key={`arm-${ax}`} position={[ax, 0, -0.45]} rotation={[0.18, 0, 0]}>
            <boxGeometry args={[0.1, 0.1, 0.85]} />
            <meshStandardMaterial color="#2d2d2d" metalness={0.9} roughness={0.26} />
          </mesh>
        ))}

        {/* Machined aluminum bezel frame */}
        <mesh position={[0, 0, -0.05]}>
          <boxGeometry args={[3.04, 1.96, 0.09]} />
          <meshStandardMaterial
            color="#222222"
            metalness={0.88}
            roughness={0.26}
            roughnessMap={brushed.roughnessMap}
          />
        </mesh>

        {/* Crimson corner edge accents */}
        {[
          [-1.51, 0.92],
          [1.51, 0.92],
          [-1.51, -0.92],
          [1.51, -0.92],
        ].map(([cx, cy], idx) => (
          <mesh key={`corner-${idx}`} position={[cx, cy, 0.0]}>
            <boxGeometry args={[0.06, 0.18, 0.05]} />
            <meshStandardMaterial
              color="#ef4444"
              emissive="#ef4444"
              emissiveIntensity={2.0}
              toneMapped={false}
            />
          </mesh>
        ))}

        {/* Crisp live project canvas screen */}
        <mesh position={[0, 0, 0.005]}>
          <planeGeometry args={[2.86, 1.79]} />
          <meshStandardMaterial
            map={displayTexture}
            emissive="#ffffff"
            emissiveMap={displayTexture}
            emissiveIntensity={0.62}
            roughness={0.3}
            metalness={0.08}
          />
        </mesh>
      </group>

      {/* Top Optical Signal Beacon & 6-Petal Iris Aperture (Contact mode) */}
      <group position={[0, 1.76, 0]}>
        <mesh>
          <cylinderGeometry args={[0.56, 0.62, 0.08, 32]} />
          <meshStandardMaterial color="#323232" metalness={0.85} roughness={0.28} />
        </mesh>
        {Array.from({ length: IRIS_PETAL_COUNT }).map((_, i) => {
          const angle = (i / IRIS_PETAL_COUNT) * Math.PI * 2;
          return (
            <group key={`petal-pivot-${i}`} rotation={[0, angle, 0]}>
              <group
                ref={(el) => {
                  irisRefs.current[i] = el;
                }}
                position={[0, 0.05, 0.34]}
              >
                <mesh position={[0, 0, -0.14]}>
                  <boxGeometry args={[0.34, 0.05, 0.36]} />
                  <meshStandardMaterial color="#2a2a2a" metalness={0.85} roughness={0.3} />
                </mesh>
                <mesh position={[0, 0.03, -0.28]}>
                  <boxGeometry args={[0.24, 0.02, 0.04]} />
                  <meshStandardMaterial color="#dc2626" emissive="#dc2626" emissiveIntensity={1.6} toneMapped={false} />
                </mesh>
              </group>
            </group>
          );
        })}
      </group>

      {/* Central rising crimson optical beacon emitter */}
      <mesh ref={beaconDomeRef} position={[0, 1.72, 0]} scale={0.01} visible={false}>
        <sphereGeometry args={[0.26, 24, 24]} />
        <meshStandardMaterial
          color="#ef4444"
          emissive="#ef4444"
          emissiveIntensity={3.0}
          roughness={0.1}
          toneMapped={false}
        />
      </mesh>

      {/* Concentric expanding crimson signal waves (Contact mode) */}
      {[0, 1, 2].map((idx) => (
        <mesh
          key={`wave-${idx}`}
          ref={(el) => {
            waveRingRefs.current[idx] = el;
          }}
          position={[0, 2.05, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          visible={false}
        >
          <torusGeometry args={[0.42, 0.014, 10, 48]} />
          <meshBasicMaterial color="#ef4444" transparent opacity={0} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}
