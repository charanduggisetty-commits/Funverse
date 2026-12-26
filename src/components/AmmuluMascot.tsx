"use client";

import React from "react";
import type { AmmuluMood } from "@/types";

interface AmmuluMascotProps {
  mood?: AmmuluMood;
  size?: number;
  className?: string;
  label?: string;
}

/**
 * Cheerful original Jungle Fox mascot rendered purely as inline SVG.
 * Replaces all earlier parrot artwork across Funverse.
 * Supports expressive moods: happy, talking, thinking, comforting, celebrating, waving.
 */
export function AmmuluMascot({
  mood = "happy",
  size = 136,
  className = "",
  label = "Foxy the cheerful jungle fox",
}: AmmuluMascotProps) {
  const isTalking = mood === "talking";
  const isCelebrating = mood === "celebrating";
  const isThinking = mood === "thinking";
  const isComforting = mood === "comforting";
  const isWaving = mood === "waving";

  return (
    <div
      className={`inline-flex items-center justify-center select-none ${
        isCelebrating
          ? "animate-chinnu-bounce"
          : isThinking
            ? "animate-chinnu-tilt"
            : "animate-chinnu-float"
      } ${className}`}
      style={{ width: size, height: size }}
      role="img"
      aria-label={label}
    >
      <svg
        viewBox="0 0 200 200"
        width={size}
        height={size}
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Warm sunlit jungle halo */}
        <circle cx="100" cy="106" r="80" fill="#F2B93B" fillOpacity="0.18" />
        <circle cx="100" cy="106" r="64" fill="#6BBF6D" fillOpacity="0.12" />

        {/* Big Fluffy Swaying Fox Tail */}
        <g className={isCelebrating || isWaving ? "origin-[122px_142px] animate-chinnu-tilt" : ""}>
          <path
            d="M122 140 C162 128 184 96 168 72 C156 54 134 72 132 98 C128 120 116 130 114 136 Z"
            fill="#F47A38"
            stroke="#2B241E"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          {/* Cream Fluffy Tail Tip */}
          <path
            d="M168 72 C156 54 134 72 138 88 C148 92 162 96 168 72 Z"
            fill="#FFF5E4"
            stroke="#2B241E"
            strokeWidth="2.5"
            strokeLinejoin="round"
          />
        </g>

        {/* Paws (rear) */}
        <ellipse cx="76" cy="164" rx="13" ry="8" fill="#4A342C" stroke="#2B241E" strokeWidth="3" />
        <ellipse cx="124" cy="164" rx="13" ry="8" fill="#4A342C" stroke="#2B241E" strokeWidth="3" />

        {/* Torso */}
        <ellipse
          cx="100"
          cy="128"
          rx="39"
          ry="38"
          fill="#F47A38"
          stroke="#2B241E"
          strokeWidth="3.5"
        />
        {/* Soft Cream Belly */}
        <ellipse cx="100" cy="134" rx="22" ry="26" fill="#FFF5E4" />

        {/* Jungle Leaf-Green Scarf with Gold Star Charm */}
        <path
          d="M66 102 Q100 118 134 102"
          stroke="#2E6B40"
          strokeWidth="12"
          strokeLinecap="round"
        />
        <path
          d="M66 102 Q100 118 134 102"
          stroke="#59A869"
          strokeWidth="6"
          strokeLinecap="round"
        />
        <circle cx="100" cy="116" r="7" fill="#F2B93B" stroke="#2B241E" strokeWidth="2.5" />

        {/* Front Paws (left waves!) */}
        <g className={isWaving || isCelebrating ? "origin-[70px_118px] animate-chinnu-wave" : ""}>
          <path
            d="M68 118 C52 114 48 138 62 148 C70 152 78 142 74 128 Z"
            fill="#F47A38"
            stroke="#2B241E"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="62" cy="144" r="6" fill="#4A342C" />
        </g>
        <g>
          <path
            d="M132 118 C148 118 152 140 138 148 C130 152 122 142 126 128 Z"
            fill="#F47A38"
            stroke="#2B241E"
            strokeWidth="3"
            strokeLinejoin="round"
          />
          <circle cx="138" cy="144" r="6" fill="#4A342C" />
        </g>

        {/* Left Ear */}
        <g className={isThinking || isTalking ? "origin-[66px_54px] animate-chinnu-tilt" : ""}>
          <path
            d="M52 64 L44 20 L84 44 Z"
            fill="#F47A38"
            stroke="#2B241E"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path d="M56 54 L51 31 L72 45 Z" fill="#FFF5E4" />
          <path d="M44 20 L48 33 L58 28 Z" fill="#4A342C" />
        </g>

        {/* Right Ear */}
        <g>
          <path
            d="M148 64 L156 20 L116 44 Z"
            fill="#F47A38"
            stroke="#2B241E"
            strokeWidth="3.5"
            strokeLinejoin="round"
          />
          <path d="M144 54 L149 31 L128 45 Z" fill="#FFF5E4" />
          <path d="M156 20 L152 33 L142 28 Z" fill="#4A342C" />
        </g>

        {/* Fox Head */}
        <ellipse
          cx="100"
          cy="74"
          rx="48"
          ry="38"
          fill="#F47A38"
          stroke="#2B241E"
          strokeWidth="3.5"
        />

        {/* Fluffy Cream Cheeks / Face Mask */}
        <path
          d="M52 74 C60 66 78 68 88 80 L100 84 L112 80 C122 68 140 66 148 74 C146 98 124 110 100 110 C76 110 54 98 52 74 Z"
          fill="#FFF5E4"
        />
        <ellipse cx="100" cy="74" rx="48" ry="38" fill="none" stroke="#2B241E" strokeWidth="3.5" />

        {/* Soft Rosy Cheeks */}
        <ellipse cx="69" cy="84" rx="7" ry="4.5" fill="#FF9E9E" fillOpacity="0.65" />
        <ellipse cx="131" cy="84" rx="7" ry="4.5" fill="#FF9E9E" fillOpacity="0.65" />

        {/* Expressive Eyes */}
        {isComforting ? (
          <>
            <path d="M72 68 Q80 60 88 68" stroke="#2B241E" strokeWidth="4" strokeLinecap="round" fill="none" />
            <path d="M112 68 Q120 60 128 68" stroke="#2B241E" strokeWidth="4" strokeLinecap="round" fill="none" />
          </>
        ) : (
          <g className="animate-chinnu-blink" style={{ transformOrigin: "100px 68px" }}>
            <circle cx="80" cy="68" r="8.5" fill="#FFFFFF" stroke="#2B241E" strokeWidth="2.5" />
            <circle cx="81" cy="69" r="5.5" fill="#352523" />
            <circle cx="83" cy="66" r="2.2" fill="#FFFFFF" />
            <circle cx="120" cy="68" r="8.5" fill="#FFFFFF" stroke="#2B241E" strokeWidth="2.5" />
            <circle cx="119" cy="69" r="5.5" fill="#352523" />
            <circle cx="121" cy="66" r="2.2" fill="#FFFFFF" />
          </g>
        )}

        {/* Thinking Brow */}
        {isThinking && (
          <path d="M110 53 Q120 48 130 55" stroke="#2B241E" strokeWidth="3" strokeLinecap="round" />
        )}

        {/* Shiny Dark Nose */}
        <ellipse cx="100" cy="82" rx="7.5" ry="5.5" fill="#352523" />
        <circle cx="98" cy="80" r="1.8" fill="#FFFFFF" fillOpacity="0.7" />

        {/* Smile / Animated Talking Mouth */}
        {isTalking ? (
          <g className="origin-[100px_92px] animate-chinnu-talk">
            <ellipse cx="100" cy="94" rx="8" ry="6.5" fill="#7A2431" stroke="#2B241E" strokeWidth="2" />
            <ellipse cx="100" cy="97" rx="5" ry="3" fill="#FF8DA1" />
          </g>
        ) : (
          <path
            d="M89 91 Q95 97 100 91 Q105 97 111 91"
            stroke="#2B241E"
            strokeWidth="3"
            strokeLinecap="round"
            fill="none"
          />
        )}

        {/* Cute Whiskers */}
        <path d="M58 84 L42 81 M58 90 L42 92 M142 84 L158 81 M142 90 L158 92" stroke="#2B241E" strokeWidth="2.2" strokeLinecap="round" opacity="0.6" />

        {/* Celebration Sparkles */}
        {isCelebrating && (
          <>
            <path d="M24 44 L28 34 L32 44 L42 48 L32 52 L28 62 L24 52 L14 48 Z" fill="#F2B93B" />
            <path d="M170 34 L173 26 L176 34 L184 37 L176 40 L173 48 L170 40 L162 37 Z" fill="#59A869" />
          </>
        )}

        {/* Thinking Bubble */}
        {isThinking && (
          <>
            <circle cx="158" cy="48" r="4.5" fill="#FFF8E7" stroke="#2E6B40" strokeWidth="2.5" />
            <circle cx="172" cy="36" r="7" fill="#FFF8E7" stroke="#2E6B40" strokeWidth="2.5" />
            <text x="172" y="40" textAnchor="middle" fill="#2E6B40" fontSize="11" fontWeight="bold">?</text>
          </>
        )}

        {/* Comforting Heart */}
        {isComforting && (
          <path
            d="M164 56 C160 48 150 50 152 58 C153 64 164 71 164 71 C164 71 175 64 176 58 C178 50 168 48 164 56 Z"
            fill="#F47A38"
            stroke="#2B241E"
            strokeWidth="2"
          />
        )}
      </svg>
    </div>
  );
}
