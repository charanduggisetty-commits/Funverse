"use client";

import React from "react";
import { AmmuluMascot } from "./AmmuluMascot";
import type { AmmuluMood, StoryScene } from "@/types";

interface StorySceneArtProps {
  visual: StoryScene["visual"];
  mood: AmmuluMood;
  playing?: boolean;
}

/**
 * Pure inline SVG animated cinema backdrop with drifting clouds,
 * twinkling stars, gentle Ken Burns camera motion, and Ammulu's parrot guide.
 */
export function StorySceneArt({ visual, mood, playing = false }: StorySceneArtProps) {
  const sky =
    visual === "night"
      ? "#4D6B4B"
      : visual === "sun"
        ? "#FFF1D0"
        : visual === "river"
          ? "#DDE8F3"
          : "#EFE8D8";

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl border-2 border-gold/50 shadow-inner"
      style={{ backgroundColor: sky, aspectRatio: "16 / 9" }}
    >
      <div className={`h-full w-full ${playing ? "animate-ken-burns" : ""}`}>
        <svg viewBox="0 0 640 360" className="h-full w-full" fill="none" aria-hidden="true">
          {/* Drifting clouds */}
          {visual !== "night" && (
            <g className={playing ? "animate-cloud-drift" : ""} opacity="0.9">
              <ellipse cx="140" cy="70" rx="46" ry="18" fill="#FFFFFF" />
              <ellipse cx="168" cy="58" rx="28" ry="18" fill="#FFFFFF" />
              <ellipse cx="380" cy="52" rx="38" ry="14" fill="#FFFFFF" />
              <ellipse cx="404" cy="44" rx="22" ry="14" fill="#FFFFFF" />
            </g>
          )}

          {/* Sun or Moon + twinkling stars */}
          {visual === "night" ? (
            <>
              <circle cx="520" cy="78" r="36" fill="#F3CF7A" />
              <circle cx="536" cy="70" r="30" fill="#4D6B4B" />
              <circle cx="110" cy="60" r="3.5" fill="#FFF9EE" className="animate-star-twinkle" />
              <circle cx="230" cy="44" r="3" fill="#F3CF7A" className="animate-star-twinkle" />
              <circle cx="330" cy="86" r="3.5" fill="#FFF9EE" className="animate-star-twinkle" />
              <circle cx="430" cy="50" r="2.5" fill="#F3CF7A" className="animate-star-twinkle" />
            </>
          ) : (
            <circle cx="528" cy="78" r="44" fill="#D9A441" opacity="0.92" />
          )}

          {/* Gentle layered hills in olive & navy tones */}
          <path
            d="M0 262 Q160 202 320 258 T640 242 L640 360 L0 360 Z"
            fill={visual === "night" ? "#2D4373" : "#8FA068"}
          />
          <path
            d="M0 294 Q200 246 400 298 T640 282 L640 360 L0 360 Z"
            fill={visual === "night" ? "#435C41" : "#556B2F"}
          />

          {/* Scene props */}
          {(visual === "forest" || visual === "garden" || visual === "nest") && (
            <>
              <rect x="96" y="180" width="24" height="106" rx="6" fill="#6E472B" />
              <circle cx="108" cy="156" r="46" fill="#556B2F" />
              <circle cx="80" cy="176" r="28" fill="#415323" />
              <circle cx="138" cy="176" r="28" fill="#415323" />
              <circle cx="94" cy="148" r="9" fill="#D9A441" />
              <circle cx="122" cy="160" r="8" fill="#7A1F3D" />
              <circle cx="108" cy="178" r="7" fill="#F3CF7A" />
            </>
          )}

          {visual === "river" && (
            <path
              d="M0 304 Q160 278 320 314 T640 294 L640 360 L0 360 Z"
              fill="#4D6B4B"
              opacity="0.78"
            />
          )}

          {(visual === "village" || visual === "school" || visual === "market") && (
            <g>
              <rect x="64" y="210" width="114" height="74" rx="6" fill="#FFF9EE" stroke="#1E1C1A" strokeWidth="3" />
              <path d="M50 214 L121 166 L192 214 Z" fill="#7A1F3D" stroke="#1E1C1A" strokeWidth="3" strokeLinejoin="round" />
              <rect x="106" y="242" width="30" height="42" rx="4" fill="#D9A441" stroke="#1E1C1A" strokeWidth="2.5" />
            </g>
          )}

          {visual === "nest" && (
            <ellipse cx="108" cy="186" rx="28" ry="10" fill="#B67B3E" stroke="#1E1C1A" strokeWidth="2.5" />
          )}

          {visual === "bridge" && (
            <path
              d="M40 295 Q190 218 340 295"
              stroke="#7A1F3D"
              strokeWidth="12"
              strokeLinecap="round"
              fill="none"
            />
          )}

          {/* Warm wildflowers */}
          <circle cx="480" cy="318" r="8" fill="#7A1F3D" />
          <circle cx="480" cy="318" r="3" fill="#F3CF7A" />
          <circle cx="542" cy="312" r="7" fill="#FFF9EE" />
          <circle cx="542" cy="312" r="3" fill="#D9A441" />
          <circle cx="222" cy="324" r="7" fill="#F3CF7A" />
          <circle cx="222" cy="324" r="3" fill="#7A1F3D" />
        </svg>
      </div>

      {/* Animated storyteller perched inside the cinema frame */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 sm:bottom-3">
        <AmmuluMascot mood={playing ? "talking" : mood} size={132} />
      </div>
    </div>
  );
}
