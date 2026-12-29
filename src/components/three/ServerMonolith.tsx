import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import type { ArchitectureLayerId, PageId, ProjectItem } from '../../types/portfolio';
import {
  createBladeFaceplateTexture,
  createBrushedMetalTextures,
  createCarbonWeaveTextures,
  createPcbCircuitTextures,
  createProjectDisplayTexture,
  createRackFaceplateTexture,
  createVentGrilleTextures,
} from './proceduralTextures';

interface ServerMonolithProps {
  activePage: PageId;
  activeLayer: ArchitectureLayerId;
  activeExperienceIndex: number;
  activeProject: ProjectItem;
  projectSwapKey: number;
  forceExplode: boolean;
  onSelectLayer: (layer: ArchitectureLayerId) => void;
  onSelectExperience: (index: number) => void;
  onCycleProject: () => void;
  isMobile: boolean;
}

const LAYER_ORDER: {
  id: ArchitectureLayerId;
  code: string;
  label: string;
  sublabel: string;
  y: number;
}[] = [
  { id: 'frontend', code: 'FE-01', label: 'Frontend', sublabel: 'VUE // REACT // TS', y: 1.08 },
  { id: 'backend', code: 'BE-02', label: 'Backend API', sublabel: 'LARAVEL // GO // PY', y: 0.66 },
  { id: 'database', code: 'DB-03', label: 'Database', sublabel: 'PGSQL // MYSQL // FB', y: 0.24 },
  { id: 'devops', code: 'OPS-04', label: 'DevOps', sublabel: 'CI/CD // AZURE // GIT', y: -0.18 },
];

const EXP_SLOTS: {
  code: string;
  company: string;
  period: string;
  y: number;
}[] = [
  { code: 'SLOT-01', company: 'Abhimantra · ESDM', period: '2026 – Present', y: -0.72 },
  { code: 'SLOT-02', company: 'Empore · SaaS HRIS', period: '2023 – 2026', y: -1.04 },
  { code: 'SLOT-03', company: 'Setjen DPD RI', period: '2021 – 2022', y: -1.36 },
];

const IRIS_PETAL_COUNT = 6;
const FAN_BLADE_COUNT = 7;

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
  forceExplode,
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
  const fanRotorARef = useRef<THREE.Group>(null);
  const fanRotorBRef = useRef<THREE.Group>(null);
  const bladeRefs = useRef<(THREE.Group | null)[]>([]);
  const expTrayRefs = useRef<(THREE.Group | null)[]>([]);
  const displayGroupRef = useRef<THREE.Group>(null);
  const turretGroupRef = useRef<THREE.Group>(null);
  const reticleRef = useRef<THREE.Mesh>(null);
  const irisRefs = useRef<(THREE.Group | null)[]>([]);
  const waveRingRefs = useRef<(THREE.Mesh | null)[]>([]);
  const pulseRefs = useRef<(THREE.Mesh | null)[]>([]);
  const swapImpulseRef = useRef(0);
  const prevSwapKeyRef = useRef(projectSwapKey);

  const [hoveredLayer, setHoveredLayer] = useState<ArchitectureLayerId | null>(null);
  const [hoveredExp, setHoveredExp] = useState<number | null>(null);
  const [hoveredSlab, setHoveredSlab] = useState(false);

  useHoverCursor(Boolean(hoveredLayer || hoveredExp !== null || hoveredSlab));

  // Procedural HD PBR textures (zero external CDN fetches)
  const brushed = useMemo(() => createBrushedMetalTextures(), []);
  const carbon = useMemo(() => createCarbonWeaveTextures(), []);
  const pcb = useMemo(() => createPcbCircuitTextures(), []);
  const vent = useMemo(() => createVentGrilleTextures(), []);

  const bladeFaceplates = useMemo(
    () =>
      LAYER_ORDER.map((layer) =>
        createBladeFaceplateTexture(layer.code, layer.label, layer.sublabel),
      ),
    [],
  );

  const rackFaceplates = useMemo(
    () =>
      EXP_SLOTS.map((slot) =>
        createRackFaceplateTexture(slot.code, slot.company, slot.period),
      ),
    [],
  );

  useEffect(() => {
    return () => {
      brushed.dispose();
      carbon.dispose();
      pcb.dispose();
      vent.dispose();
      bladeFaceplates.forEach((fp) => fp.dispose());
      rackFaceplates.forEach((fp) => fp.dispose());
    };
  }, [brushed, carbon, pcb, vent, bladeFaceplates, rackFaceplates]);

  // Ultra-HD 1536x960 project display canvas texture
  const displayTexture = useMemo(() => createProjectDisplayTexture(activeProject), [activeProject]);
  useEffect(() => {
    return () => {
      displayTexture.dispose();
    };
  }, [displayTexture]);

  // Fiber optic tubes
  const fiberGeometries = useMemo(
    () =>
      FIBER_CURVES.map(
        (curve) => new THREE.TubeGeometry(curve, isMobile ? 18 : 32, 0.017, 8, false),
      ),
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
    const dt = Math.min(delta, 0.05);
    const isExploded = forceExplode || activePage === 'about';

    if (prevSwapKeyRef.current !== projectSwapKey) {
      prevSwapKeyRef.current = projectSwapKey;
      swapImpulseRef.current = 1.0;
    }
    swapImpulseRef.current = THREE.MathUtils.damp(swapImpulseRef.current, 0, 7.5, dt);

    // Subtle heroic idle float
    if (monolithRef.current) {
      monolithRef.current.position.y = Math.sin(t * 0.6) * 0.032;
    }

    // Articulated side armor doors
    let doorX = 1.13;
    let doorRot = 0;
    if (isExploded) {
      doorX = 1.84;
      doorRot = 0.44;
    } else if (activePage === 'experience') {
      doorX = 1.38;
      doorRot = 0.16;
    } else if (activePage === 'projects') {
      doorX = 1.54;
      doorRot = 0.24;
    } else if (activePage === 'contact') {
      doorX = 1.1;
      doorRot = 0;
    }

    if (leftDoorRef.current) {
      leftDoorRef.current.position.x = THREE.MathUtils.damp(leftDoorRef.current.position.x, -doorX, 5.2, dt);
      leftDoorRef.current.rotation.y = THREE.MathUtils.damp(leftDoorRef.current.rotation.y, -doorRot, 5.2, dt);
    }
    if (rightDoorRef.current) {
      rightDoorRef.current.position.x = THREE.MathUtils.damp(rightDoorRef.current.position.x, doorX, 5.2, dt);
      rightDoorRef.current.rotation.y = THREE.MathUtils.damp(rightDoorRef.current.rotation.y, doorRot, 5.2, dt);
    }

    // Core crystal, turbine rings, & dual 7-blade cooling fans
    if (coreCrystalRef.current) {
      coreCrystalRef.current.rotation.y += dt * (isExploded ? 0.95 : 0.45);
      coreCrystalRef.current.rotation.x += dt * 0.22;
      coreCrystalRef.current.scale.setScalar(1 + Math.sin(t * 2.4) * 0.045);
    }
    if (turbineARef.current) turbineARef.current.rotation.z += dt * 0.6;
    if (turbineBRef.current) turbineBRef.current.rotation.z -= dt * 0.42;

    const fanSpeed = isExploded ? 5.6 : 3.2;
    if (fanRotorARef.current) fanRotorARef.current.rotation.y += dt * fanSpeed;
    if (fanRotorBRef.current) fanRotorBRef.current.rotation.y -= dt * (fanSpeed * 0.92);

    // 4 Modular Stack Blades (Exploded view on About or manual Explode toggle)
    LAYER_ORDER.forEach((layer, idx) => {
      const blade = bladeRefs.current[idx];
      if (!blade) return;
      const isSelected = activeLayer === layer.id;
      let targetZ = 0.08;
      let targetY = layer.y;
      if (isExploded) {
        targetZ = isSelected ? 1.16 : 0.42 + idx * 0.09;
        targetY = layer.y + (idx - 1.5) * -0.045;
      } else if (activePage === 'projects') {
        targetZ = -0.06;
      }
      if (hoveredLayer === layer.id && activePage !== 'contact') {
        targetZ += 0.14;
      }
      blade.position.z = THREE.MathUtils.damp(blade.position.z, targetZ, 6.2, dt);
      blade.position.y = THREE.MathUtils.damp(blade.position.y, targetY, 6.2, dt);
    });

    // 3 Experience Rack Cartridges
    EXP_SLOTS.forEach((slot, idx) => {
      const tray = expTrayRefs.current[idx];
      if (!tray) return;
      const isSelected = activeExperienceIndex === idx;
      let targetZ = 0.08;
      if (activePage === 'experience') {
        targetZ = isSelected ? 1.08 : 0.22;
      } else if (forceExplode) {
        targetZ = isSelected ? 0.65 : 0.24;
      }
      if (hoveredExp === idx && activePage !== 'contact') {
        targetZ += 0.12;
      }
      tray.position.z = THREE.MathUtils.damp(tray.position.z, targetZ, 6.4, dt);
      tray.position.y = slot.y;
    });

    // Deployable Ultra-HD Project Display Slab + Hydraulic Arms
    if (displayGroupRef.current) {
      const showSlab = activePage === 'projects';
      const targetScale = showSlab ? 1.0 : 0.01;
      const recoilZ = swapImpulseRef.current * -0.36;
      const recoilRotX = swapImpulseRef.current * -0.2;
      const targetZ = showSlab ? 1.32 + recoilZ : 0.25;
      const targetY = showSlab ? 0.32 : 0.0;

      const s = THREE.MathUtils.damp(displayGroupRef.current.scale.x, targetScale, 6.5, dt);
      displayGroupRef.current.scale.setScalar(s);
      displayGroupRef.current.position.z = THREE.MathUtils.damp(displayGroupRef.current.position.z, targetZ, 6.2, dt);
      displayGroupRef.current.position.y = THREE.MathUtils.damp(displayGroupRef.current.position.y, targetY, 6.2, dt);
      displayGroupRef.current.rotation.x = THREE.MathUtils.damp(displayGroupRef.current.rotation.x, recoilRotX, 7.0, dt);
      displayGroupRef.current.visible = s > 0.03;
    }

    // Top Precision Optical Lens Turret & 6-Petal Iris (Contact mode)
    const isContact = activePage === 'contact';
    irisRefs.current.forEach((petal) => {
      if (!petal) return;
      petal.rotation.x = THREE.MathUtils.damp(petal.rotation.x, isContact ? -1.08 : 0.0, 5.5, dt);
    });

    if (turretGroupRef.current) {
      const targetY = isContact ? 1.98 : 1.72;
      turretGroupRef.current.position.y = THREE.MathUtils.damp(turretGroupRef.current.position.y, targetY, 5.5, dt);
      const s = THREE.MathUtils.damp(turretGroupRef.current.scale.x, isContact ? 1.0 : 0.01, 6.2, dt);
      turretGroupRef.current.scale.setScalar(s);
      turretGroupRef.current.visible = s > 0.04;
    }

    if (reticleRef.current) {
      reticleRef.current.rotation.z += dt * 0.9;
    }

    waveRingRefs.current.forEach((ring, i) => {
      if (!ring) return;
      ring.visible = isContact;
      if (!isContact) return;
      const phase = (t * 0.62 + i / 3) % 1;
      ring.position.y = 2.18 + phase * 1.05;
      ring.scale.setScalar(0.5 + phase * 2.0);
      const mat = ring.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - phase) * 0.72;
    });

    // Flowing fiber-optic ruby pulses
    FIBER_CURVES.forEach((curve, i) => {
      const pulse = pulseRefs.current[i];
      if (!pulse) return;
      const speed = isExploded ? 0.56 : 0.34;
      const u = (t * speed + i * 0.17) % 1;
      curve.getPointAt(u, pulsePos);
      pulse.position.copy(pulsePos);
    });
  });

  const boltPositions: [number, number, number][] = [
    [-0.96, 1.58, 0.76],
    [0.96, 1.58, 0.76],
    [-0.96, -1.58, 0.76],
    [0.96, -1.58, 0.76],
    [-0.96, 1.58, -0.76],
    [0.96, 1.58, -0.76],
    [-0.96, -1.58, -0.76],
    [0.96, -1.58, -0.76],
  ];

  const roundSmooth = isMobile ? 1 : 2;

  return (
    <group ref={monolithRef}>
      {/* Precision Machined Base Plinth */}
      <group position={[0, -1.86, 0]}>
        <mesh receiveShadow>
          <cylinderGeometry args={[1.64, 1.78, 0.14, 56]} />
          <meshStandardMaterial
            color="#363636"
            metalness={0.82}
            roughness={0.32}
            roughnessMap={brushed.roughnessMap}
            bumpMap={brushed.bumpMap}
            bumpScale={0.01}
          />
        </mesh>
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[1.44, 1.52, 0.04, 56]} />
          <meshStandardMaterial
            color="#585858"
            metalness={0.88}
            roughness={0.26}
            roughnessMap={brushed.roughnessMap}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.074, 0]}>
          <ringGeometry args={[1.56, 1.61, 64]} />
          <meshStandardMaterial
            color="#b91c1c"
            emissive="#b91c1c"
            emissiveIntensity={1.45}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Outer CNC Exoskeleton: 4 Chamfered Brushed Gunmetal Corner Rails */}
      {[
        [-0.96, 0, 0.68],
        [0.96, 0, 0.68],
        [-0.96, 0, -0.68],
        [0.96, 0, -0.68],
      ].map(([x, y, z], idx) => (
        <RoundedBox
          key={`rail-${idx}`}
          args={[0.17, 3.46, 0.17]}
          radius={0.03}
          smoothness={roundSmooth}
          position={[x, y, z]}
        >
          <meshStandardMaterial
            color="#5a5a5a"
            metalness={0.86}
            roughness={0.28}
            roughnessMap={brushed.roughnessMap}
            bumpMap={brushed.bumpMap}
            bumpScale={0.012}
          />
        </RoundedBox>
      ))}

      {/* Horizontal CNC Structural Cross-Ribs */}
      {[1.52, -1.52].map((ry) => (
        <RoundedBox
          key={`cross-f-${ry}`}
          args={[1.82, 0.08, 0.12]}
          radius={0.02}
          smoothness={roundSmooth}
          position={[0, ry, 0.69]}
        >
          <meshStandardMaterial
            color="#4c4c4c"
            metalness={0.86}
            roughness={0.28}
            roughnessMap={brushed.roughnessMap}
          />
        </RoundedBox>
      ))}

      {/* Top & Bottom Chamfered Exhaust Caps + Honeycomb Grilles */}
      {[1.67, -1.67].map((yPos, i) => (
        <group key={`cap-${i}`} position={[0, yPos, 0]}>
          <RoundedBox args={[2.16, 0.2, 1.58]} radius={0.04} smoothness={roundSmooth}>
            <meshStandardMaterial
              color="#3a3a3a"
              metalness={0.82}
              roughness={0.32}
              roughnessMap={brushed.roughnessMap}
            />
          </RoundedBox>
          <mesh position={[0, i === 0 ? 0.104 : -0.104, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <planeGeometry args={[1.76, 1.18]} />
            <meshStandardMaterial
              map={vent.map}
              bumpMap={vent.bumpMap}
              bumpScale={0.035}
              metalness={0.65}
              roughness={0.45}
            />
          </mesh>
        </group>
      ))}

      {/* Dual Spinning 7-Blade Mechanical Cooling Fans on Top Exhaust Deck */}
      {[-0.64, 0.64].map((fx, fanIdx) => (
        <group key={`fan-${fanIdx}`} position={[fx, 1.77, -0.26]}>
          {/* Machined gunmetal fan shroud */}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.25, 0.024, 12, 32]} />
            <meshStandardMaterial color="#666666" metalness={0.9} roughness={0.24} />
          </mesh>
          {/* Rotating 7-blade rotor */}
          <group ref={fanIdx === 0 ? fanRotorARef : fanRotorBRef}>
            <mesh>
              <cylinderGeometry args={[0.06, 0.06, 0.04, 16]} />
              <meshStandardMaterial color="#808080" metalness={0.92} roughness={0.2} />
            </mesh>
            {Array.from({ length: FAN_BLADE_COUNT }).map((_, bIdx) => {
              const angle = (bIdx / FAN_BLADE_COUNT) * Math.PI * 2;
              return (
                <group key={`fb-${bIdx}`} rotation={[0, angle, 0]}>
                  <mesh position={[0.13, 0, 0]} rotation={[0.42, 0, 0]}>
                    <boxGeometry args={[0.18, 0.012, 0.055]} />
                    <meshStandardMaterial color="#454545" metalness={0.85} roughness={0.3} />
                  </mesh>
                </group>
              );
            })}
          </group>
        </group>
      ))}

      {/* Recessed Stainless Hex Corner Bolts */}
      {boltPositions.map((pos, i) => (
        <mesh key={`bolt-${i}`} position={pos} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.036, 0.036, 0.032, 6]} />
          <meshStandardMaterial color="#a3a3a3" metalness={0.96} roughness={0.18} />
        </mesh>
      ))}

      {/* Vertical Deep Ruby-Crimson Status Edge Pipes */}
      {[-0.86, 0.86].map((xPos) => (
        <mesh key={`pipe-${xPos}`} position={[xPos, 0, 0.75]}>
          <boxGeometry args={[0.024, 2.98, 0.024]} />
          <meshStandardMaterial
            color="#b91c1c"
            emissive="#dc2626"
            emissiveIntensity={activePage === 'contact' ? 1.85 : 1.35}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Internal High-Res PCB Backplane */}
      <mesh position={[0, 0, -0.58]}>
        <boxGeometry args={[1.82, 3.16, 0.08]} />
        <meshStandardMaterial
          map={pcb.map}
          emissive="#b91c1c"
          emissiveMap={pcb.emissiveMap}
          emissiveIntensity={forceExplode || activePage === 'about' ? 1.9 : 0.9}
          bumpMap={pcb.bumpMap}
          bumpScale={0.025}
          metalness={0.58}
          roughness={0.42}
        />
      </mesh>

      {/* Smoked Glass Optical Core Chamber & Deep Ruby Emitter */}
      <group position={[0, 0.16, -0.28]}>
        <mesh>
          <cylinderGeometry args={[0.42, 0.42, 1.08, 32]} />
          <meshPhysicalMaterial
            color="#1c1c1c"
            roughness={0.1}
            metalness={0.15}
            clearcoat={1}
            clearcoatRoughness={0.08}
            transparent
            opacity={0.44}
          />
        </mesh>
        {/* Top & bottom gunmetal glass collars */}
        {[0.54, -0.54].map((cy) => (
          <mesh key={`collar-${cy}`} position={[0, cy, 0]}>
            <cylinderGeometry args={[0.45, 0.45, 0.06, 32]} />
            <meshStandardMaterial color="#686868" metalness={0.9} roughness={0.24} />
          </mesh>
        ))}
        <mesh ref={coreCrystalRef}>
          <octahedronGeometry args={[0.23, 0]} />
          <meshStandardMaterial
            color="#991b1b"
            emissive="#dc2626"
            emissiveIntensity={1.9}
            metalness={0.35}
            roughness={0.18}
            toneMapped={false}
          />
        </mesh>
        <mesh ref={turbineARef} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.35, 0.018, 12, 40]} />
          <meshStandardMaterial color="#b0b0b0" metalness={0.95} roughness={0.18} />
        </mesh>
        <mesh ref={turbineBRef} rotation={[Math.PI / 3, 0.4, 0]}>
          <torusGeometry args={[0.31, 0.014, 10, 40]} />
          <meshStandardMaterial color="#b91c1c" emissive="#dc2626" emissiveIntensity={1.4} toneMapped={false} />
        </mesh>
      </group>

      {/* Braided Fiber-Optic Conduits + Metallic Ferrule Connectors + Ruby Pulses */}
      {fiberGeometries.map((geometry, idx) => {
        const start = FIBER_CURVES[idx].getPoint(0);
        const end = FIBER_CURVES[idx].getPoint(1);
        return (
          <group key={`fiber-${idx}`}>
            <mesh geometry={geometry}>
              <meshStandardMaterial
                color="#4a1414"
                emissive="#991b1b"
                emissiveIntensity={forceExplode || activePage === 'about' ? 1.35 : 0.7}
                metalness={0.5}
                roughness={0.3}
              />
            </mesh>
            <mesh position={start}>
              <cylinderGeometry args={[0.032, 0.032, 0.06, 12]} />
              <meshStandardMaterial color="#8a8a8a" metalness={0.92} roughness={0.22} />
            </mesh>
            <mesh position={end}>
              <cylinderGeometry args={[0.032, 0.032, 0.06, 12]} />
              <meshStandardMaterial color="#8a8a8a" metalness={0.92} roughness={0.22} />
            </mesh>
          </group>
        );
      })}
      {FIBER_CURVES.map((_, idx) => (
        <mesh
          key={`pulse-${idx}`}
          ref={(el) => {
            pulseRefs.current[idx] = el;
          }}
        >
          <sphereGeometry args={[0.03, 10, 10]} />
          <meshStandardMaterial
            color="#ef4444"
            emissive="#ef4444"
            emissiveIntensity={2.0}
            toneMapped={false}
          />
        </mesh>
      ))}

      {/* Articulated Left & Right Two-Tone Armor Doors (Carbon-Obsidian + Gunmetal Louvers) */}
      {([-1, 1] as const).map((side) => (
        <group
          key={`door-${side}`}
          ref={side === -1 ? leftDoorRef : rightDoorRef}
          position={[side * 1.13, 0, 0]}
        >
          <RoundedBox args={[0.15, 3.08, 1.26]} radius={0.03} smoothness={roundSmooth}>
            <meshStandardMaterial
              map={carbon.map}
              roughnessMap={carbon.roughnessMap}
              bumpMap={carbon.bumpMap}
              bumpScale={0.015}
              metalness={0.48}
              roughness={0.52}
            />
          </RoundedBox>
          {[-0.92, -0.46, 0, 0.46, 0.92].map((ly) => (
            <RoundedBox
              key={`lv-${side}-${ly}`}
              args={[0.035, 0.14, 0.96]}
              radius={0.012}
              smoothness={2}
              position={[side * 0.082, ly, 0]}
            >
              <meshStandardMaterial
                color="#5c5c5c"
                metalness={0.88}
                roughness={0.26}
                roughnessMap={brushed.roughnessMap}
              />
            </RoundedBox>
          ))}
          <mesh position={[side * 0.084, 0, 0.57]}>
            <boxGeometry args={[0.02, 2.72, 0.028]} />
            <meshStandardMaterial
              color="#b91c1c"
              emissive="#dc2626"
              emissiveIntensity={1.25}
              toneMapped={false}
            />
          </mesh>
        </group>
      ))}

      {/* 4 Interactive Stack Blades with High-Res Silkscreen Faceplates */}
      {LAYER_ORDER.map((layer, idx) => {
        const isActive = activeLayer === layer.id;
        const isHovered = hoveredLayer === layer.id;
        const ledColor = isActive ? '#dc2626' : isHovered ? '#b91c1c' : '#404040';
        const ledIntensity = isActive ? 1.85 : isHovered ? 1.2 : 0.2;
        const fp = bladeFaceplates[idx];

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
            {/* Internal PCB deck */}
            <mesh position={[0, -0.02, 0.02]}>
              <boxGeometry args={[1.54, 0.12, 0.88]} />
              <meshStandardMaterial
                map={pcb.map}
                emissive="#b91c1c"
                emissiveMap={pcb.emissiveMap}
                emissiveIntensity={isActive ? 1.6 : 0.45}
                metalness={0.62}
                roughness={0.4}
              />
            </mesh>
            {/* Brushed titanium heatsink fins */}
            {[-0.58, -0.42, -0.26, -0.1, 0.1, 0.26, 0.42, 0.58].map((fx) => (
              <mesh key={`fin-${fx}`} position={[fx, 0.08, -0.08]}>
                <boxGeometry args={[0.032, 0.12, 0.64]} />
                <meshStandardMaterial color="#6e6e6e" metalness={0.92} roughness={0.22} />
              </mesh>
            ))}
            {/* Chamfered gunmetal faceplate body */}
            <RoundedBox
              args={[1.62, 0.28, 0.09]}
              radius={0.024}
              smoothness={roundSmooth}
              position={[0, 0, 0.48]}
            >
              <meshStandardMaterial
                color={isActive ? '#4a4a4a' : '#3a3a3a'}
                metalness={0.84}
                roughness={0.3}
                roughnessMap={brushed.roughnessMap}
              />
            </RoundedBox>
            {/* 1024px Silkscreen detail front panel */}
            <mesh position={[0, 0, 0.527]}>
              <planeGeometry args={[1.54, 0.255]} />
              <meshStandardMaterial
                map={fp.map}
                bumpMap={fp.bumpMap}
                bumpScale={0.015}
                metalness={0.55}
                roughness={0.42}
              />
            </mesh>
            {/* Machined titanium pull latch */}
            <RoundedBox
              args={[0.26, 0.04, 0.045]}
              radius={0.01}
              smoothness={2}
              position={[0.62, 0, 0.545]}
            >
              <meshStandardMaterial color="#9a9a9a" metalness={0.95} roughness={0.18} />
            </RoundedBox>
            {/* Live ruby status LED strip */}
            <mesh position={[-0.64, 0, 0.534]}>
              <boxGeometry args={[0.025, 0.16, 0.018]} />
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

      {/* Brushed Gunmetal Bay Divider Beam */}
      <RoundedBox
        args={[1.8, 0.09, 0.9]}
        radius={0.02}
        smoothness={roundSmooth}
        position={[0, -0.46, 0.38]}
      >
        <meshStandardMaterial
          color="#555555"
          metalness={0.88}
          roughness={0.26}
          roughnessMap={brushed.roughnessMap}
        />
      </RoundedBox>

      {/* 3 Interactive Experience Rack Cartridges with Silkscreen Faceplates */}
      {EXP_SLOTS.map((slot, idx) => {
        const isActive = activeExperienceIndex === idx;
        const isHovered = hoveredExp === idx;
        const ledColor = isActive ? '#dc2626' : isHovered ? '#b91c1c' : '#3a3a3a';
        const ledIntensity = isActive ? 1.85 : isHovered ? 1.15 : 0.2;
        const fp = rackFaceplates[idx];

        return (
          <group
            key={slot.code}
            ref={(el) => {
              expTrayRefs.current[idx] = el;
            }}
            position={[0, slot.y, 0.08]}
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
            {/* Carbon-obsidian tray housing */}
            <mesh position={[0, 0, 0.02]}>
              <boxGeometry args={[1.56, 0.22, 0.92]} />
              <meshStandardMaterial
                map={carbon.map}
                roughnessMap={carbon.roughnessMap}
                metalness={0.55}
                roughness={0.48}
              />
            </mesh>
            {/* Dual illuminated ruby slide rails */}
            {[-0.785, 0.785].map((rx) => (
              <mesh key={`rail-${rx}`} position={[rx, 0, 0]}>
                <boxGeometry args={[0.024, 0.055, 0.84]} />
                <meshStandardMaterial
                  color={ledColor}
                  emissive={ledColor}
                  emissiveIntensity={ledIntensity}
                  toneMapped={false}
                />
              </mesh>
            ))}
            {/* Chamfered gunmetal faceplate */}
            <RoundedBox
              args={[1.62, 0.245, 0.07]}
              radius={0.02}
              smoothness={roundSmooth}
              position={[0, 0, 0.5]}
            >
              <meshStandardMaterial
                color={isActive ? '#484848' : '#383838'}
                metalness={0.85}
                roughness={0.28}
                roughnessMap={brushed.roughnessMap}
              />
            </RoundedBox>
            {/* Silkscreen front plate */}
            <mesh position={[0, 0, 0.537]}>
              <planeGeometry args={[1.54, 0.22]} />
              <meshStandardMaterial
                map={fp.map}
                bumpMap={fp.bumpMap}
                bumpScale={0.015}
                metalness={0.55}
                roughness={0.42}
              />
            </mesh>
            {/* Active status LED indicator */}
            <mesh position={[-0.66, 0.032, 0.542]}>
              <boxGeometry args={[0.05, 0.05, 0.016]} />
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

      {/* Deployable Ultra-HD 1536x960 Live Project Display Slab + Hydraulic Arms */}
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
        {/* Twin telescoping hydraulic arms with chrome inner pistons */}
        {[-0.82, 0.82].map((ax) => (
          <group key={`arm-${ax}`} position={[ax, 0, -0.45]} rotation={[0.16, 0, 0]}>
            <mesh position={[0, 0, -0.15]}>
              <boxGeometry args={[0.11, 0.11, 0.55]} />
              <meshStandardMaterial color="#484848" metalness={0.88} roughness={0.26} />
            </mesh>
            <mesh position={[0, 0, 0.22]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.036, 0.036, 0.42, 16]} />
              <meshStandardMaterial color="#c4c4c4" metalness={0.96} roughness={0.14} />
            </mesh>
          </group>
        ))}

        {/* Chamfered gunmetal aluminum bezel */}
        <RoundedBox
          args={[3.06, 1.98, 0.1]}
          radius={0.04}
          smoothness={roundSmooth}
          position={[0, 0, -0.055]}
        >
          <meshStandardMaterial
            color="#464646"
            metalness={0.86}
            roughness={0.26}
            roughnessMap={brushed.roughnessMap}
          />
        </RoundedBox>

        {/* Deep ruby corner clamp accents */}
        {[
          [-1.51, 0.92],
          [1.51, 0.92],
          [-1.51, -0.92],
          [1.51, -0.92],
        ].map(([cx, cy], idx) => (
          <mesh key={`corner-${idx}`} position={[cx, cy, 0.0]}>
            <boxGeometry args={[0.055, 0.18, 0.05]} />
            <meshStandardMaterial
              color="#b91c1c"
              emissive="#dc2626"
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </mesh>
        ))}

        {/* Ultra-HD 1536x960 live project canvas screen */}
        <mesh position={[0, 0, 0.002]}>
          <planeGeometry args={[2.86, 1.79]} />
          <meshStandardMaterial
            map={displayTexture}
            emissive="#ffffff"
            emissiveMap={displayTexture}
            emissiveIntensity={0.62}
            roughness={0.26}
            metalness={0.08}
          />
        </mesh>

        {/* Subtle anti-reflective sapphire glass cover */}
        <mesh position={[0, 0, 0.012]}>
          <planeGeometry args={[2.86, 1.79]} />
          <meshPhysicalMaterial
            color="#ffffff"
            roughness={0.05}
            metalness={0.1}
            clearcoat={1}
            clearcoatRoughness={0.06}
            transparent
            opacity={0.07}
          />
        </mesh>
      </group>

      {/* Top 6-Petal Iris Aperture Collar */}
      <group position={[0, 1.78, 0]}>
        <mesh>
          <cylinderGeometry args={[0.56, 0.64, 0.09, 36]} />
          <meshStandardMaterial
            color="#585858"
            metalness={0.88}
            roughness={0.26}
            roughnessMap={brushed.roughnessMap}
          />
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
                <RoundedBox
                  args={[0.34, 0.055, 0.36]}
                  radius={0.012}
                  smoothness={2}
                  position={[0, 0, -0.14]}
                >
                  <meshStandardMaterial color="#3c3c3c" metalness={0.86} roughness={0.28} />
                </RoundedBox>
                <mesh position={[0, 0.032, -0.28]}>
                  <boxGeometry args={[0.24, 0.018, 0.036]} />
                  <meshStandardMaterial
                    color="#b91c1c"
                    emissive="#dc2626"
                    emissiveIntensity={1.45}
                    toneMapped={false}
                  />
                </mesh>
              </group>
            </group>
          );
        })}
      </group>

      {/* Precision Optical Lens Turret (Contact mode — replaces old pink sphere) */}
      <group ref={turretGroupRef} position={[0, 1.72, 0]} scale={0.01} visible={false}>
        {/* Stepped machined gunmetal collimator barrel */}
        <mesh position={[0, 0, 0]}>
          <cylinderGeometry args={[0.36, 0.42, 0.22, 36]} />
          <meshStandardMaterial
            color="#585858"
            metalness={0.9}
            roughness={0.24}
            roughnessMap={brushed.roughnessMap}
          />
        </mesh>
        <mesh position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.3, 0.34, 0.09, 36]} />
          <meshStandardMaterial color="#3a3a3a" metalness={0.88} roughness={0.26} />
        </mesh>

        {/* Dark sapphire optical convex lens */}
        <mesh position={[0, 0.18, 0]} scale={[1, 0.45, 1]}>
          <sphereGeometry args={[0.25, 32, 24]} />
          <meshPhysicalMaterial
            color="#1c0507"
            roughness={0.05}
            metalness={0.12}
            clearcoat={1}
            clearcoatRoughness={0.04}
            reflectivity={1}
          />
        </mesh>

        {/* Deep ruby-crimson internal emitter ring + spinning reticle */}
        <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.22, 0.018, 12, 40]} />
          <meshStandardMaterial
            color="#b91c1c"
            emissive="#dc2626"
            emissiveIntensity={1.85}
            toneMapped={false}
          />
        </mesh>
        <mesh ref={reticleRef} position={[0, 0.27, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.11, 0.01, 10, 6]} />
          <meshStandardMaterial
            color="#dc2626"
            emissive="#dc2626"
            emissiveIntensity={1.9}
            toneMapped={false}
          />
        </mesh>
      </group>

      {/* Concentric Expanding Deep Ruby Signal Rings (Contact mode) */}
      {[0, 1, 2].map((idx) => (
        <mesh
          key={`wave-${idx}`}
          ref={(el) => {
            waveRingRefs.current[idx] = el;
          }}
          position={[0, 2.18, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          visible={false}
        >
          <torusGeometry args={[0.4, 0.011, 10, 56]} />
          <meshBasicMaterial color="#dc2626" transparent opacity={0} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}
