import { useEffect, useMemo, useRef, useState, type MutableRefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import type { ArchitectureLayerId } from '../../types/portfolio';

interface SystemCoreSceneProps {
  activeLayer: ArchitectureLayerId;
  onSelectLayer: (layer: ArchitectureLayerId) => void;
  scrollProgressRef: MutableRefObject<number>;
  isMobile: boolean;
}

interface NodeConfig {
  id: ArchitectureLayerId;
  position: [number, number, number];
}

const NODE_CONFIGS: NodeConfig[] = [
  { id: 'frontend', position: [-2.45, 1.35, 0.35] },
  { id: 'backend', position: [2.45, 1.15, -0.15] },
  { id: 'database', position: [2.25, -1.35, 0.45] },
  { id: 'devops', position: [-2.3, -1.25, -0.3] },
];

const CURVE_LINKS: [THREE.Vector3, THREE.Vector3][] = [
  [new THREE.Vector3(0, 0, 0), new THREE.Vector3(...NODE_CONFIGS[0].position)],
  [new THREE.Vector3(0, 0, 0), new THREE.Vector3(...NODE_CONFIGS[1].position)],
  [new THREE.Vector3(0, 0, 0), new THREE.Vector3(...NODE_CONFIGS[2].position)],
  [new THREE.Vector3(0, 0, 0), new THREE.Vector3(...NODE_CONFIGS[3].position)],
  [new THREE.Vector3(...NODE_CONFIGS[0].position), new THREE.Vector3(...NODE_CONFIGS[1].position)],
  [new THREE.Vector3(...NODE_CONFIGS[1].position), new THREE.Vector3(...NODE_CONFIGS[2].position)],
  [new THREE.Vector3(...NODE_CONFIGS[2].position), new THREE.Vector3(...NODE_CONFIGS[3].position)],
  [new THREE.Vector3(...NODE_CONFIGS[3].position), new THREE.Vector3(...NODE_CONFIGS[0].position)],
];

function createConduitCurve(start: THREE.Vector3, end: THREE.Vector3, idx: number): THREE.CatmullRomCurve3 {
  const mid = start.clone().add(end).multiplyScalar(0.5);
  const archOffset = idx % 2 === 0 ? 0.55 : -0.55;
  mid.z += archOffset;
  mid.y += idx < 4 ? 0.28 : 0.12;
  return new THREE.CatmullRomCurve3([start.clone(), mid, end.clone()]);
}

interface LayerNodeProps {
  id: ArchitectureLayerId;
  position: [number, number, number];
  isActive: boolean;
  onSelect: (id: ArchitectureLayerId) => void;
  phase: number;
  isMobile: boolean;
}

function LayerNode({ id, position, isActive, onSelect, phase, isMobile }: LayerNodeProps) {
  const groupRef = useRef<THREE.Group>(null);
  const [hovered, setHovered] = useState(false);

  useEffect(() => {
    if (!hovered) return;
    const prev = document.body.style.cursor;
    document.body.style.cursor = 'pointer';
    return () => {
      document.body.style.cursor = prev;
    };
  }, [hovered]);

  const highlighted = isActive || hovered;
  const targetScale = hovered ? 1.2 : isActive ? 1.13 : 0.96;
  const emissiveHex = isActive ? '#dc2626' : hovered ? '#b91c1c' : '#450a0a';
  const emissiveIntensity = isActive ? 1.4 : hovered ? 1.0 : 0.35;
  const shellColor = isActive ? '#323232' : '#242424';
  const accentColor = highlighted ? '#ef4444' : '#b91c1c';
  const seg = isMobile ? 16 : 28;

  useFrame((state, delta) => {
    const g = groupRef.current;
    if (!g) return;
    const t = state.clock.elapsedTime + phase;
    g.position.y = position[1] + Math.sin(t * 0.95) * 0.14;
    g.rotation.y += delta * (highlighted ? 0.6 : 0.25);
    g.rotation.x = Math.sin(t * 0.45) * 0.12;

    const current = g.scale.x;
    const next = THREE.MathUtils.damp(current, targetScale, 6, delta);
    g.scale.setScalar(next);
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(id);
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
      }}
    >
      {/* Invisible generous hit target so clicking 3D nodes feels effortless */}
      <mesh>
        <sphereGeometry args={[0.92, 12, 12]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>

      {id === 'frontend' && (
        <group>
          <mesh position={[-0.08, 0.06, -0.22]} rotation={[0.1, -0.18, 0]}>
            <boxGeometry args={[0.96, 0.62, 0.08]} />
            <meshStandardMaterial color={shellColor} metalness={0.7} roughness={0.3} />
          </mesh>
          <mesh position={[0.06, -0.02, 0.0]} rotation={[0.1, -0.18, 0]}>
            <boxGeometry args={[0.92, 0.58, 0.08]} />
            <meshStandardMaterial
              color="#1f1f1f"
              metalness={0.75}
              roughness={0.25}
              emissive={emissiveHex}
              emissiveIntensity={emissiveIntensity * 0.45}
            />
          </mesh>
          <mesh position={[0.14, 0.08, 0.22]} rotation={[0.1, -0.18, 0]}>
            <boxGeometry args={[0.56, 0.24, 0.06]} />
            <meshStandardMaterial
              color={accentColor}
              emissive={emissiveHex}
              emissiveIntensity={emissiveIntensity}
              metalness={0.5}
              roughness={0.25}
            />
          </mesh>
        </group>
      )}

      {id === 'backend' && (
        <group>
          {[-0.28, 0, 0.28].map((yOffset, i) => (
            <group key={yOffset} position={[0, yOffset, 0]}>
              <mesh>
                <boxGeometry args={[0.88, 0.17, 0.72]} />
                <meshStandardMaterial color={i === 1 ? '#2e2e2e' : shellColor} metalness={0.8} roughness={0.26} />
              </mesh>
              <mesh position={[0, 0, 0.37]}>
                <boxGeometry args={[0.58, 0.04, 0.03]} />
                <meshStandardMaterial
                  color={accentColor}
                  emissive={emissiveHex}
                  emissiveIntensity={emissiveIntensity}
                />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {id === 'database' && (
        <group>
          {[-0.3, 0, 0.3].map((yOffset) => (
            <group key={yOffset} position={[0, yOffset, 0]}>
              <mesh>
                <cylinderGeometry args={[0.52, 0.52, 0.16, seg]} />
                <meshStandardMaterial color={shellColor} metalness={0.78} roughness={0.28} />
              </mesh>
              <mesh rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[0.53, 0.025, 10, seg]} />
                <meshStandardMaterial
                  color={accentColor}
                  emissive={emissiveHex}
                  emissiveIntensity={emissiveIntensity}
                />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {id === 'devops' && (
        <group>
          <mesh>
            <torusKnotGeometry args={[0.38, 0.1, isMobile ? 48 : 80, isMobile ? 10 : 14, 2, 3]} />
            <meshStandardMaterial
              color={shellColor}
              metalness={0.82}
              roughness={0.24}
              emissive={emissiveHex}
              emissiveIntensity={emissiveIntensity * 0.55}
            />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.66, 0.024, 10, seg]} />
            <meshStandardMaterial
              color={accentColor}
              emissive={emissiveHex}
              emissiveIntensity={emissiveIntensity}
            />
          </mesh>
        </group>
      )}

      {/* Active orbital halo ring */}
      {isActive && (
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.88, 0.018, 8, seg + 8]} />
          <meshBasicMaterial color="#ef4444" transparent opacity={0.85} />
        </mesh>
      )}
    </group>
  );
}

export default function SystemCoreScene({
  activeLayer,
  onSelectLayer,
  scrollProgressRef,
  isMobile,
}: SystemCoreSceneProps) {
  const { camera, pointer } = useThree();
  const rootGroupRef = useRef<THREE.Group>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);
  const outerRingARef = useRef<THREE.Mesh>(null);
  const outerRingBRef = useRef<THREE.Mesh>(null);
  const pulseMeshRefs = useRef<(THREE.Mesh | null)[]>([]);

  const curves = useMemo(
    () => CURVE_LINKS.map(([start, end], idx) => createConduitCurve(start, end, idx)),
    [],
  );

  const tubeGeometries = useMemo(
    () => curves.map((curve) => new THREE.TubeGeometry(curve, isMobile ? 20 : 32, 0.016, 6, false)),
    [curves, isMobile],
  );

  useEffect(() => {
    return () => {
      tubeGeometries.forEach((geo) => geo.dispose());
    };
  }, [tubeGeometries]);

  const particlesGeometry = useMemo(() => {
    const count = isMobile ? 120 : 280;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const seed = (i + 1) * 1.6180339;
      const radius = 3.8 + (Math.sin(seed * 12.9898) * 0.5 + 0.5) * 6.5;
      const theta = ((seed * 43.13) % 1) * Math.PI * 2;
      const phi = Math.acos(2 * (((seed * 17.71) % 1) * 0.96 + 0.02) - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.cos(phi) * 0.72;
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta) - 1.2;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [isMobile]);

  useEffect(() => {
    return () => {
      particlesGeometry.dispose();
    };
  }, [particlesGeometry]);

  const targetVec = useMemo(() => new THREE.Vector3(), []);
  const lookAtVec = useMemo(() => new THREE.Vector3(), []);
  const pulsePos = useMemo(() => new THREE.Vector3(), []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const p = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);

    // Gentle core breathing & counter-rotating precision rings
    if (innerCoreRef.current) {
      innerCoreRef.current.rotation.y += delta * 0.38;
      innerCoreRef.current.rotation.x += delta * 0.2;
      const pulse = 1 + Math.sin(t * 2.1) * 0.045;
      innerCoreRef.current.scale.setScalar(pulse);
    }
    if (outerRingARef.current) {
      outerRingARef.current.rotation.z += delta * 0.2;
      outerRingARef.current.rotation.x = 1.15 + Math.sin(t * 0.35) * 0.08;
    }
    if (outerRingBRef.current) {
      outerRingBRef.current.rotation.z -= delta * 0.16;
      outerRingBRef.current.rotation.y = 0.65 + Math.cos(t * 0.3) * 0.1;
    }

    // Shift entire system horizontally on desktop hero so it frames the right viewport
    if (rootGroupRef.current) {
      const heroOffsetX = isMobile ? 0 : THREE.MathUtils.lerp(2.05, 0.0, Math.min(p / 0.26, 1));
      const heroOffsetY = isMobile ? 0.3 : THREE.MathUtils.lerp(0.15, -0.1, Math.min(p / 0.26, 1));
      rootGroupRef.current.position.x = THREE.MathUtils.damp(
        rootGroupRef.current.position.x,
        heroOffsetX,
        3.6,
        delta,
      );
      rootGroupRef.current.position.y = THREE.MathUtils.damp(
        rootGroupRef.current.position.y,
        heroOffsetY,
        3.6,
        delta,
      );
      rootGroupRef.current.rotation.y = THREE.MathUtils.damp(
        rootGroupRef.current.rotation.y,
        p * Math.PI * 0.45 + (isMobile ? 0 : pointer.x * 0.14),
        2.8,
        delta,
      );
      rootGroupRef.current.rotation.x = THREE.MathUtils.damp(
        rootGroupRef.current.rotation.x,
        (isMobile ? 0 : -pointer.y * 0.08) + Math.sin(p * Math.PI) * 0.12,
        2.8,
        delta,
      );
    }

    // Scroll-driven camera rig across sections
    let camX = 0;
    let camY = 0.5;
    let camZ = isMobile ? 9.6 : 7.8;

    if (p < 0.25) {
      const k = p / 0.25;
      camX = THREE.MathUtils.lerp(0.2, -0.4, k);
      camY = THREE.MathUtils.lerp(0.45, 0.9, k);
      camZ = THREE.MathUtils.lerp(isMobile ? 9.6 : 7.8, isMobile ? 8.8 : 6.9, k);
    } else if (p < 0.55) {
      const k = (p - 0.25) / 0.3;
      camX = THREE.MathUtils.lerp(-0.4, 0.95, k);
      camY = THREE.MathUtils.lerp(0.9, 1.85, k);
      camZ = THREE.MathUtils.lerp(isMobile ? 8.8 : 6.9, isMobile ? 9.8 : 8.4, k);
    } else if (p < 0.85) {
      const k = (p - 0.55) / 0.3;
      camX = THREE.MathUtils.lerp(0.95, -0.8, k);
      camY = THREE.MathUtils.lerp(1.85, 0.2, k);
      camZ = THREE.MathUtils.lerp(isMobile ? 9.8 : 8.4, isMobile ? 10.6 : 9.4, k);
    } else {
      const k = (p - 0.85) / 0.15;
      camX = THREE.MathUtils.lerp(-0.8, 0, k);
      camY = THREE.MathUtils.lerp(0.2, 0.55, k);
      camZ = THREE.MathUtils.lerp(isMobile ? 10.6 : 9.4, isMobile ? 9.6 : 8.0, k);
    }

    targetVec.set(camX + (isMobile ? 0 : pointer.x * 0.28), camY + (isMobile ? 0 : pointer.y * 0.2), camZ);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, targetVec.x, 3.2, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, targetVec.y, 3.2, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, targetVec.z, 3.2, delta);

    const lookX = isMobile ? 0 : THREE.MathUtils.lerp(0.4, 0, Math.min(p / 0.3, 1));
    lookAtVec.set(lookX, 0, 0);
    camera.lookAt(lookAtVec);

    // Move crimson data pulses along each spline curve
    for (let i = 0; i < curves.length; i += 1) {
      const mesh = pulseMeshRefs.current[i];
      if (!mesh) continue;
      const speed = i < 4 ? 0.34 : 0.21;
      const u = (t * speed + i * 0.19) % 1;
      curves[i].getPointAt(u, pulsePos);
      mesh.position.copy(pulsePos);
    }
  });

  const activeNodeIndex = NODE_CONFIGS.findIndex((n) => n.id === activeLayer);

  return (
    <>
      <color attach="background" args={['#171717']} />
      <fog attach="fog" args={['#171717', 7.5, 19]} />

      <ambientLight intensity={0.45} />
      <hemisphereLight args={['#f5f5f5', '#262626', 0.65]} />
      <directionalLight position={[6, 7, 5]} intensity={1.35} color="#f5f5f5" />
      <directionalLight position={[-6, -3, -4]} intensity={0.65} color="#dc2626" />
      <pointLight position={[0, 0, 1.5]} intensity={3.2} distance={9} color="#ef4444" decay={2} />

      <points geometry={particlesGeometry}>
        <pointsMaterial
          color="#a3a3a3"
          size={isMobile ? 0.045 : 0.036}
          sizeAttenuation
          transparent
          opacity={0.42}
        />
      </points>

      <group ref={rootGroupRef}>
        {/* Central Fullstack Core */}
        <group>
          <mesh ref={innerCoreRef}>
            <icosahedronGeometry args={[0.78, 1]} />
            <meshStandardMaterial
              color="#222222"
              metalness={0.85}
              roughness={0.22}
              emissive="#b91c1c"
              emissiveIntensity={0.75}
            />
          </mesh>
          <mesh scale={0.94}>
            <icosahedronGeometry args={[0.92, 0]} />
            <meshBasicMaterial color="#ef4444" wireframe transparent opacity={0.34} />
          </mesh>
          <mesh ref={outerRingARef}>
            <torusGeometry args={[1.32, 0.025, 12, isMobile ? 48 : 80]} />
            <meshStandardMaterial color="#b91c1c" metalness={0.75} roughness={0.25} emissive="#991b1b" emissiveIntensity={0.65} />
          </mesh>
          <mesh ref={outerRingBRef}>
            <torusGeometry args={[1.64, 0.015, 10, isMobile ? 48 : 80]} />
            <meshStandardMaterial color="#737373" metalness={0.85} roughness={0.3} />
          </mesh>
        </group>

        {/* Conduits connecting nodes & core */}
        {tubeGeometries.map((geometry, idx) => {
          const isLinkedToActive = idx === activeNodeIndex || idx >= 4;
          return (
            <mesh key={idx} geometry={geometry}>
              <meshBasicMaterial
                color={idx === activeNodeIndex ? '#ef4444' : isLinkedToActive ? '#7f1d1d' : '#404040'}
                transparent
                opacity={idx === activeNodeIndex ? 0.85 : 0.42}
              />
            </mesh>
          );
        })}

        {/* Moving crimson data packets */}
        {curves.map((_, idx) => (
          <mesh
            key={`pulse-${idx}`}
            ref={(el) => {
              pulseMeshRefs.current[idx] = el;
            }}
          >
            <sphereGeometry args={[idx === activeNodeIndex ? 0.068 : 0.048, 8, 8]} />
            <meshBasicMaterial color={idx === activeNodeIndex ? '#ffffff' : '#ef4444'} />
          </mesh>
        ))}

        {/* 4 Interactive Architecture Layer Nodes */}
        {NODE_CONFIGS.map((node, idx) => (
          <LayerNode
            key={node.id}
            id={node.id}
            position={node.position}
            isActive={activeLayer === node.id}
            onSelect={onSelectLayer}
            phase={idx * 1.4}
            isMobile={isMobile}
          />
        ))}
      </group>
    </>
  );
}
