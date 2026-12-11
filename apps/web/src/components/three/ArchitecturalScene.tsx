
"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, OrbitControls } from "@react-three/drei";
import { useRef } from "react";
import type { Group } from "three";

function Building({ animated }: { animated: boolean }) {
  const building = useRef<Group>(null);

  useFrame((_, delta) => {
    if (building.current && animated) {
      building.current.rotation.y += delta * 0.12;
    }
  });

  return (
    <group ref={building} rotation={[0, 0.4, 0]}>
      <mesh position={[0, -1.5, 0]} receiveShadow>
        <boxGeometry args={[4.2, 0.25, 3.6]} />
        <meshStandardMaterial color="#82927a" />
      </mesh>

      {Array.from({ length: 5 }, (_, floor) => (
        <group key={floor} position={[0, floor * 0.72 - 1, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.9, 0.58, 2.1]} />
            <meshStandardMaterial
              color="#c1a78b"
              roughness={0.8}
            />
          </mesh>

          <mesh position={[0, -0.34, 0]} castShadow>
            <boxGeometry args={[3.35, 0.13, 2.55]} />
            <meshStandardMaterial color="#f5f3ec" />
          </mesh>

          {[-0.95, 0, 0.95].map((x) => (
            <mesh key={x} position={[x, 0.02, 1.061]}>
              <boxGeometry args={[0.72, 0.43, 0.025]} />
              <meshStandardMaterial
                color="#203d34"
                metalness={0.45}
                roughness={0.22}
                emissive="#9bba87"
                emissiveIntensity={0.12}
              />
            </mesh>
          ))}

          <mesh position={[1.461, 0, 0]}>
            <boxGeometry args={[0.025, 0.43, 1.65]} />
            <meshStandardMaterial
              color="#355849"
              metalness={0.4}
              roughness={0.2}
            />
          </mesh>
        </group>
      ))}

      <mesh position={[0, 2.27, 0]} castShadow>
        <boxGeometry args={[3.35, 0.18, 2.55]} />
        <meshStandardMaterial color="#f5f3ec" />
      </mesh>

      <mesh position={[-0.65, 2.43, 0]}>
        <boxGeometry args={[1.1, 0.15, 1.3]} />
        <meshStandardMaterial color="#637c57" />
      </mesh>
    </group>
  );
}

export default function ArchitecturalScene({
  animated = true,
}: {
  animated?: boolean;
}) {
  return (
    <div className="h-full w-full">
      <Canvas
        shadows
        dpr={[1, 1.5]}
        frameloop={animated ? "always" : "demand"}
        camera={{ position: [7, 5, 8], fov: 35 }}
      >
        <ambientLight intensity={1.5} />

        <directionalLight
          position={[5, 8, 5]}
          intensity={3}
          castShadow
        />

        <directionalLight
          position={[-5, 2, -3]}
          intensity={1}
          color="#c9edb4"
        />

        <Building animated={animated} />

        <ContactShadows
          position={[0, -1.65, 0]}
          opacity={0.5}
          scale={10}
          blur={2.5}
          far={4}
          frames={1}
        />

        <OrbitControls
          enableZoom={false}
          enablePan={false}
          enableRotate={animated}
          maxPolarAngle={Math.PI / 2.1}
          minPolarAngle={Math.PI / 5}
        />
      </Canvas>
    </div>
  );
}
