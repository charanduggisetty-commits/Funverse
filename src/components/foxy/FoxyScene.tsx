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
        <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-b from-[#FAF6EE] via-[#E8F0EB] to-[#2D5A4C] p-6 text-center">
          <div className="text-7xl animate-chinnu-float">🦊</div>
          <p className="font-storybook mt-3 text-xl font-bold text-[#FAF6EE]">
            3D Foxy — Ammulu
          </p>
          <p className="mt-1 text-xs font-semibold text-[#F8E299]">
            3D graphics paused on this device — ask your question below in 2D mode.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

/** Generate directional brushed-fur CanvasTextures in memory (zero extra files). */
function createFurMaterialTextures(
  baseHex: string,
  strands: string[],
  roughnessBump = true
): { map: THREE.CanvasTexture; bumpMap?: THREE.CanvasTexture } {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 2400; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const len = 10 + Math.random() * 20;
      const drift = (Math.random() - 0.5) * 6;
      ctx.strokeStyle = strands[i % strands.length];
      ctx.lineWidth = 0.8 + Math.random() * 1.4;
      ctx.globalAlpha = 0.28 + Math.random() * 0.42;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + drift, y + len);
      ctx.stroke();
    }
  }
  const map = new THREE.CanvasTexture(c);
  map.wrapS = THREE.RepeatWrapping;
  map.wrapT = THREE.RepeatWrapping;
  map.colorSpace = THREE.SRGBColorSpace;

  if (!roughnessBump) return { map };

  const bc = document.createElement("canvas");
  bc.width = size;
  bc.height = size;
  const bctx = bc.getContext("2d");
  if (bctx) {
    bctx.fillStyle = "#808080";
    bctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 2200; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      const lum = Math.floor(60 + Math.random() * 150);
      bctx.strokeStyle = `rgb(${lum},${lum},${lum})`;
      bctx.lineWidth = 1.2;
      bctx.globalAlpha = 0.55;
      bctx.beginPath();
      bctx.moveTo(x, y);
      bctx.lineTo(x + (Math.random() - 0.5) * 4, y + 14 + Math.random() * 14);
      bctx.stroke();
    }
  }
  const bumpMap = new THREE.CanvasTexture(bc);
  bumpMap.wrapS = THREE.RepeatWrapping;
  bumpMap.wrapT = THREE.RepeatWrapping;
  return { map, bumpMap };
}

function createTailTexture(): THREE.CanvasTexture {
  const w = 128;
  const h = 256;
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d");
  if (ctx) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, "#C65A1A");
    g.addColorStop(0.55, "#B34B16");
    g.addColorStop(0.76, "#4A2A17");
    g.addColorStop(0.84, "#EDE6DC");
    g.addColorStop(1, "#F7F3ED");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    for (let i = 0; i < 1600; i++) {
      const x = Math.random() * w;
      const y = Math.random() * h;
      const col =
        y > h * 0.8
          ? "#FFFFFF"
          : y > h * 0.68
            ? "#2E1A10"
            : i % 2 === 0
              ? "#E07D32"
              : "#8F3810";
      ctx.strokeStyle = col;
      ctx.lineWidth = 1.2;
      ctx.globalAlpha = 0.4;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(x + (Math.random() - 0.5) * 5, y + 12 + Math.random() * 14);
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createGroundTexture(): THREE.CanvasTexture {
  const size = 256;
  const c = document.createElement("canvas");
  c.width = size;
  c.height = size;
  const ctx = c.getContext("2d");
  if (ctx) {
    ctx.fillStyle = "#5F8D4E";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 2400; i++) {
      const x = Math.random() * size;
      const y = Math.random() * size;
      ctx.fillStyle = i % 3 === 0 ? "#77A95B" : i % 3 === 1 ? "#4C783F" : "#96B966";
      ctx.globalAlpha = 0.35;
      ctx.fillRect(x, y, 2, 5 + Math.random() * 5);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(8, 8);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function ParallaxCamera() {
  useFrame((state) => {
    const targetX = state.pointer.x * 0.58;
    const targetY = 1.32 + state.pointer.y * 0.22;
    state.camera.position.x = THREE.MathUtils.lerp(state.camera.position.x, targetX, 0.042);
    state.camera.position.y = THREE.MathUtils.lerp(state.camera.position.y, targetY, 0.042);
    state.camera.lookAt(0, 0.94, 0);
  });
  return null;
}

/** Gently swaying layered forest pine tree */
function RealisticPine({
  position,
  scale = 1,
  tint = "#2D5A4C",
  phase = 0,
}: {
  position: [number, number, number];
  scale?: number;
  tint?: string;
  phase?: number;
}) {
  const crownRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (crownRef.current) {
      crownRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 0.75 + phase) * 0.022;
    }
  });
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.75, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.12, 0.2, 1.5, 10]} />
        <meshStandardMaterial color="#5A3D28" roughness={0.95} />
      </mesh>
      <group ref={crownRef}>
        <mesh position={[0, 1.55, 0]} castShadow>
          <coneGeometry args={[1.05, 1.55, 12]} />
          <meshStandardMaterial color={tint} roughness={0.85} />
        </mesh>
        <mesh position={[0, 2.35, 0]} castShadow>
          <coneGeometry args={[0.82, 1.4, 12]} />
          <meshStandardMaterial color="#3E7559" roughness={0.82} />
        </mesh>
        <mesh position={[0, 3.05, 0]} castShadow>
          <coneGeometry args={[0.56, 1.15, 12]} />
          <meshStandardMaterial color="#528F6E" roughness={0.8} />
        </mesh>
      </group>
    </group>
  );
}

function ForestRock({
  position,
  scale = [0.4, 0.22, 0.35],
}: {
  position: [number, number, number];
  scale?: [number, number, number];
}) {
  return (
    <mesh position={position} scale={scale} castShadow receiveShadow>
      <dodecahedronGeometry args={[1, 1]} />
      <meshStandardMaterial color="#8A8276" roughness={0.92} />
    </mesh>
  );
}

function WildGrassTuft({ position }: { position: [number, number, number] }) {
  return (
    <group position={position}>
      {[-0.08, 0, 0.08].map((dx, i) => (
        <mesh key={i} position={[dx, 0.14, (i - 1) * 0.03]} rotation={[0.12 * (i - 1), i * 0.9, 0.2 * (i - 1)]}>
          <coneGeometry args={[0.035, 0.28 + (i % 2) * 0.08, 5]} />
          <meshStandardMaterial color={i === 1 ? "#679B4C" : "#437538"} roughness={0.88} />
        </mesh>
      ))}
    </group>
  );
}

function JungleBush({ position, scale = 1 }: { position: [number, number, number]; scale?: number }) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
        <sphereGeometry args={[0.48, 14, 12]} />
        <meshStandardMaterial color="#2D5A4C" roughness={0.9} />
      </mesh>
      <mesh position={[-0.36, 0.2, 0.14]} castShadow>
        <sphereGeometry args={[0.34, 14, 12]} />
        <meshStandardMaterial color="#3E7559" roughness={0.88} />
      </mesh>
      <mesh position={[0.34, 0.22, 0.1]} castShadow>
        <sphereGeometry args={[0.36, 14, 12]} />
        <meshStandardMaterial color="#35684E" roughness={0.88} />
      </mesh>
    </group>
  );
}

/** Volumetric golden-hour sunbeams filtering through canopy */
function VolumetricGodRays() {
  const rays: Array<{ pos: [number, number, number]; rot: number; w: number; op: number }> = [
    { pos: [1.8, 3.2, -3.2], rot: 0.34, w: 1.55, op: 0.068 },
    { pos: [-0.9, 3.4, -3.8], rot: 0.28, w: 1.35, op: 0.055 },
    { pos: [3.2, 3.0, -4.4], rot: 0.38, w: 1.8, op: 0.05 },
    { pos: [-2.6, 3.3, -4.2], rot: 0.24, w: 1.25, op: 0.045 },
  ];
  return (
    <group>
      {rays.map((r, i) => (
        <mesh key={i} position={r.pos} rotation={[0, 0, r.rot]}>
          <cylinderGeometry args={[r.w * 0.3, r.w, 8.2, 16, 1, true]} />
          <meshBasicMaterial
            color="#FFEAB0"
            transparent
            opacity={r.op}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Soft depth-of-field golden bokeh orbs drifting far behind Foxy */
function BackgroundBokeh() {
  const orbs: Array<{ pos: [number, number, number]; r: number; color: string }> = [
    { pos: [-3.4, 2.5, -6.2], r: 0.55, color: "#FFE9B0" },
    { pos: [3.6, 2.8, -6.8], r: 0.72, color: "#FFF2C8" },
    { pos: [0.6, 3.2, -7.2], r: 0.48, color: "#FFD99B" },
    { pos: [-1.8, 1.8, -6.6], r: 0.42, color: "#D6EFE1" },
  ];
  return (
    <group>
      {orbs.map((o, i) => (
        <mesh key={i} position={o.pos}>
          <circleGeometry args={[o.r, 24]} />
          <meshBasicMaterial
            color={o.color}
            transparent
            opacity={0.14}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Bioluminescent fireflies drifting gracefully along curved Cubic Bézier paths */
function CurvedBezierFireflies() {
  const refs = useRef<Array<THREE.Mesh | null>>([]);
  const paths = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => {
        const sign = i % 2 === 0 ? 1 : -1;
        const spread = 1.6 + (i % 4) * 0.65;
        const y0 = 0.75 + (i % 5) * 0.36;
        return {
          curve: new THREE.CubicBezierCurve3(
            new THREE.Vector3(-spread * sign, y0, -1.5 + (i % 3) * 0.8),
            new THREE.Vector3(-0.6 * sign, y0 + 0.95, 0.8),
            new THREE.Vector3(0.9 * sign, y0 - 0.35, -0.3),
            new THREE.Vector3(spread * sign, y0 + 0.65, -1.4)
          ),
          speed: 0.08 + (i % 4) * 0.025,
          offset: i * 0.19,
        };
      }),
    []
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    paths.forEach((p, i) => {
      const m = refs.current[i];
      if (!m) return;
      const u = (Math.sin(t * p.speed * Math.PI * 2 + p.offset) + 1) * 0.5;
      m.position.copy(p.curve.getPoint(u));
      m.scale.setScalar(0.65 + Math.sin(t * 3.4 + i) * 0.35);
    });
  });

  return (
    <group>
      {paths.map((_, i) => (
        <mesh
          key={i}
          ref={(el) => {
            refs.current[i] = el;
          }}
        >
          <sphereGeometry args={[0.032, 8, 8]} />
          <meshStandardMaterial
            color="#FFF4B2"
            emissive="#FFD86B"
            emissiveIntensity={2.1}
            toneMapped={false}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Concentric 3D golden soundwave ripples radiating when Foxy speaks or listens */
function GoldenSoundRipples({ active }: { active: boolean }) {
  const r1 = useRef<THREE.Mesh>(null);
  const r2 = useRef<THREE.Mesh>(null);

  useFrame(({ clock }) => {
    if (!active) return;
    const t = clock.getElapsedTime();
    [r1.current, r2.current].forEach((mesh, idx) => {
      if (!mesh) return;
      const p = (t * 0.85 + idx * 0.5) % 1;
      const s = 0.7 + p * 1.45;
      mesh.scale.set(s, s, 1);
      const mat = mesh.material as THREE.MeshBasicMaterial;
      mat.opacity = (1 - p) * 0.55;
    });
  });

  if (!active) return null;

  return (
    <group position={[0, 1.15, 0.35]}>
      <mesh ref={r1}>
        <ringGeometry args={[0.45, 0.49, 48]} />
        <meshBasicMaterial color="#F4CE6A" transparent opacity={0.4} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={r2}>
        <ringGeometry args={[0.45, 0.49, 48]} />
        <meshBasicMaterial color="#D4AF37" transparent opacity={0.4} depthWrite={false} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/**
 * Cinema-Grade Realistic 3D Red Fox ("Foxy — Ammulu"):
 * - PBR fur warmth with physical sheen simulating soft subsurface scattering
 * - Miniature Royal Plum Velvet Vest with brushed antique-gold trim, brass buttons & crest badge
 * - Disney's 12 Principles: anticipation, squash/stretch, overlapping tail/ear follow-through, async blinking
 * - Golden soundwave ripples while speaking/listening
 */
function RealisticRedFox({
  isSpeaking,
  isListening,
  mouthPulse,
  foxAction = "idle",
  onFoxTap,
}: FoxySceneProps) {
  const rootRef = useRef<THREE.Group>(null);
  const bodyRef = useRef<THREE.Group>(null);
  const neckRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const jawRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Group>(null);
  const leftEarRef = useRef<THREE.Group>(null);
  const rightEarRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Group>(null);
  const rightEyeRef = useRef<THREE.Group>(null);
  const leftIrisRef = useRef<THREE.Group>(null);
  const rightIrisRef = useRef<THREE.Group>(null);

  const [hopBoost, setHopBoost] = useState(0);
  const blinkTimerL = useRef(2.6);
  const blinkTimerR = useRef(2.74); // subtle async blink offset
  const blinkProgL = useRef(0);
  const blinkProgR = useRef(0);

  const textures = useMemo(() => {
    const ginger = createFurMaterialTextures("#C8611D", ["#DF7D30", "#A64413", "#E99548", "#8F3710"]);
    const cream = createFurMaterialTextures("#F3ECE2", ["#FFFFFF", "#E2D5C3", "#DCD0C0"]);
    const darkFur = createFurMaterialTextures("#1F1612", ["#32231B", "#120D0A", "#3D2B20"]);
    const tail = createTailTexture();
    return { ginger, cream, darkFur, tail };
  }, []);

  useEffect(() => {
    return () => {
      textures.ginger.map.dispose();
      textures.ginger.bumpMap?.dispose();
      textures.cream.map.dispose();
      textures.cream.bumpMap?.dispose();
      textures.darkFur.map.dispose();
      textures.darkFur.bumpMap?.dispose();
      textures.tail.dispose();
    };
  }, [textures]);

  useEffect(() => {
    if (hopBoost <= 0) return;
    const t = setTimeout(() => setHopBoost(0), 560);
    return () => clearTimeout(t);
  }, [hopBoost]);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    const dt = Math.min(delta, 0.05);

    // 1. Disney Squash-and-Stretch + Anticipation breathing & joyful actions
    if (bodyRef.current) {
      const breath = Math.sin(t * (foxAction === "sleep" ? 1.1 : 2.15)) * 0.02;
      const isDancing = foxAction === "dance" || foxAction === "wake";
      const isSinging = foxAction === "sing";
      const isRolling = foxAction === "roll";
      const isJumping = foxAction === "jump";

      // Anticipation crouch curve on jump
      const jumpWave = isJumping ? Math.sin(t * 6.8) : 0;
      const jumpHeight = isJumping ? Math.max(0, jumpWave * 0.82) : 0;
      const squashY = isJumping
        ? jumpWave > 0.15
          ? 1.07
          : 0.93
        : isSpeaking
          ? 1 + Math.abs(Math.sin(t * 6.8)) * 0.022
          : 1 + breath;
      const squashXZ = 1 / Math.sqrt(squashY);

      const motionY = isSpeaking
        ? Math.abs(Math.sin(t * 7.2)) * 0.036
        : isDancing
          ? Math.abs(Math.sin(t * 9.5)) * 0.15
          : isSinging
            ? Math.abs(Math.sin(t * 4.8)) * 0.09
            : jumpHeight;
      const sleepDrop = foxAction === "sleep" ? -0.32 : 0;
      const hop = hopBoost > 0 ? Math.sin(t * 14) * 0.14 : 0;

      bodyRef.current.position.y = Math.max(-0.34, motionY + hop + sleepDrop + (isRolling ? 0.55 : 0));
      bodyRef.current.scale.set(
        THREE.MathUtils.lerp(bodyRef.current.scale.x, squashXZ, 0.18),
        THREE.MathUtils.lerp(bodyRef.current.scale.y, squashY, 0.18),
        THREE.MathUtils.lerp(bodyRef.current.scale.z, squashXZ, 0.18)
      );

      if (isRolling) {
        bodyRef.current.rotation.z += dt * 7.0;
      } else {
        bodyRef.current.rotation.z = THREE.MathUtils.lerp(bodyRef.current.rotation.z, 0, 0.14);
      }
    }

    // 2. Smooth spring-damped head & neck tracking cursor/touch
    if (headRef.current && neckRef.current) {
      const targetYaw = 0.42 + THREE.MathUtils.clamp(state.pointer.x * 0.36, -0.38, 0.38);
      const targetPitch =
        foxAction === "sleep"
          ? 0.32
          : THREE.MathUtils.clamp(-state.pointer.y * 0.2, -0.22, 0.22);
      const talkNod = isSpeaking ? Math.sin(t * 5.8) * 0.075 : 0;
      const talkTilt =
        isSpeaking || foxAction === "dance" || foxAction === "wake"
          ? Math.sin(t * 4.4) * 0.095
          : Math.sin(t * 1.05) * 0.025;
      const listenTilt = isListening ? 0.15 : 0;

      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, targetYaw, 0.075);
      headRef.current.rotation.x = THREE.MathUtils.lerp(headRef.current.rotation.x, targetPitch + talkNod, 0.08);
      headRef.current.rotation.z = THREE.MathUtils.lerp(headRef.current.rotation.z, talkTilt + listenTilt, 0.085);
      neckRef.current.rotation.x = THREE.MathUtils.lerp(
        neckRef.current.rotation.x,
        foxAction === "sleep" ? 0.22 : isListening ? -0.07 : 0,
        0.055
      );
    }

    // 3. Cursor-tracking amber eyes + asynchronous natural blinking
    const ix = THREE.MathUtils.clamp(state.pointer.x * 0.017, -0.018, 0.018);
    const iy = THREE.MathUtils.clamp(state.pointer.y * 0.013, -0.014, 0.014);
    if (leftIrisRef.current && rightIrisRef.current) {
      leftIrisRef.current.position.x = THREE.MathUtils.lerp(leftIrisRef.current.position.x, ix, 0.18);
      leftIrisRef.current.position.y = THREE.MathUtils.lerp(leftIrisRef.current.position.y, iy, 0.18);
      rightIrisRef.current.position.x = THREE.MathUtils.lerp(rightIrisRef.current.position.x, ix, 0.18);
      rightIrisRef.current.position.y = THREE.MathUtils.lerp(rightIrisRef.current.position.y, iy, 0.18);
    }

    const updateBlink = (
      timerRef: React.MutableRefObject<number>,
      progRef: React.MutableRefObject<number>,
      eye: THREE.Group | null
    ) => {
      timerRef.current -= dt;
      if (timerRef.current <= 0) {
        progRef.current += dt * 8.2;
        const closed = Math.sin(Math.min(Math.PI, progRef.current));
        if (eye) eye.scale.y = Math.max(0.08, 1 - closed * 0.94);
        if (progRef.current >= Math.PI) {
          progRef.current = 0;
          timerRef.current = 2.6 + Math.random() * 2.8;
          if (eye) eye.scale.y = 1;
        }
      }
    };
    updateBlink(blinkTimerL, blinkProgL, leftEyeRef.current);
    updateBlink(blinkTimerR, blinkProgR, rightEyeRef.current);

    // 4. Independent overlapping ear twitches
    if (leftEarRef.current) {
      const twitchL = Math.sin(t * 1.9) > 0.93 ? Math.sin(t * 28) * 0.11 : 0;
      leftEarRef.current.rotation.z = 0.22 + twitchL + (isListening ? 0.08 : 0);
    }
    if (rightEarRef.current) {
      const twitchR = Math.sin(t * 2.3 + 1.4) > 0.94 ? Math.sin(t * 30) * 0.1 : 0;
      rightEarRef.current.rotation.z = -0.22 - twitchR - (isListening ? 0.08 : 0);
    }

    // 5. Overlapping follow-through tail sway (lags gently behind body motion!)
    if (tailRef.current) {
      const lagT = t - 0.35;
      const speed = isSpeaking ? 5.2 : isListening ? 3.5 : 1.75;
      const amp = isSpeaking ? 0.24 : 0.12;
      tailRef.current.rotation.y = Math.sin(lagT * speed) * amp;
      tailRef.current.rotation.z = Math.cos(lagT * speed * 0.5) * 0.07;
    }

    // 6. Articulated jaw lip-sync
    if (jawRef.current) {
      const open = isSpeaking
        ? Math.max(0.08, Math.abs(Math.sin(t * 13)) * 0.26 + mouthPulse * 0.14)
        : 0.015;
      jawRef.current.rotation.x = THREE.MathUtils.lerp(jawRef.current.rotation.x, open, 0.3);
    }

    // 7. Root 3/4 stance matching the reference Red Fox photo
    if (rootRef.current) {
      if (foxAction === "spin") {
        rootRef.current.rotation.y += dt * 4.8;
      } else if (foxAction === "dance") {
        rootRef.current.rotation.y = -0.46 + Math.sin(t * 6.0) * 0.24;
      } else {
        rootRef.current.rotation.y = THREE.MathUtils.lerp(
          rootRef.current.rotation.y,
          -0.46 + Math.sin(t * 0.55) * 0.04,
          0.06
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
      position={[0, 0, 0.15]}
      rotation={[0, -0.46, 0]}
      scale={1.07}
      onClick={handleClick}
      onPointerOver={() => {
        document.body.style.cursor = "pointer";
      }}
      onPointerOut={() => {
        document.body.style.cursor = "default";
      }}
    >
      <GoldenSoundRipples active={isSpeaking || isListening} />

      <group ref={bodyRef}>
        {/* ============== TORSO (PBR subsurface warmth fur!) ============== */}
        <mesh position={[0, 0.94, 0.02]} rotation={[Math.PI / 2 - 0.08, 0, 0]} castShadow receiveShadow>
          <capsuleGeometry args={[0.27, 0.72, 16, 24]} />
          <meshPhysicalMaterial
            map={textures.ginger.map}
            bumpMap={textures.ginger.bumpMap}
            bumpScale={0.026}
            roughness={0.84}
            sheen={0.78}
            sheenColor="#FFB873"
            sheenRoughness={0.62}
          />
        </mesh>

        {/* Muscular front shoulders */}
        <mesh position={[0, 0.98, 0.36]} scale={[0.98, 1.06, 0.92]} castShadow>
          <sphereGeometry args={[0.29, 18, 18]} />
          <meshPhysicalMaterial
            map={textures.ginger.map}
            bumpMap={textures.ginger.bumpMap}
            bumpScale={0.025}
            roughness={0.84}
            sheen={0.75}
            sheenColor="#FFB873"
            sheenRoughness={0.62}
          />
        </mesh>

        {/* Sculpted haunches / hips */}
        <mesh position={[0, 0.92, -0.36]} scale={[0.96, 1.02, 1.06]} castShadow>
          <sphereGeometry args={[0.27, 18, 18]} />
          <meshPhysicalMaterial
            map={textures.ginger.map}
            bumpMap={textures.ginger.bumpMap}
            bumpScale={0.025}
            roughness={0.84}
            sheen={0.75}
            sheenColor="#FFB873"
            sheenRoughness={0.62}
          />
        </mesh>

        {/* Tailored SAGE-GREEN VELVET ROYAL VEST with Champagne-Gold Leaf Trim! */}
        <group position={[0, 0.95, 0.14]} rotation={[Math.PI / 2 - 0.08, 0, 0]}>
          <mesh scale={[1.05, 1.0, 1.06]} castShadow>
            <cylinderGeometry args={[0.275, 0.285, 0.44, 24, 1, false]} />
            <meshPhysicalMaterial
              color="#7C9082"
              roughness={0.72}
              sheen={1.0}
              sheenColor="#C5D4C9"
              sheenRoughness={0.38}
            />
          </mesh>
          {/* Champagne-gold embroidered trim bands */}
          <mesh position={[0, 0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.282, 0.017, 10, 32]} />
            <meshStandardMaterial color="#C5A059" metalness={0.85} roughness={0.22} />
          </mesh>
          <mesh position={[0, -0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.292, 0.017, 10, 32]} />
            <meshStandardMaterial color="#C5A059" metalness={0.85} roughness={0.22} />
          </mesh>
          {/* Champagne-gold buttons */}
          <mesh position={[0, 0.08, 0.285]}>
            <sphereGeometry args={[0.025, 12, 12]} />
            <meshStandardMaterial color="#EBD8AE" metalness={0.9} roughness={0.18} />
          </mesh>
          <mesh position={[0, -0.05, 0.292]}>
            <sphereGeometry args={[0.025, 12, 12]} />
            <meshStandardMaterial color="#EBD8AE" metalness={0.9} roughness={0.18} />
          </mesh>
        </group>

        {/* Soft creamy-white underside belly */}
        <mesh position={[0, 0.76, 0.06]} scale={[0.78, 0.45, 1.48]}>
          <sphereGeometry args={[0.26, 16, 14]} />
          <meshPhysicalMaterial
            map={textures.cream.map}
            bumpMap={textures.cream.bumpMap}
            bumpScale={0.02}
            roughness={0.88}
            sheen={0.55}
            sheenColor="#FFF8EA"
          />
        </mesh>

        {/* Lush layered creamy-white CHEST RUFF / MANE */}
        <mesh position={[0, 0.9, 0.56]} scale={[0.95, 1.18, 0.62]} castShadow>
          <sphereGeometry args={[0.25, 18, 18]} />
          <meshPhysicalMaterial
            map={textures.cream.map}
            bumpMap={textures.cream.bumpMap}
            bumpScale={0.03}
            roughness={0.9}
            sheen={0.65}
            sheenColor="#FFFDF5"
          />
        </mesh>
        <mesh position={[0, 0.72, 0.53]} scale={[0.78, 0.76, 0.48]} rotation={[0.25, 0, 0]}>
          <coneGeometry args={[0.2, 0.42, 12]} />
          <meshPhysicalMaterial map={textures.cream.map} roughness={0.9} sheen={0.6} sheenColor="#FFFDF5" />
        </mesh>
        {/* Golden Royal Crest Medallion resting softly on the chest ruff */}
        <mesh position={[0, 0.86, 0.7]} rotation={[0.2, 0, 0]}>
          <octahedronGeometry args={[0.055, 0]} />
          <meshStandardMaterial
            color="#F4CE6A"
            emissive="#D4AF37"
            emissiveIntensity={0.55}
            metalness={0.88}
            roughness={0.2}
          />
        </mesh>

        {/* ============== FRONT LEGS (ginger upper -> sleek black stockings & paws) ============== */}
        {[-0.14, 0.14].map((x, idx) => (
          <group key={`fl-${idx}`} position={[x, 0, 0.41 + (idx === 0 ? 0.02 : -0.02)]}>
            <mesh position={[0, 0.64, 0.01]} rotation={[0.08, 0, 0]} castShadow>
              <capsuleGeometry args={[0.082, 0.26, 10, 14]} />
              <meshPhysicalMaterial map={textures.ginger.map} roughness={0.84} sheen={0.65} sheenColor="#FFB873" />
            </mesh>
            <mesh position={[0, 0.34, 0.01]} rotation={[-0.04, 0, 0]} castShadow>
              <capsuleGeometry args={[0.06, 0.34, 10, 14]} />
              <meshStandardMaterial
                map={textures.darkFur.map}
                bumpMap={textures.darkFur.bumpMap}
                bumpScale={0.015}
                roughness={0.8}
              />
            </mesh>
            <mesh position={[0, 0.06, 0.055]} scale={[0.92, 0.65, 1.38]} castShadow>
              <sphereGeometry args={[0.072, 12, 10]} />
              <meshStandardMaterial color="#1A130F" roughness={0.78} />
            </mesh>
          </group>
        ))}

        {/* ============== HIND LEGS (curved ginger thigh -> angled hock -> black shin) ============== */}
        {[-0.16, 0.16].map((x, idx) => (
          <group key={`hl-${idx}`} position={[x, 0, -0.34 + (idx === 0 ? 0.04 : -0.04)]}>
            <mesh position={[0, 0.72, -0.02]} rotation={[0.38, 0, 0]} castShadow>
              <capsuleGeometry args={[0.115, 0.28, 12, 16]} />
              <meshPhysicalMaterial map={textures.ginger.map} roughness={0.84} sheen={0.65} sheenColor="#FFB873" />
            </mesh>
            <mesh position={[0, 0.48, -0.14]} rotation={[-0.58, 0, 0]} castShadow>
              <capsuleGeometry args={[0.068, 0.24, 10, 14]} />
              <meshPhysicalMaterial map={textures.ginger.map} roughness={0.84} sheen={0.6} sheenColor="#FFB873" />
            </mesh>
            <mesh position={[0, 0.24, -0.18]} rotation={[0.18, 0, 0]} castShadow>
              <capsuleGeometry args={[0.052, 0.3, 10, 14]} />
              <meshStandardMaterial map={textures.darkFur.map} roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.055, -0.12]} scale={[0.88, 0.62, 1.35]} castShadow>
              <sphereGeometry args={[0.068, 12, 10]} />
              <meshStandardMaterial color="#1A130F" roughness={0.78} />
            </mesh>
          </group>
        ))}

        {/* ============== LONG BUSHY DROOPING TAIL WITH WHITE TIP ============== */}
        <group ref={tailRef} position={[0, 0.94, -0.52]}>
          <mesh position={[0, -0.18, -0.22]} rotation={[-0.78, 0, 0]} castShadow>
            <capsuleGeometry args={[0.13, 0.34, 12, 18]} />
            <meshPhysicalMaterial
              map={textures.ginger.map}
              bumpMap={textures.ginger.bumpMap}
              bumpScale={0.03}
              roughness={0.9}
              sheen={0.75}
              sheenColor="#FFB873"
            />
          </mesh>
          <mesh position={[0, -0.44, -0.46]} rotation={[0.62, 0, 0]} castShadow>
            <capsuleGeometry args={[0.175, 0.44, 14, 20]} />
            <meshPhysicalMaterial
              map={textures.tail}
              bumpMap={textures.ginger.bumpMap}
              bumpScale={0.032}
              roughness={0.92}
              sheen={0.68}
              sheenColor="#FFD29B"
            />
          </mesh>
          <mesh position={[0, -0.68, -0.63]} rotation={[2.55, 0, 0]} castShadow>
            <coneGeometry args={[0.145, 0.36, 16]} />
            <meshPhysicalMaterial
              map={textures.cream.map}
              bumpMap={textures.cream.bumpMap}
              bumpScale={0.03}
              roughness={0.92}
              sheen={0.7}
              sheenColor="#FFFFFF"
            />
          </mesh>
        </group>

        {/* ============== NECK & ARTICULATED REALISTIC FOX HEAD ============== */}
        <group ref={neckRef} position={[0, 1.06, 0.44]}>
          <mesh position={[0, 0.14, 0.08]} rotation={[0.42, 0, 0]} castShadow>
            <capsuleGeometry args={[0.18, 0.22, 12, 18]} />
            <meshPhysicalMaterial map={textures.ginger.map} roughness={0.85} sheen={0.72} sheenColor="#FFB873" />
          </mesh>
          <mesh position={[0, 0.12, 0.19]} scale={[0.85, 1.15, 0.5]}>
            <sphereGeometry args={[0.15, 14, 14]} />
            <meshPhysicalMaterial map={textures.cream.map} roughness={0.9} sheen={0.6} sheenColor="#FFFFFF" />
          </mesh>

          <group ref={headRef} position={[0, 0.32, 0.16]}>
            <mesh scale={[1.08, 0.88, 1.06]} castShadow>
              <sphereGeometry args={[0.25, 22, 22]} />
              <meshPhysicalMaterial
                map={textures.ginger.map}
                bumpMap={textures.ginger.bumpMap}
                bumpScale={0.025}
                roughness={0.82}
                sheen={0.75}
                sheenColor="#FFB873"
              />
            </mesh>
            <mesh position={[0, 0.02, 0.22]} rotation={[Math.PI / 2 + 0.18, 0, 0]} scale={[0.92, 1, 0.72]}>
              <coneGeometry args={[0.13, 0.32, 14]} />
              <meshPhysicalMaterial map={textures.ginger.map} roughness={0.82} sheen={0.7} sheenColor="#FFB873" />
            </mesh>

            {/* Flaring creamy-white cheek ruffs */}
            <mesh position={[-0.22, -0.08, 0.06]} rotation={[0.1, 0.25, 1.25]} castShadow>
              <coneGeometry args={[0.13, 0.28, 12]} />
              <meshPhysicalMaterial map={textures.cream.map} roughness={0.9} sheen={0.6} sheenColor="#FFFFFF" />
            </mesh>
            <mesh position={[0.22, -0.08, 0.06]} rotation={[0.1, -0.25, -1.25]} castShadow>
              <coneGeometry args={[0.13, 0.28, 12]} />
              <meshPhysicalMaterial map={textures.cream.map} roughness={0.9} sheen={0.6} sheenColor="#FFFFFF" />
            </mesh>
            <mesh position={[-0.16, -0.1, 0.12]} scale={[1.05, 0.68, 0.72]}>
              <sphereGeometry args={[0.13, 14, 14]} />
              <meshPhysicalMaterial map={textures.cream.map} roughness={0.9} sheen={0.6} sheenColor="#FFFFFF" />
            </mesh>
            <mesh position={[0.16, -0.1, 0.12]} scale={[1.05, 0.68, 0.72]}>
              <sphereGeometry args={[0.13, 14, 14]} />
              <meshPhysicalMaterial map={textures.cream.map} roughness={0.9} sheen={0.6} sheenColor="#FFFFFF" />
            </mesh>

            {/* Tapered snout & glossy nose */}
            <mesh position={[0, -0.055, 0.32]} scale={[0.95, 0.68, 1.48]} castShadow>
              <sphereGeometry args={[0.1, 16, 16]} />
              <meshPhysicalMaterial map={textures.cream.map} roughness={0.82} sheen={0.5} sheenColor="#FFFFFF" />
            </mesh>
            <mesh position={[0, -0.015, 0.3]} scale={[0.78, 0.48, 1.42]}>
              <sphereGeometry args={[0.095, 14, 14]} />
              <meshPhysicalMaterial map={textures.ginger.map} roughness={0.8} sheen={0.6} sheenColor="#FFB873" />
            </mesh>
            <mesh position={[0, -0.02, 0.46]} scale={[1.15, 0.82, 0.85]}>
              <sphereGeometry args={[0.046, 14, 14]} />
              <meshPhysicalMaterial color="#110D0B" roughness={0.14} clearcoat={0.9} clearcoatRoughness={0.12} />
            </mesh>

            {/* Whiskers */}
            {[-1, 1].map((side) =>
              [-0.02, 0.01, 0.04].map((wy, wi) => (
                <mesh
                  key={`wh-${side}-${wi}`}
                  position={[side * 0.12, -0.065 + wy * 0.5, 0.34]}
                  rotation={[0, side * 0.25, Math.PI / 2 + side * (0.1 + wi * 0.08)]}
                >
                  <cylinderGeometry args={[0.0028, 0.0012, 0.18, 4]} />
                  <meshStandardMaterial color="#EAE3DA" roughness={0.6} />
                </mesh>
              ))
            )}

            {/* Articulated Lower Jaw */}
            <group ref={jawRef} position={[0, -0.1, 0.24]}>
              <mesh position={[0, 0.005, 0.06]} scale={[0.85, 0.48, 0.85]}>
                <sphereGeometry args={[0.062, 10, 10]} />
                <meshStandardMaterial color="#4D1A20" roughness={0.85} />
              </mesh>
              <mesh position={[0, -0.01, 0.09]} scale={[0.7, 0.28, 0.8]}>
                <sphereGeometry args={[0.045, 10, 10]} />
                <meshStandardMaterial color="#DE7D8C" roughness={0.5} />
              </mesh>
              <mesh position={[0, -0.036, 0.075]} scale={[0.92, 0.46, 1.35]}>
                <sphereGeometry args={[0.07, 12, 12]} />
                <meshStandardMaterial map={textures.cream.map} roughness={0.85} />
              </mesh>
            </group>

            {/* Expressive Glossy Amber-Gold Almond Eyes with Dual Catchlights */}
            {[-0.105, 0.105].map((ex, eIdx) => {
              const eyeRef = eIdx === 0 ? leftEyeRef : rightEyeRef;
              const irisRef = eIdx === 0 ? leftIrisRef : rightIrisRef;
              return (
                <group
                  key={`eye-${eIdx}`}
                  ref={eyeRef}
                  position={[ex, 0.045, 0.22]}
                  rotation={[0, eIdx === 0 ? -0.22 : 0.22, eIdx === 0 ? -0.08 : 0.08]}
                >
                  <mesh scale={[1.18, 0.86, 0.72]}>
                    <sphereGeometry args={[0.052, 14, 14]} />
                    <meshStandardMaterial color="#1A120D" roughness={0.42} />
                  </mesh>
                  <group ref={irisRef} position={[0, 0, 0.025]}>
                    <mesh scale={[1.05, 0.88, 0.65]}>
                      <meshPhysicalMaterial
                        color="#DC8D22"
                        roughness={0.1}
                        clearcoat={1}
                        clearcoatRoughness={0.08}
                      />
                      <sphereGeometry args={[0.04, 14, 14]} />
                    </mesh>
                    <mesh position={[0, 0, 0.018]} scale={[0.62, 0.82, 0.5]}>
                      <sphereGeometry args={[0.025, 10, 10]} />
                      <meshStandardMaterial color="#0D0A08" roughness={0.08} />
                    </mesh>
                    <mesh position={[0.013, 0.012, 0.032]}>
                      <sphereGeometry args={[0.009, 8, 8]} />
                      <meshStandardMaterial color="#FFFFFF" emissive="#FFFFFF" emissiveIntensity={1.2} />
                    </mesh>
                    <mesh position={[-0.011, -0.01, 0.03]}>
                      <sphereGeometry args={[0.0045, 6, 6]} />
                      <meshStandardMaterial color="#FFF4CC" emissive="#FFF4CC" emissiveIntensity={0.9} />
                    </mesh>
                  </group>
                </group>
              );
            })}

            {/* Miniature Champagne-Gold Royal Crown perched gently between ears */}
            <group position={[0, 0.225, 0.01]} rotation={[-0.08, 0, 0]}>
              <mesh>
                <cylinderGeometry args={[0.088, 0.072, 0.055, 16]} />
                <meshStandardMaterial color="#C5A059" metalness={0.88} roughness={0.2} />
              </mesh>
              {[-0.06, -0.02, 0.02, 0.06].map((cx, ci) => (
                <mesh key={`cr-${ci}`} position={[cx, 0.048, ci === 1 || ci === 2 ? 0.055 : 0.035]}>
                  <coneGeometry args={[0.02, 0.058, 8]} />
                  <meshStandardMaterial color="#EBD8AE" metalness={0.9} roughness={0.18} />
                </mesh>
              ))}
              <mesh position={[0, 0.015, 0.078]}>
                <sphereGeometry args={[0.016, 10, 10]} />
                <meshStandardMaterial color="#E07A5F" emissive="#E07A5F" emissiveIntensity={0.45} />
              </mesh>
            </group>

            {/* Tall Pointed Black-Tipped Ears */}
            <group ref={leftEarRef} position={[-0.145, 0.2, -0.02]} rotation={[0.08, 0.14, 0.22]}>
              <mesh position={[0, 0.17, 0]} scale={[0.92, 1.0, 0.56]} castShadow>
                <coneGeometry args={[0.105, 0.36, 14]} />
                <meshPhysicalMaterial map={textures.ginger.map} roughness={0.82} sheen={0.68} sheenColor="#FFB873" />
              </mesh>
              <mesh position={[0, 0.16, 0.036]} scale={[0.82, 0.9, 0.4]}>
                <coneGeometry args={[0.068, 0.26, 12]} />
                <meshStandardMaterial map={textures.cream.map} roughness={0.92} />
              </mesh>
              <mesh position={[0, 0.3, -0.004]} scale={[0.86, 1, 0.52]}>
                <coneGeometry args={[0.048, 0.14, 12]} />
                <meshStandardMaterial color="#1B130E" roughness={0.8} />
              </mesh>
            </group>

            <group ref={rightEarRef} position={[0.145, 0.2, -0.02]} rotation={[0.08, -0.14, -0.22]}>
              <mesh position={[0, 0.17, 0]} scale={[0.92, 1.0, 0.56]} castShadow>
                <coneGeometry args={[0.105, 0.36, 14]} />
                <meshPhysicalMaterial map={textures.ginger.map} roughness={0.82} sheen={0.68} sheenColor="#FFB873" />
              </mesh>
              <mesh position={[0, 0.16, 0.036]} scale={[0.82, 0.9, 0.4]}>
                <coneGeometry args={[0.068, 0.26, 12]} />
                <meshStandardMaterial map={textures.cream.map} roughness={0.92} />
              </mesh>
              <mesh position={[0, 0.3, -0.004]} scale={[0.86, 1, 0.52]}>
                <coneGeometry args={[0.048, 0.14, 12]} />
                <meshStandardMaterial color="#1B130E" roughness={0.8} />
              </mesh>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

function ForestGround() {
  const groundTex = useMemo(() => createGroundTexture(), []);
  useEffect(() => () => groundTex.dispose(), [groundTex]);

  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <circleGeometry args={[20, 64]} />
        <meshStandardMaterial map={groundTex} roughness={0.95} />
      </mesh>
      <mesh position={[0, -0.04, 0.1]} receiveShadow>
        <cylinderGeometry args={[2.25, 2.85, 0.1, 40]} />
        <meshStandardMaterial color="#6D9B55" roughness={0.94} />
      </mesh>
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
          camera={{ position: [0, 1.38, 3.65], fov: 40 }}
          gl={{ antialias: true, alpha: false, toneMappingExposure: 1.06 }}
        >
          <color attach="background" args={["#CDE7F0"]} />
          <fog attach="fog" args={["#E5EBD6", 6.0, 17.5]} />

          {/* Cinema Golden-Hour Lighting Rig */}
          <hemisphereLight args={["#FFF5DD", "#3E6B4F", 1.15]} />
          <directionalLight
            position={[4.2, 6.8, 4.6]}
            intensity={2.15}
            color="#FFEBC2"
            castShadow
            shadow-mapSize-width={1024}
            shadow-mapSize-height={1024}
            shadow-bias={-0.0005}
          />
          {/* Warm golden rim backlight for subsurface fur glow */}
          <pointLight position={[-3.2, 2.9, -2.6]} intensity={1.6} color="#FFD782" />
          <pointLight position={[2.8, 1.8, 2.6]} intensity={0.8} color="#FFF4E0" />

          <ParallaxCamera />
          <ForestGround />
          <BackgroundBokeh />
          <VolumetricGodRays />

          <mesh position={[4.2, 5.4, -12]}>
            <sphereGeometry args={[1.65, 24, 24]} />
            <meshStandardMaterial
              color="#FFF9DC"
              emissive="#FFE285"
              emissiveIntensity={1.65}
              toneMapped={false}
            />
          </mesh>

          <RealisticPine position={[-4.2, 0, -4.5]} scale={1.15} tint="#2D5A4C" phase={0.2} />
          <RealisticPine position={[-2.5, 0, -5.8]} scale={0.95} tint="#35684E" phase={1.3} />
          <RealisticPine position={[2.9, 0, -5.4]} scale={1.1} tint="#2D5A4C" phase={2.1} />
          <RealisticPine position={[4.6, 0, -4.0]} scale={1.2} tint="#264D40" phase={3.0} />
          <RealisticPine position={[-5.4, 0, -1.9]} scale={1.0} tint="#35684E" phase={0.9} />
          <RealisticPine position={[5.3, 0, -1.7]} scale={0.95} tint="#2D5A4C" phase={1.9} />

          <JungleBush position={[-2.7, 0, -1.9]} scale={1.15} />
          <JungleBush position={[2.8, 0, -2.0]} scale={1.15} />
          <ForestRock position={[-1.45, 0.08, -0.5]} scale={[0.38, 0.2, 0.3]} />
          <ForestRock position={[1.55, 0.06, -0.65]} scale={[0.28, 0.16, 0.24]} />
          <WildGrassTuft position={[-1.05, 0, 0.85]} />
          <WildGrassTuft position={[1.15, 0, 0.92]} />
          <WildGrassTuft position={[-0.75, 0, -0.82]} />
          <WildGrassTuft position={[0.85, 0, -0.95]} />

          {props.foxAction === "sing" && (
            <group>
              <Float speed={3.2} floatIntensity={1.1}>
                <mesh position={[-1.0, 2.0, 0.4]}>
                  <dodecahedronGeometry args={[0.12, 0]} />
                  <meshStandardMaterial color="#D4AF37" emissive="#F4CE6A" emissiveIntensity={1.3} />
                </mesh>
              </Float>
              <Float speed={3.8} floatIntensity={1.2}>
                <mesh position={[1.05, 2.1, 0.35]}>
                  <dodecahedronGeometry args={[0.12, 0]} />
                  <meshStandardMaterial color="#4A2545" emissive="#C47BB8" emissiveIntensity={1.2} />
                </mesh>
              </Float>
            </group>
          )}

          <Sparkles
            count={34}
            scale={[7.2, 3.4, 5.2]}
            position={[0, 1.5, -0.5]}
            size={2.7}
            speed={0.28}
            color="#FFF3B8"
          />
          <CurvedBezierFireflies />

          {/* Hero: Cinema-Grade Realistic 3D Red Fox — Ammulu */}
          <RealisticRedFox {...props} />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
