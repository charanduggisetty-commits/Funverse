"use client";

import React from "react";

interface CharProps {
  size?: number;
  speaking?: boolean;
  className?: string;
}

/** Gaja — original cheerful baby elephant (repeats speech on-device in a funny voice) */
export function GajaElephant({ size = 112, speaking = false, className = "" }: CharProps) {
  return (
    <div
      className={`inline-flex items-center justify-center select-none ${
        speaking ? "animate-chinnu-bounce" : "animate-chinnu-float"
      } ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label="Gaja the baby elephant"
    >
      <svg viewBox="0 0 180 180" width={size} height={size} fill="none">
        {/* Big friendly ears */}
        <ellipse cx="38" cy="84" rx="28" ry="36" fill="#B596F5" stroke="#1F2430" strokeWidth="3.5" />
        <ellipse cx="40" cy="84" rx="16" ry="24" fill="#FFD6EA" />
        <ellipse cx="142" cy="84" rx="28" ry="36" fill="#B596F5" stroke="#1F2430" strokeWidth="3.5" />
        <ellipse cx="140" cy="84" rx="16" ry="24" fill="#FFD6EA" />
        {/* Body */}
        <ellipse cx="90" cy="134" rx="42" ry="32" fill="#9A7CE8" stroke="#1F2430" strokeWidth="3.5" />
        {/* Cute scarf */}
        <path d="M56 112 Q90 126 124 112" stroke="#FFD23F" strokeWidth="9" strokeLinecap="round" />
        {/* Head */}
        <circle cx="90" cy="78" r="44" fill="#B596F5" stroke="#1F2430" strokeWidth="3.5" />
        {/* Hair tuft */}
        <path d="M84 36 Q90 20 96 36" stroke="#1F2430" strokeWidth="3.5" strokeLinecap="round" />
        {/* Cheeks */}
        <circle cx="62" cy="88" r="7" fill="#FF9EC6" opacity="0.7" />
        <circle cx="118" cy="88" r="7" fill="#FF9EC6" opacity="0.7" />
        {/* Eyes */}
        <circle cx="72" cy="74" r="6" fill="#1F2430" />
        <circle cx="74" cy="72" r="2.2" fill="#FFF8EB" />
        <circle cx="108" cy="74" r="6" fill="#1F2430" />
        <circle cx="110" cy="72" r="2.2" fill="#FFF8EB" />
        {/* Trunk */}
        <path
          d="M80 86 Q90 80 100 86 Q104 112 96 124 Q88 134 78 122"
          fill="#9A7CE8"
          stroke="#1F2430"
          strokeWidth="3.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M82 100 H98 M83 110 H97" stroke="#1F2430" strokeWidth="2" opacity="0.4" />
        {/* Feet */}
        <ellipse cx="68" cy="162" rx="14" ry="8" fill="#B596F5" stroke="#1F2430" strokeWidth="3" />
        <ellipse cx="112" cy="162" rx="14" ry="8" fill="#B596F5" stroke="#1F2430" strokeWidth="3" />
      </svg>
    </div>
  );
}

/** Tara — original curious young Indian astronaut */
export function TaraAstronaut({ size = 112, speaking = false, className = "" }: CharProps) {
  return (
    <div
      className={`inline-flex items-center justify-center select-none ${
        speaking ? "animate-chinnu-bounce" : "animate-chinnu-float"
      } ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label="Tara the young astronaut"
    >
      <svg viewBox="0 0 180 180" width={size} height={size} fill="none">
        {/* Space suit body */}
        <rect x="52" y="108" width="76" height="54" rx="22" fill="#FFFFFF" stroke="#1F2430" strokeWidth="3.5" />
        {/* Chest star badge */}
        <rect x="70" y="122" width="40" height="24" rx="8" fill="#C8ECFF" stroke="#6F8F6D" strokeWidth="2.5" />
        <path d="M90 126 L92.6 132 L99 132.6 L94 136.8 L95.5 143 L90 139.6 L84.5 143 L86 136.8 L81 132.6 L87.4 132 Z" fill="#FFD23F" stroke="#1F2430" strokeWidth="1.3" />
        {/* Arms */}
        <rect x="30" y="114" width="24" height="36" rx="12" fill="#FF8C32" stroke="#1F2430" strokeWidth="3.5" />
        <rect x="126" y="114" width="24" height="36" rx="12" fill="#FF8C32" stroke="#1F2430" strokeWidth="3.5" />
        {/* Helmet */}
        <circle cx="90" cy="68" r="46" fill="#FFFFFF" stroke="#1F2430" strokeWidth="3.5" />
        {/* Blue visor ring */}
        <circle cx="90" cy="68" r="36" fill="#6F8F6D" stroke="#1F2430" strokeWidth="3" />
        {/* Face inside helmet */}
        <circle cx="90" cy="72" r="28" fill="#F2B891" />
        {/* Hair bangs */}
        <path d="M62 66 Q70 40 90 42 Q112 40 118 66 Q104 54 90 58 Q74 54 62 66 Z" fill="#2A1F1D" />
        {/* Bindi */}
        <circle cx="90" cy="61" r="2.2" fill="#DB4E96" />
        {/* Eyes & smile */}
        <circle cx="79" cy="72" r="4.2" fill="#1F2430" />
        <circle cx="80.5" cy="70.5" r="1.5" fill="#FFF" />
        <circle cx="101" cy="72" r="4.2" fill="#1F2430" />
        <circle cx="102.5" cy="70.5" r="1.5" fill="#FFF" />
        <path d="M81 84 Q90 92 99 84" stroke="#1F2430" strokeWidth="3" strokeLinecap="round" fill="none" />
        {/* Antenna sparkle */}
        <line x1="130" y1="38" x2="144" y2="20" stroke="#1F2430" strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="146" cy="18" r="6" fill="#FFD23F" stroke="#1F2430" strokeWidth="2.5" />
        {/* Boots */}
        <rect x="60" y="156" width="24" height="14" rx="7" fill="#6F8F6D" stroke="#1F2430" strokeWidth="3" />
        <rect x="96" y="156" width="24" height="14" rx="7" fill="#6F8F6D" stroke="#1F2430" strokeWidth="3" />
      </svg>
    </div>
  );
}

/** Bolt — original small friendly cyan-and-green gadget robot */
export function BoltRobot({ size = 112, speaking = false, className = "" }: CharProps) {
  return (
    <div
      className={`inline-flex items-center justify-center select-none ${
        speaking ? "animate-chinnu-bounce" : "animate-chinnu-float"
      } ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label="Bolt the friendly gadget robot"
    >
      <svg viewBox="0 0 180 180" width={size} height={size} fill="none">
        {/* Antenna */}
        <line x1="90" y1="16" x2="90" y2="38" stroke="#1F2430" strokeWidth="4" strokeLinecap="round" />
        <circle cx="90" cy="14" r="8" fill="#FFD23F" stroke="#1F2430" strokeWidth="3" />
        {/* Side ear dials */}
        <rect x="34" y="58" width="12" height="24" rx="5" fill="#FF8C32" stroke="#1F2430" strokeWidth="3" />
        <rect x="134" y="58" width="12" height="24" rx="5" fill="#FF8C32" stroke="#1F2430" strokeWidth="3" />
        {/* Head */}
        <rect x="44" y="38" width="92" height="62" rx="18" fill="#52D1DC" stroke="#1F2430" strokeWidth="3.5" />
        {/* LED Face Screen */}
        <rect x="54" y="48" width="72" height="42" rx="12" fill="#1F2430" />
        {/* Smiling eyes */}
        <circle cx="74" cy="66" r="7" fill="#CCF2D8" />
        <circle cx="106" cy="66" r="7" fill="#CCF2D8" />
        <path d="M78 78 Q90 86 102 78" stroke="#FFD23F" strokeWidth="3.5" strokeLinecap="round" fill="none" />
        {/* Body */}
        <rect x="54" y="106" width="72" height="52" rx="14" fill="#63CF8D" stroke="#1F2430" strokeWidth="3.5" />
        {/* Chest buttons */}
        <circle cx="74" cy="128" r="7" fill="#FFD23F" stroke="#1F2430" strokeWidth="2.5" />
        <circle cx="94" cy="128" r="7" fill="#FF8C32" stroke="#1F2430" strokeWidth="2.5" />
        <rect x="68" y="142" width="44" height="8" rx="4" fill="#C4F5F5" stroke="#1F2430" strokeWidth="2" />
        {/* Arms */}
        <path d="M54 120 Q30 120 30 142" stroke="#1F2430" strokeWidth="6" strokeLinecap="round" fill="none" />
        <circle cx="30" cy="144" r="8" fill="#FFD23F" stroke="#1F2430" strokeWidth="3" />
        <path d="M126 120 Q150 120 150 142" stroke="#1F2430" strokeWidth="6" strokeLinecap="round" fill="none" />
        <circle cx="150" cy="144" r="8" fill="#FFD23F" stroke="#1F2430" strokeWidth="3" />
        {/* Feet */}
        <rect x="62" y="158" width="20" height="12" rx="6" fill="#0FA3B1" stroke="#1F2430" strokeWidth="3" />
        <rect x="98" y="158" width="20" height="12" rx="6" fill="#0FA3B1" stroke="#1F2430" strokeWidth="3" />
      </svg>
    </div>
  );
}

/** Cherry — original cheerful young boy explorer & Ammulu's best friend */
export function CherryFriend({ size = 112, speaking = false, className = "" }: CharProps) {
  return (
    <div
      className={`inline-flex items-center justify-center select-none ${
        speaking ? "animate-chinnu-bounce" : "animate-chinnu-float"
      } ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label="Cherry the cheerful friend"
    >
      <svg viewBox="0 0 180 180" width={size} height={size} fill="none">
        {/* Shoulders & olive/navy adventure tee */}
        <path d="M46 164 C46 122 134 122 134 164 Z" fill="#4D6B4B" stroke="#1E1C1A" strokeWidth="3.5" />
        <path d="M72 126 L90 144 L108 126" fill="#F3CF7A" stroke="#1E1C1A" strokeWidth="2.5" strokeLinejoin="round" />
        {/* Warm badge */}
        <circle cx="114" cy="146" r="7" fill="#7A1F3D" stroke="#F3CF7A" strokeWidth="2" />
        {/* Neck */}
        <rect x="78" y="106" width="24" height="20" rx="8" fill="#E8B08A" />
        {/* Head */}
        <circle cx="90" cy="76" r="38" fill="#F0B995" stroke="#1E1C1A" strokeWidth="3.5" />
        {/* Ears */}
        <circle cx="52" cy="78" r="8" fill="#F0B995" stroke="#1E1C1A" strokeWidth="3" />
        <circle cx="128" cy="78" r="8" fill="#F0B995" stroke="#1E1C1A" strokeWidth="3" />
        {/* Neat wavy hair + explorer cap brim */}
        <path d="M52 72 C52 34 128 34 128 72 Q108 50 90 56 Q72 50 52 72 Z" fill="#2A1F1D" />
        <path d="M50 56 C62 34 118 34 130 56 Z" fill="#7A1F3D" stroke="#1E1C1A" strokeWidth="3" />
        <path d="M112 52 L144 58 L128 62 Z" fill="#D9A441" stroke="#1E1C1A" strokeWidth="2.5" strokeLinejoin="round" />
        {/* Cheeks */}
        <circle cx="67" cy="88" r="5" fill="#E06D53" opacity="0.55" />
        <circle cx="113" cy="88" r="5" fill="#E06D53" opacity="0.55" />
        {/* Eyes & happy smile */}
        <circle cx="75" cy="78" r="5" fill="#1E1C1A" />
        <circle cx="76.5" cy="76.5" r="1.8" fill="#FFF" />
        <circle cx="105" cy="78" r="5" fill="#1E1C1A" />
        <circle cx="106.5" cy="76.5" r="1.8" fill="#FFF" />
        <path d="M76 92 Q90 104 104 92" stroke="#1E1C1A" strokeWidth="3.2" strokeLinecap="round" fill="none" />
      </svg>
    </div>
  );
}
