"use client";

import { useRef, useMemo, useCallback } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Float, MeshTransmissionMaterial } from "@react-three/drei";
import * as THREE from "three";

/* ─── MOUSE STATE ─── */
const mouse = { x: 0, y: 0 };
if (typeof window !== "undefined") {
  window.addEventListener("mousemove", (e) => {
    mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
    mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
  });
}

/* ─── PARTICLE FIELD ─── */
function ParticleField() {
  const points = useRef<THREE.Points>(null!);
  const COUNT = 900;

  const { positions, sizes } = useMemo(() => {
    const pos = new Float32Array(COUNT * 3);
    const sz = new Float32Array(COUNT);
    for (let i = 0; i < COUNT; i++) {
      pos[i * 3 + 0] = (Math.random() - 0.5) * 28;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 18;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 16;
      sz[i] = Math.random() * 2.5 + 0.5;
    }
    return { positions: pos, sizes: sz };
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    // Slow drift
    points.current.rotation.y = t * 0.012;
    points.current.rotation.x = t * 0.006;
    // Mouse parallax
    points.current.rotation.y += mouse.x * 0.04;
    points.current.rotation.x += mouse.y * 0.04;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
        <bufferAttribute
          attach="attributes-size"
          args={[sizes, 1]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#9db4d4"
        size={0.045}
        sizeAttenuation
        transparent
        opacity={0.55}
        depthWrite={false}
      />
    </points>
  );
}

/* ─── CONSTELLATION LINES ─── */
function ConstellationLines() {
  const lineRef = useRef<THREE.LineSegments>(null!);

  const { positions, nodePositions } = useMemo(() => {
    const nodes: [number, number, number][] = [];
    const NODE_COUNT = 22;
    for (let i = 0; i < NODE_COUNT; i++) {
      nodes.push([
        (Math.random() - 0.5) * 16,
        (Math.random() - 0.5) * 10,
        (Math.random() - 0.5) * 8,
      ]);
    }
    // Connect nearby nodes
    const lineVerts: number[] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i][0] - nodes[j][0];
        const dy = nodes[i][1] - nodes[j][1];
        const dz = nodes[i][2] - nodes[j][2];
        const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
        if (dist < 5.5) {
          lineVerts.push(...nodes[i], ...nodes[j]);
        }
      }
    }
    return {
      positions: new Float32Array(lineVerts),
      nodePositions: nodes,
    };
  }, []);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    lineRef.current.rotation.y = t * 0.01 + mouse.x * 0.06;
    lineRef.current.rotation.x = t * 0.005 + mouse.y * 0.04;
  });

  return (
    <group ref={lineRef}>
      {/* Lines */}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
        </bufferGeometry>
        <lineBasicMaterial
          color="#f26722"
          transparent
          opacity={0.12}
          depthWrite={false}
        />
      </lineSegments>

      {/* Glass nodes at intersections */}
      {nodePositions.map((pos, i) => (
        <GlassNode key={i} position={pos} index={i} />
      ))}
    </group>
  );
}

/* ─── GLASS NODE ─── */
function GlassNode({
  position,
  index,
}: {
  position: [number, number, number];
  index: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null!);
  const isOrange = index % 4 === 0;
  const isCyan = index % 4 === 2;
  const scale = 0.05 + (index % 5) * 0.016;

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    // gentle bob
    meshRef.current.position.y =
      position[1] + Math.sin(t * 0.6 + index * 0.8) * 0.12;
    meshRef.current.position.x =
      position[0] + Math.cos(t * 0.4 + index * 0.5) * 0.08;
    meshRef.current.rotation.y = t * 0.3 + index;
    meshRef.current.rotation.z = t * 0.2;
  });

  const emissiveColor = isOrange ? "#f26722" : isCyan ? "#22d3ee" : "#c0d0e8";
  const emissiveIntensity = isOrange ? 1.2 : isCyan ? 0.9 : 0.4;

  return (
    <Float speed={1.2} rotationIntensity={0.3} floatIntensity={0.2}>
      <mesh ref={meshRef} position={position} scale={scale}>
        <icosahedronGeometry args={[1, 1]} />
        <meshStandardMaterial
          color={emissiveColor}
          emissive={emissiveColor}
          emissiveIntensity={emissiveIntensity}
          roughness={0.1}
          metalness={0.2}
          transparent
          opacity={0.85}
        />
      </mesh>
    </Float>
  );
}

/* ─── LARGE BACKGROUND ORBS ─── */
function BackgroundOrbs() {
  const group = useRef<THREE.Group>(null!);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    group.current.rotation.y = t * 0.008 + mouse.x * 0.03;
    group.current.rotation.x = mouse.y * 0.03;
  });

  const orbs: { pos: [number, number, number]; color: string; size: number }[] = [
    { pos: [-5, 2, -8], color: "#f26722", size: 1.4 },
    { pos: [6, -2, -10], color: "#0e7490", size: 1.8 },
    { pos: [0, -4, -12], color: "#f26722", size: 2.2 },
    { pos: [-7, -1, -6], color: "#164e63", size: 1.0 },
  ];

  return (
    <group ref={group}>
      {orbs.map((orb, i) => (
        <mesh key={i} position={orb.pos}>
          <sphereGeometry args={[orb.size, 32, 32]} />
          <meshStandardMaterial
            color={orb.color}
            emissive={orb.color}
            emissiveIntensity={0.3}
            roughness={0.6}
            metalness={0.1}
            transparent
            opacity={0.07}
          />
        </mesh>
      ))}
    </group>
  );
}

/* ─── CAMERA RIG (mouse follow) ─── */
function CameraRig() {
  const { camera } = useThree();
  useFrame(() => {
    camera.position.x += (mouse.x * 0.8 - camera.position.x) * 0.03;
    camera.position.y += (mouse.y * 0.5 - camera.position.y) * 0.03;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

/* ─── SCENE ─── */
function Scene() {
  return (
    <>
      {/* Lighting */}
      <ambientLight intensity={0.15} />
      <pointLight position={[-8, 6, 4]} color="#f26722" intensity={4} distance={22} />
      <pointLight position={[8, -4, 2]} color="#22d3ee" intensity={3} distance={20} />
      <pointLight position={[0, 8, -4]} color="#ffffff" intensity={1.2} distance={18} />
      <spotLight
        position={[0, 12, 0]}
        color="#f26722"
        intensity={6}
        angle={0.4}
        penumbra={1}
        distance={30}
      />

      <CameraRig />
      <BackgroundOrbs />
      <ConstellationLines />
      <ParticleField />
    </>
  );
}

/* ─── EXPORTED CANVAS ─── */
export default function EcosystemCanvas() {
  return (
    <Canvas
      camera={{ position: [0, 0, 10], fov: 60, near: 0.1, far: 100 }}
      gl={{
        antialias: true,
        alpha: true,
        powerPreference: "high-performance",
      }}
      style={{ background: "transparent" }}
      dpr={[1, 1.5]}
    >
      <Scene />
    </Canvas>
  );
}
