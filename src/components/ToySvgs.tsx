import React from "react";

export type ToyKind = "lorry" | "car" | "cycle" | "train" | "kite" | "top";

interface ToyProps {
  kind: ToyKind;
  size?: number;
  className?: string;
}

/**
 * Six original playful inline SVG toys for Chull Bull.
 * Zero external or copyrighted assets.
 */
export function ToySvg({ kind, size = 84, className = "" }: ToyProps) {
  return (
    <div
      className={`inline-flex items-center justify-center animate-toy-bounce select-none ${className}`}
      style={{ width: size, height: size }}
      aria-hidden="true"
    >
      {kind === "lorry" && (
        <svg viewBox="0 0 120 90" width={size} height={size * 0.75} fill="none">
          <rect x="8" y="24" width="64" height="40" rx="8" fill="#FF8C32" stroke="#1F2430" strokeWidth="3.5" />
          <path d="M72 34 H96 L110 50 V64 H72 Z" fill="#FFD23F" stroke="#1F2430" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M78 40 H93 L102 50 H78 Z" fill="#C8ECFF" stroke="#1F2430" strokeWidth="2.5" strokeLinejoin="round" />
          <circle cx="30" cy="66" r="11" fill="#6F8F6D" stroke="#1F2430" strokeWidth="3.5" />
          <circle cx="30" cy="66" r="4.5" fill="#FFF8EB" />
          <circle cx="88" cy="66" r="11" fill="#6F8F6D" stroke="#1F2430" strokeWidth="3.5" />
          <circle cx="88" cy="66" r="4.5" fill="#FFF8EB" />
          <path d="M22 40 H56" stroke="#FFF8EB" strokeWidth="4" strokeLinecap="round" />
          <circle cx="106" cy="56" r="3" fill="#FFF8EB" />
        </svg>
      )}
      {kind === "car" && (
        <svg viewBox="0 0 120 84" width={size} height={size * 0.7} fill="none">
          <path d="M28 42 L42 20 H78 L94 42 Z" fill="#DB4E96" stroke="#1F2430" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M46 25 H58 V40 H36 Z" fill="#C8ECFF" stroke="#1F2430" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M63 25 H75 L84 40 H63 Z" fill="#C8ECFF" stroke="#1F2430" strokeWidth="2.5" strokeLinejoin="round" />
          <rect x="12" y="40" width="96" height="24" rx="11" fill="#FF8C32" stroke="#1F2430" strokeWidth="3.5" />
          <circle cx="34" cy="64" r="11" fill="#1F2430" />
          <circle cx="34" cy="64" r="5" fill="#FFD23F" />
          <circle cx="86" cy="64" r="11" fill="#1F2430" />
          <circle cx="86" cy="64" r="5" fill="#FFD23F" />
          <circle cx="102" cy="50" r="4" fill="#FFF8EB" />
        </svg>
      )}
      {kind === "cycle" && (
        <svg viewBox="0 0 120 84" width={size} height={size * 0.7} fill="none">
          <circle cx="28" cy="58" r="18" fill="#FFF8EB" stroke="#6F8F6D" strokeWidth="5" />
          <circle cx="92" cy="58" r="18" fill="#FFF8EB" stroke="#6F8F6D" strokeWidth="5" />
          <circle cx="28" cy="58" r="4" fill="#1F2430" />
          <circle cx="92" cy="58" r="4" fill="#1F2430" />
          <path d="M28 58 L54 32 L78 58 L28 58 M54 32 L76 32 L92 58" stroke="#DB4E96" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M46 28 H60" stroke="#1F2430" strokeWidth="5" strokeLinecap="round" />
          <path d="M76 32 L80 20 H89" stroke="#1F2430" strokeWidth="4" strokeLinecap="round" />
          <circle cx="66" cy="58" r="6" fill="#FFD23F" stroke="#1F2430" strokeWidth="2.5" />
        </svg>
      )}
      {kind === "train" && (
        <svg viewBox="0 0 124 88" width={size} height={size * 0.72} fill="none">
          <circle cx="24" cy="14" r="6" fill="#C4F5F5" />
          <circle cx="34" cy="8" r="4.5" fill="#C4F5F5" />
          <rect x="18" y="20" width="12" height="22" rx="3" fill="#1F2430" />
          <rect x="14" y="38" width="54" height="30" rx="8" fill="#2E9E5B" stroke="#1F2430" strokeWidth="3.5" />
          <rect x="64" y="24" width="38" height="44" rx="6" fill="#0FA3B1" stroke="#1F2430" strokeWidth="3.5" />
          <rect x="72" y="32" width="22" height="16" rx="4" fill="#FFF8EB" stroke="#1F2430" strokeWidth="2.5" />
          <rect x="58" y="18" width="50" height="8" rx="4" fill="#FFD23F" stroke="#1F2430" strokeWidth="3" />
          <circle cx="30" cy="70" r="10" fill="#FF8C32" stroke="#1F2430" strokeWidth="3.5" />
          <circle cx="54" cy="70" r="10" fill="#FF8C32" stroke="#1F2430" strokeWidth="3.5" />
          <circle cx="88" cy="70" r="11" fill="#FFD23F" stroke="#1F2430" strokeWidth="3.5" />
        </svg>
      )}
      {kind === "kite" && (
        <svg viewBox="0 0 96 112" width={size * 0.85} height={size} fill="none">
          <path d="M48 6 L84 44 L48 80 L12 44 Z" fill="#8B5CF6" stroke="#1F2430" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M48 6 L84 44 L48 44 Z" fill="#FFD23F" stroke="#1F2430" strokeWidth="2" />
          <path d="M48 44 L12 44 L48 80 Z" fill="#DB4E96" stroke="#1F2430" strokeWidth="2" />
          <path d="M48 6 V80 M12 44 H84" stroke="#1F2430" strokeWidth="2.5" />
          <path d="M48 80 Q36 92 54 98 T48 110" stroke="#1F2430" strokeWidth="3" fill="none" strokeLinecap="round" />
          <polygon points="36,92 48,96 36,100" fill="#FF8C32" />
          <polygon points="60,96 48,100 60,104" fill="#0FA3B1" />
        </svg>
      )}
      {kind === "top" && (
        <svg viewBox="0 0 96 104" width={size * 0.9} height={size} fill="none">
          <rect x="42" y="10" width="12" height="16" rx="4" fill="#FFD23F" stroke="#1F2430" strokeWidth="3" />
          <path d="M16 44 C16 24 80 24 80 44 L48 92 Z" fill="#0FA3B1" stroke="#1F2430" strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M21 44 H75" stroke="#FF8C32" strokeWidth="7" />
          <path d="M29 58 H67" stroke="#FFD23F" strokeWidth="6" />
          <path d="M38 72 H58" stroke="#DB4E96" strokeWidth="5" />
          <circle cx="48" cy="94" r="4" fill="#1F2430" />
        </svg>
      )}
    </div>
  );
}
