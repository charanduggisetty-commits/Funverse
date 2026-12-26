"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float, Sparkles } from "@react-three/drei";
import * as THREE from "three";

export type FoxyAction = "idle" | "dance" | "spin" | "roll" | "jump" | "sing" | "sleep" | "wake";

interface FoxySceneProps {
  isSpeaking: boolean;
  isListening: boolean;
  mouthPulse: number;
  foxAction?: FoxyAction;
  onFoxTap?: () => void;
}

class CanvasErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#A7E5FF] via-[#DDF4CF] to-[#87C97A] p-6 text-center">
          <div className="text-7xl animate-bounce">🦊</div>
          <p className="mt-3 text-lg font-extrabold text-[#365432]">
            Hi! I&apos;m Foxy in your sunlit forest!
          </p>
          <p className="mt-1 text-xs font-semibold text-[#4B6B46]">
            Your device paused 3D graphics, so Foxy is waving right here in 2D mode!
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

function ParallaxCamera() {
  useFrame((state) => {
    const targetX = state.pointer.x * 0.65;
    const targetY = 1.65 + state.pointer.y * 0.28;
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetX, 0.045);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, 0.045);
    state.camera.lookAt(0, 1.05, 0);
  });
  return null;
}

function StylizedTree({
  position,
  scale = 1,
  color = "#6FB878",
}: {
  position: [number, number, number];
  scale?: number;
  color?: string;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.14, 0.22, 1.3, 8]} />
        <meshStandardMaterial color="#8F6342" roughness={0.9} />
      </mesh>
      <mesh position={[0, 1.65, 0]} castShadow>
        <coneGeometry args={[0.92, 1.6, 9]} />
        <meshStandardMaterial color={color} roughness={0.78} />
      </mesh>
      <mesh position={[0, 2.38, 0]} castShadow>
        <coneGeometry args={[0.68, 1.3, 9]} />
        <meshStandardMaterial color="#8AD68A" roughness={0.75} />
      </mesh>
    </group>
  );
}

function PastelMushroom({
  position,
  capColor = "#F48A8A",
  scale = 1,
}: {
  position: [number, number, number];
  capColor?: string;
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.14, 0]}>
        <cylinderGeometry args={[0.08, 0.11, 0.28, 10]} />
        <meshStandardMaterial color="#FFF6E5" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <sphereGeometry args={[0.24, 14, 10, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={capColor} roughness={0.5} />
      </mesh>
    </group>
  );
}

function FloatingFireflies() {
  const refs = useRef<Array<THREE.Mesh | null>>([]);
  const seeds = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        angle: (i / 18) * Math.PI * 2,
        radius: 2.0 + (i % 4) * 0.85,
        height: 0.9 + (i % 5) * 0.45,
        speed: 0.35 + (i % 3) * 0.18,
        phase: i * 1.17,
      })),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    seeds.forEach((s, i) => {
      const m = refs.current[i];
      if (!m) return;
      m.position.x = Math.cos(t * s.speed * 0.4 + s.angle) * s.radius;
      m.position.z = Math.sin(t * s.speed * 0.4 + s.angle) * (s.radius * 0.65) - 0.5;
      m.position.y = s.height + Math.sin(t * s.speed * 1.8 + s.phase) * 0.25;
      const pulse = 0.7 + Math.sin(t * 3.5 + s.phase) * 0.35;
      m.scale.setScalar(pulse);
    });
  });

  return (
    <group>
      {seeds.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.045, 8, 8]} />
          <meshStandardMaterial
            color="#FFF39E"
            emissive="#FFE169"
            emissiveIntensity={2.1}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

function FloatingStars() {
  const starPositions: Array<{ pos: [number, number, number]; color: string; s: number }> = [
    { pos: [-2.1, 2.35, -0.4], color: "#FFE066", s: 0.16 },
    { pos: [2.15, 2.45, -0.2], color: "#FFD166", s: 0.19 },
    { pos: [-1.45, 3.05, -0.8], color: "#FFF2A6", s: 0.13 },
    { pos: [1.55, 2.95, -0.9], color: "#FFB5E8", s: 0.14 },
  ];

  return (
    <>
      {starPositions.map((st, idx) => (
        <Float
          key={idx}
          speed={1.8 + idx * 0.3}
          rotationIntensity={1.2}
          floatIntensity={0.8}
        >
          <mesh position={st.pos}>
            <octahedronGeometry args={[st.s, 0]} />
            <meshStandardMaterial
              color={st.color}
              emissive={st.color}
              emissiveIntensity={0.95}
              roughness={0.2}
            />
          </mesh>
        </Float>
      ))}
    </>
  );
}

function JungleBush({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.48, 12, 10]} />
        <meshStandardMaterial color="#3A7D44" roughness={0.85} />
      </mesh>
      <mesh position={[-0.36, 0.22, 0.14]} castShadow>
        <sphereGeometry args={[0.34, 12, 10]} />
        <meshStandardMaterial color="#52A35C" roughness={0.82} />
      </mesh>
      <mesh position={[0.36, 0.22, 0.1]} castShadow>
        <sphereGeometry args={[0.36, 12, 10]} />
        <meshStandardMaterial color="#469250" roughness={0.82} />
      </mesh>
      <mesh position={[-0.18, 0.42, 0.34]}>
        <sphereGeometry args={[0.06, 8, 8]} />
        <meshStandardMaterial color="#FF9EBB" emissive="#FF7597" emissiveIntensity={0.4} />
      </mesh>
      <mesh position={[0.2, 0.36, 0.36]}>
        <sphereGeometry args={[0.055, 8, 8]} />
        <meshStandardMaterial color="#FFE066" emissive="#FFD166" emissiveIntensity={0.4} />
      </mesh>
    </group>
  );
}

function JungleBunny({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ref.current) {
      ref.current.position.y = Math.abs(Math.sin(t * 2.8)) * 0.18;
      ref.current.rotation.y = Math.sin(t * 0.9) * 0.25 + 0.4;
    }
  });
  return (
    <group position={position}>
      <group ref={ref}>
        <mesh position={[0, 0.24, 0]} castShadow>
          <sphereGeometry args={[0.24, 14, 14]} />
          <meshStandardMaterial color="#FFF9F0" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.5, 0.08]} castShadow>
          <sphereGeometry args={[0.19, 14, 14]} />
          <meshStandardMaterial color="#FFF9F0" roughness={0.75} />
        </mesh>
        <mesh position={[-0.08, 0.78, 0.05]} rotation={[0, 0, 0.15]}>
          <capsuleGeometry args={[0.05, 0.28, 6, 8]} />
          <meshStandardMaterial color="#FFF9F0" roughness={0.75} />
        </mesh>
        <mesh position={[0.08, 0.78, 0.05]} rotation={[0, 0, -0.15]}>
          <capsuleGeometry args={[0.05, 0.28, 6, 8]} />
          <meshStandardMaterial color="#FFF9F0" roughness={0.75} />
        </mesh>
        <mesh position={[0, 0.16, -0.22]}>
          <sphereGeometry args={[0.09, 10, 10]} />
          <meshStandardMaterial color="#FFFFFF" roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
}

function JungleButterfly() {
  const ref = useRef<THREE.Group>(null);
  const leftW = useRef<THREE.Mesh>(null);
  const rightW = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ref.current) {
      ref.current.position.x = Math.sin(t * 0.75) * 1.9;
      ref.current.position.y = 2.0 + Math.cos(t * 1.4) * 0.35;
      ref.current.position.z = Math.cos(t * 0.65) * 1.1;
      ref.current.rotation.y = t * 0.75 + Math.PI / 2;
    }
    const flap = Math.sin(t * 14) * 0.65;
    if (leftW.current) leftW.current.rotation.z = flap;
    if (rightW.current) rightW.current.rotation.z = -flap;
  });
  return (
    <group ref={ref}>
      <mesh ref={leftW} position={[-0.1, 0, 0]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshStandardMaterial color="#FFAEF2" emissive="#FF75D8" emissiveIntensity={0.7} />
      </mesh>
      <mesh ref={rightW} position={[0.1, 0, 0]}>
        <sphereGeometry args={[0.1, 8, 8]} />
        <meshStandardMaterial color="#FFE066" emissive="#FFC933" emissiveIntensity={0.7} />
      </mesh>
    </group>
  );
}

function JungleTurtle({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = -0.5 + Math.sin(clock.getElapsedTime() * 0.5) * 0.14;
    }
  });
  return (
    <group ref={ref} position={position}>
      <mesh position={[0, 0.18, 0]} scale={[1.1, 0.75, 1.3]} castShadow>
        <sphereGeometry args={[0.26, 14, 12]} />
        <meshStandardMaterial color="#386641" roughness={0.65} />
      </mesh>
      <mesh position={[0, 0.14, 0.34]} castShadow>
        <sphereGeometry args={[0.11, 10, 10]} />
        <meshStandardMaterial color="#7CB518" roughness={0.7} />
      </mesh>
    </group>
  );
}

function FoxyCharacter({
  isSpeaking,
  isListening,
  mouthPulse,
  foxAction = "idle",
  onFoxTap,
}: FoxySceneProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftEarRef = useRef<THREE.Group>(null);
  const rightEarRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Group>(null);
  const jawRef = useRef<THREE.Group>(null);
  const leftEyeGroupRef = useRef<THREE.Group>(null);
  const rightEyeGroupRef = useRef<THREE.Group>(null);
  const leftPupilRef = useRef<THREE.Group>(null);
  const rightPupilRef = useRef<THREE.Group>(null);

  const [hopBoost, setHopBoost] = useState(0);
  const blinkTimerRef = useRef(2.8);
  const blinkProgressRef = useRef(0);

  useEffect(() => {
    if (hopBoost <= 0) return;
    const t = setTimeout(() => setHopBoost(0), 500);
    return () => clearTimeout(t);
  }, [hopBoost]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    // 1. Breathing + joyful talking/dancing/singing/rolling/waking bounce
    if (bodyRef.current) {
      const breath = Math.sin(t * (foxAction === "sleep" ? 1.1 : 2.2)) * 0.028;
      const isDancing = foxAction === "dance" || foxAction === "wake";
      const isSinging = foxAction === "sing";
      const isRolling = foxAction === "roll";
      const isJumping = foxAction === "jump";
      const talkBounce = isSpeaking
        ? Math.abs(Math.sin(t * 8.5)) * 0.09
        : isDancing
          ? Math.abs(Math.sin(t * 10.5)) * 0.2
          : isSinging
            ? Math.abs(Math.sin(t * 5.2)) * 0.14
            : isJumping
              ? Math.abs(Math.sin(t * 7.4)) * 0.92
              : 0;
      const hop = hopBoost > 0 ? Math.sin(t * 14) * 0.16 : 0;
      bodyRef.current.position.y = Math.max(0, talkBounce + hop + (isRolling ? 0.52 : 0));
      bodyRef.current.scale.set(1 - breath * 0.4, 1 + breath, 1 - breath * 0.4);
      if (isRolling) {
        bodyRef.current.rotation.z += dt * 7.2;
      } else {
        bodyRef.current.rotation.z = THREE.MathUtils.lerp(bodyRef.current.rotation.z, 0, 0.16);
      }
    }

    // 2. Joyful head tilt + subtle mouse tracking
    if (headRef.current) {
      const targetYaw = THREE.MathUtils.clamp(state.pointer.x * 0.32, -0.35, 0.35);
      const targetPitch =
        foxAction === "sleep"
          ? 0.26
          : THREE.MathUtils.clamp(-state.pointer.y * 0.18, -0.22, 0.22);
      const talkTilt =
        isSpeaking || foxAction === "dance" || foxAction === "wake"
          ? Math.sin(t * 5.2) * 0.15
          : Math.sin(t * 1.1) * 0.03;
      const listenTilt = isListening ? 0.16 : 0;
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, targetYaw, 0.08);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, targetPitch, 0.08);
      headRef.current.rotation.z = THREE.MathUtils.lerp(
        headRef.current.rotation.z,
        talkTilt + listenTilt,
        0.09
      );
    }

    // 3. Expressive eye tracking & periodic blinking
    const px = THREE.MathUtils.clamp(state.pointer.x * 0.048, -0.045, 0.045);
    const py = THREE.MathUtils.clamp(state.pointer.y * 0.036, -0.035, 0.035);
    if (leftPupilRef.current && rightPupilRef.current) {
      leftPupilRef.current.position.x = THREE.MathUtils.lerp(leftPupilRef.current.position.x, px, 0.15);
      leftPupilRef.current.position.y = THREE.MathUtils.lerp(leftPupilRef.current.position.y, py, 0.15);
      rightPupilRef.current.position.x = THREE.MathUtils.lerp(rightPupilRef.current.position.x, px, 0.15);
      rightPupilRef.current.position.y = THREE.MathUtils.lerp(rightPupilRef.current.position.y, py, 0.15);
    }

    blinkTimerRef.current -= dt;
    if (blinkTimerRef.current <= 0) {
      blinkProgressRef.current += dt * 7.5;
      const closed = Math.sin(Math.min(Math.PI, blinkProgressRef.current));
      const scaleY = Math.max(0.08, 1 - closed * 0.94);
      if (leftEyeGroupRef.current) leftEyeGroupRef.current.scale.y = scaleY;
      if (rightEyeGroupRef.current) rightEyeGroupRef.current.scale.y = scaleY;
      if (blinkProgressRef.current >= Math.PI) {
        blinkProgressRef.current = 0;
        blinkTimerRef.current = 2.6 + Math.random() * 2.2;
        if (leftEyeGroupRef.current) leftEyeGroupRef.current.scale.y = 1;
        if (rightEyeGroupRef.current) rightEyeGroupRef.current.scale.y = 1;
      }
    }

    // 4. Twitching ears
    if (leftEarRef.current && rightEarRef.current) {
      const twitchCycle = Math.sin(t * 1.9);
      const earTwitch = twitchCycle > 0.94 ? Math.sin(t * 28) * 0.14 : 0;
      const excited = isListening || isSpeaking ? Math.sin(t * 7.5) * 0.06 : 0;
      leftEarRef.current.rotation.z = 0.28 + earTwitch + excited;
      rightEarRef.current.rotation.z = -0.28 - earTwitch - excited;
    }

    // 5. Gently swaying fluffy tail
    if (tailRef.current) {
      const wagSpeed = isSpeaking ? 6.5 : isListening ? 4.2 : 2.1;
      const wagAmp = isSpeaking ? 0.34 : 0.19;
      tailRef.current.rotation.y = Math.sin(t * wagSpeed) * wagAmp;
      tailRef.current.rotation.z = Math.cos(t * wagSpeed * 0.5) * 0.08;
    }

    // 6. Lip-sync / talking jaw animation
    if (jawRef.current) {
      const targetOpen = isSpeaking
        ? Math.max(0.14, Math.abs(Math.sin(t * 13.5)) * 0.34 + mouthPulse * 0.18)
        : 0.02;
      jawRef.current.rotation.x = THREE.MathUtils.lerp(jawRef.current.rotation.x, targetOpen, 0.28);
    }

    if (rootRef.current) {
      if (foxAction === "spin") {
        rootRef.current.rotation.y += dt * 5.2;
      } else if (foxAction === "dance") {
        rootRef.current.rotation.y = Math.sin(t * 6.5) * 0.35;
      } else {
        rootRef.current.rotation.y = THREE.MathUtils.lerp(
          rootRef.current.rotation.y,
          Math.sin(t * 0.65) * 0.05,
          0.08
        );
      }
    }
  });

  const handleClick = () => {
    setHopBoost(1);
    onFoxTap?.();
  };

  return (
    <group
      ref={rootRef}
      position={[0, 0, 0]}
      onClick={handleClick}
      onPointerOver={() => {
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "default";
      }}
    >
      <group ref={bodyRef}>
        {/* Cute Tail (behind torso) */}
        <group ref={tailRef} position={[0, 0.42, -0.45]}>
          <mesh position={[0, 0.28, -0.35]} rotation={[0.72, 0, 0]} castShadow>
            <capsuleGeometry args={[0.24, 0.58, 12, 16]} />
            <meshStandardMaterial color="#F27234" roughness={0.62} />
          </mesh>
          <mesh position={[0, 0.58, -0.68]} rotation={[0.6, 0, 0]} castShadow>
            <sphereGeometry args={[0.25, 16, 16]} />
            <meshStandardMaterial color="#FFF5E4" roughness={0.65} />
          </mesh>
        </group>

        {/* Torso */}
        <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.42, 0.45, 14, 20]} />
          <meshStandardMaterial color="#F47A38" roughness={0.58} />
        </mesh>

        {/* Soft Cream Chest Tuft */}
        <mesh position={[0, 0.58, 0.34]} scale={[0.92, 1.08, 0.55]}>
          <sphereGeometry args={[0.31, 16, 16]} />
          <meshStandardMaterial color="#FFF5E4" roughness={0.68} />
        </mesh>

        {/* Leaf-Green Collar / Scarf with Golden Star Charm */}
        <mesh position={[0, 0.9, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <torusGeometry args={[0.34, 0.08, 12, 24]} />
          <meshStandardMaterial color="#58A86E" roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.78, 0.42]}>
          <octahedronGeometry args={[0.09, 0]} />
          <meshStandardMaterial
            color="#FFD166"
            emissive="#FFB703"
            emissiveIntensity={0.75}
            roughness={0.2}
          />
        </mesh>

        {/* Front Paws */}
        <mesh position={[-0.22, 0.14, 0.28]} castShadow>
          <capsuleGeometry args={[0.11, 0.16, 8, 12]} />
          <meshStandardMaterial color="#4A342C" roughness={0.7} />
        </mesh>
        <mesh position={[0.22, 0.14, 0.28]} castShadow>
          <capsuleGeometry args={[0.11, 0.16, 8, 12]} />
          <meshStandardMaterial color="#4A342C" roughness={0.7} />
        </mesh>

        {/* Back Sitting Paws */}
        <mesh position={[-0.32, 0.12, -0.05]} rotation={[0.4, -0.25, 0]} castShadow>
          <sphereGeometry args={[0.16, 12, 12]} />
          <meshStandardMaterial color="#4A342C" roughness={0.7} />
        </mesh>
        <mesh position={[0.32, 0.12, -0.05]} rotation={[0.4, 0.25, 0]} castShadow>
          <sphereGeometry args={[0.16, 12, 12]} />
          <meshStandardMaterial color="#4A342C" roughness={0.7} />
        </mesh>

        {/* Articulated Head */}
        <group ref={headRef} position={[0, 1.32, 0.05]}>
          {/* Cranium */}
          <mesh scale={[1.15, 0.96, 1.0]} castShadow>
            <sphereGeometry args={[0.56, 24, 24]} />
            <meshStandardMaterial color="#F47A38" roughness={0.55} />
          </mesh>

          {/* Fluffy Cream Cheeks */}
          <mesh position={[-0.4, -0.14, 0.18]} scale={[1.05, 0.72, 0.75]}>
            <sphereGeometry args={[0.28, 16, 16]} />
            <meshStandardMaterial color="#FFF5E4" roughness={0.65} />
          </mesh>
          <mesh position={[0.4, -0.14, 0.18]} scale={[1.05, 0.72, 0.75]}>
            <sphereGeometry args={[0.28, 16, 16]} />
            <meshStandardMaterial color="#FFF5E4" roughness={0.65} />
          </mesh>

          {/* Soft Blush Spots */}
          <mesh position={[-0.38, -0.06, 0.41]} scale={[1, 0.65, 0.3]}>
            <sphereGeometry args={[0.1, 10, 10]} />
            <meshStandardMaterial color="#FFA4A4" roughness={0.8} transparent opacity={0.65} />
          </mesh>
          <mesh position={[0.38, -0.06, 0.41]} scale={[1, 0.65, 0.3]}>
            <sphereGeometry args={[0.1, 10, 10]} />
            <meshStandardMaterial color="#FFA4A4" roughness={0.8} transparent opacity={0.65} />
          </mesh>

          {/* Upper Snout + Shiny Velvety Nose */}
          <mesh position={[0, -0.1, 0.5]} scale={[1.1, 0.72, 1.25]} castShadow>
            <sphereGeometry args={[0.2, 16, 16]} />
            <meshStandardMaterial color="#FFF5E4" roughness={0.6} />
          </mesh>
          <mesh position={[0, -0.02, 0.74]}>
            <sphereGeometry args={[0.085, 14, 14]} />
            <meshStandardMaterial color="#352523" roughness={0.22} />
          </mesh>

          {/* Articulated Lower Jaw / Lip-Sync Mouth */}
          <group ref={jawRef} position={[0, -0.2, 0.42]}>
            {/* Dark warm inner mouth */}
            <mesh position={[0, 0.01, 0.1]} scale={[1, 0.65, 0.8]}>
              <sphereGeometry args={[0.11, 12, 12]} />
              <meshStandardMaterial color="#591D26" roughness={0.85} />
            </mesh>
            {/* Cute pink tongue */}
            <mesh position={[0, -0.02, 0.15]} scale={[0.85, 0.32, 0.8]}>
              <sphereGeometry args={[0.08, 10, 10]} />
              <meshStandardMaterial color="#FF8DA1" roughness={0.5} />
            </mesh>
            {/* Soft chin */}
            <mesh position={[0, -0.08, 0.08]} scale={[1.05, 0.58, 1.05]}>
              <sphereGeometry args={[0.14, 12, 12]} />
              <meshStandardMaterial color="#FFF5E4" roughness={0.65} />
            </mesh>
          </group>

          {/* Expressive Left Eye */}
          <group ref={leftEyeGroupRef} position={[-0.22, 0.11, 0.46]}>
            <mesh>
              <sphereGeometry args={[0.155, 18, 18]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.18} />
            </mesh>
            <group ref={leftPupilRef} position={[0, 0, 0.125]}>
              <mesh>
                <sphereGeometry args={[0.095, 14, 14]} />
                <meshStandardMaterial color="#3D2618" roughness={0.12} />
              </mesh>
              <mesh position={[0.032, 0.035, 0.068]}>
                <sphereGeometry args={[0.032, 8, 8]} />
                <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={1} />
              </mesh>
              <mesh position={[-0.028, -0.022, 0.065]}>
                <sphereGeometry args={[0.015, 6, 6]} />
                <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={1} />
              </mesh>
            </group>
          </group>

          {/* Expressive Right Eye */}
          <group ref={rightEyeGroupRef} position={[0.22, 0.11, 0.46]}>
            <mesh>
              <sphereGeometry args={[0.155, 18, 18]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.18} />
            </mesh>
            <group ref={rightPupilRef} position={[0, 0, 0.125]}>
              <mesh>
                <sphereGeometry args={[0.095, 14, 14]} />
                <meshStandardMaterial color="#3D2618" roughness={0.12} />
              </mesh>
              <mesh position={[0.032, 0.035, 0.068]}>
                <sphereGeometry args={[0.032, 8, 8]} />
                <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={1} />
              </mesh>
              <mesh position={[-0.028, -0.022, 0.065]}>
                <sphereGeometry args={[0.015, 6, 6]} />
                <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={1} />
              </mesh>
            </group>
          </group>

          {/* Left Ear */}
          <group ref={leftEarRef} position={[-0.36, 0.46, -0.04]} rotation={[0, 0, 0.28]}>
            <mesh position={[0, 0.24, 0]} castShadow>
              <coneGeometry args={[0.22, 0.56, 12]} />
              <meshStandardMaterial color="#F47A38" roughness={0.58} />
            </mesh>
            <mesh position={[0, 0.2, 0.09]}>
              <coneGeometry args={[0.12, 0.36, 10]} />
              <meshStandardMaterial color="#FFF5E4" roughness={0.68} />
            </mesh>
            <mesh position={[0, 0.46, 0]}>
              <coneGeometry args={[0.08, 0.18, 10]} />
              <meshStandardMaterial color="#4A342C" roughness={0.75} />
            </mesh>
          </group>

          {/* Right Ear */}
          <group ref={rightEarRef} position={[0.36, 0.46, -0.04]} rotation={[0, 0, -0.28]}>
            <mesh position={[0, 0.24, 0]} castShadow>
              <coneGeometry args={[0.22, 0.56, 12]} />
              <meshStandardMaterial color="#F47A38" roughness={0.58} />
            </mesh>
            <mesh position={[0, 0.2, 0.09]}>
              <coneGeometry args={[0.12, 0.36, 10]} />
              <meshStandardMaterial color="#FFF5E4" roughness={0.68} />
            </mesh>
            <mesh position={[0, 0.46, 0]}>
              <coneGeometry args={[0.08, 0.18, 10]} />
              <meshStandardMaterial color="#4A342C" roughness={0.75} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

export default function FoxyScene(props: FoxySceneProps) {
  return (
    <CanvasErrorBoundary>
      <div className="h-full w-full">
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 1.75, 4.35], fov: 44 }}
          gl={{ antialias: true, alpha: false }}
        >
          {/* Pastel sunlit sky & warm enchanted fog */}
          <color attach="background" args={["#B7E8FF"]} />
          <fog attach="fog" args={["#DFF4DA", 6.5, 19]} />

          {/* Sunlit Forest Lighting */}
          <hemisphereLight args={["#DDF5FF", "#8BC367", 1.15]} />
          <directionalLight
            position={[4.5, 7.5, 5]}
            intensity={1.75}
            color="#FFF4D2"
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
          />
          <pointLight position={[-3, 3.2, -1.5]} intensity={1.1} color="#FFE484" />
          <pointLight position={[2.8, 1.8, 2.2]} intensity={0.65} color="#FFD6E8" />

          {/* Gentle Parallax Camera */}
          <ParallaxCamera />

          {/* Sunlit Grass Clearing Mound */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
            <circleGeometry args={[18, 48]} />
            <meshStandardMaterial color="#87C97A" roughness={0.92} />
          </mesh>
          <mesh position={[0, -0.05, 0]} receiveShadow>
            <cylinderGeometry args={[2.1, 2.6, 0.14, 36]} />
            <meshStandardMaterial color="#9BE08A" roughness={0.9} />
          </mesh>

          {/* Soft Golden Sun Glow Orb in Background */}
          <mesh position={[3.8, 5.2, -11]}>
            <sphereGeometry args={[1.65, 24, 24]} />
            <meshStandardMaterial
              color="#FFF6BA"
              emissive="#FFE169"
              emissiveIntensity={1.6}
              toneMapped={false}
            />
          </mesh>

          {/* Smooth Forest Stepping Stones & Soft Golden Sunbeams */}
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-0.95, 0.015, 1.35]} receiveShadow>
            <circleGeometry args={[0.36, 18]} />
            <meshStandardMaterial color="#D9D2C5" roughness={0.85} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0.85, 0.015, 1.55]} receiveShadow>
            <circleGeometry args={[0.28, 18]} />
            <meshStandardMaterial color="#CFC6B8" roughness={0.85} />
          </mesh>
          <mesh position={[2.2, 2.8, -3.5]} rotation={[0, 0, 0.35]}>
            <cylinderGeometry args={[0.45, 1.5, 7.2, 16, 1, true]} />
            <meshBasicMaterial color="#FFF3B0" transparent opacity={0.075} depthWrite={false} side={THREE.DoubleSide} />
          </mesh>

          {/* Enchanted Pastel Trees framing the clearing */}
          <StylizedTree position={[-4.2, 0, -4.6]} scale={1.2} color="#6FB878" />
          <StylizedTree position={[-2.6, 0, -5.8]} scale={0.95} color="#7ECA8C" />
          <StylizedTree position={[2.9, 0, -5.5]} scale={1.1} color="#6AB57A" />
          <StylizedTree position={[4.5, 0, -4.1]} scale={1.25} color="#7FD18E" />
          <StylizedTree position={[-5.4, 0, -1.8]} scale={1.0} color="#8BD494" />
          <StylizedTree position={[5.2, 0, -1.6]} scale={0.95} color="#6FB878" />

          {/* Cute Pastel Mushrooms, Lush Jungle Bushes & Friendly Animals */}
          <JungleBush position={[-2.9, 0, -2.0]} scale={1.25} />
          <JungleBush position={[3.0, 0, -2.1]} scale={1.2} />
          <JungleBush position={[-2.3, 0, 0.85]} scale={0.85} />
          <JungleBush position={[2.4, 0, 0.75]} scale={0.9} />
          <PastelMushroom position={[-1.75, 0, 0.5]} capColor="#F48A8A" scale={1.1} />
          <PastelMushroom position={[-2.1, 0, 0.1]} capColor="#FFB87A" scale={0.75} />
          <PastelMushroom position={[1.85, 0, 0.35]} capColor="#C69AFF" scale={1.0} />
          <PastelMushroom position={[2.15, 0, -0.15]} capColor="#FF9EC7" scale={0.72} />
          <JungleBunny position={[-1.55, 0, -0.65]} />
          <JungleTurtle position={[1.65, 0, -0.75]} />
          <JungleButterfly />
          {props.foxAction === "sing" && (
            <group>
              <Float speed={3.2} floatIntensity={1.2}>
                <mesh position={[-1.15, 2.35, 0.4]}>
                  <dodecahedronGeometry args={[0.14, 0]} />
                  <meshStandardMaterial color="#FF6EC7" emissive="#FF6EC7" emissiveIntensity={1.4} />
                </mesh>
              </Float>
              <Float speed={3.8} floatIntensity={1.3}>
                <mesh position={[1.2, 2.45, 0.35]}>
                  <dodecahedronGeometry args={[0.14, 0]} />
                  <meshStandardMaterial color="#4CC9F0" emissive="#4CC9F0" emissiveIntensity={1.4} />
                </mesh>
              </Float>
            </group>
          )}

          {/* Magic Sparkles, Stars & Glowing Fireflies */}
          <Sparkles
            count={46}
            scale={[7.5, 3.8, 5.5]}
            position={[0, 1.8, -0.5]}
            size={3.4}
            speed={0.35}
            color="#FFF4A3"
          />
          <FloatingFireflies />
          <FloatingStars />

          {/* The Star: Stylized 3D Talking Fox */}
          <FoxyCharacter {...props} />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
