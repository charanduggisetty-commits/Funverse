"use client";

import React, { useEffect, useState } from "react";

/**
 * Lush sunlit jungle canopy, bushes, swaying vines, and motion-captured friendly animals
 * that gently move left/right and respond subtly to cursor position.
 */
export function JungleBackdrop() {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const nx = (e.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
      const ny = (e.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
      setParallax({ x: nx, y: ny });
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Top Hanging Swaying Vines & Leaves */}
      <svg
        className="absolute left-0 top-0 h-44 w-full opacity-[0.2] animate-sway-leaf"
        viewBox="0 0 1200 180"
        preserveAspectRatio="none"
        fill="none"
        style={{ transform: `translateX(${parallax.x * -8}px)` }}
      >
        <path
          d="M0 0 H1200 V42 Q1120 90 1040 44 Q940 8 860 52 Q760 100 660 48 Q560 12 460 58 Q360 106 240 50 Q140 12 0 64 Z"
          fill="#4E6B47"
        />
        <path d="M95 40 Q105 95 92 145" stroke="#5A7A4E" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="86" cy="90" rx="14" ry="7" transform="rotate(-28 86 90)" fill="#6FA36B" />
        <ellipse cx="104" cy="122" rx="13" ry="6" transform="rotate(24 104 122)" fill="#89BC7F" />
        <path d="M1085 38 Q1070 98 1090 156" stroke="#5A7A4E" strokeWidth="4" strokeLinecap="round" />
        <ellipse cx="1074" cy="94" rx="14" ry="7" transform="rotate(-22 1074 94)" fill="#6FA36B" />
        <ellipse cx="1095" cy="132" rx="13" ry="6" transform="rotate(28 1095 132)" fill="#89BC7F" />
      </svg>

      {/* Left Jungle Tree & Friendly Bushes (cursor parallax) */}
      <svg
        className="absolute -left-8 bottom-0 h-[430px] w-60 opacity-[0.28] transition-transform duration-300"
        viewBox="0 0 220 420"
        fill="none"
        style={{ transform: `translate(${parallax.x * -14}px, ${parallax.y * -6}px)` }}
      >
        <rect x="42" y="130" width="38" height="290" rx="12" fill="#6B472C" />
        <circle cx="58" cy="120" r="68" fill="#244B32" />
        <circle cx="105" cy="148" r="52" fill="#2E6B40" />
        <circle cx="38" cy="162" r="46" fill="#4F8A5B" />
        <circle cx="48" cy="390" r="54" fill="#2E6B40" />
        <circle cx="110" cy="400" r="44" fill="#4F8A5B" />
        <circle cx="155" cy="410" r="32" fill="#6BBF6D" />
      </svg>

      {/* Right Jungle Tree & Ferns (cursor parallax) */}
      <svg
        className="absolute -right-8 bottom-0 h-[440px] w-64 opacity-[0.28] transition-transform duration-300"
        viewBox="0 0 240 440"
        fill="none"
        style={{ transform: `translate(${parallax.x * 14}px, ${parallax.y * -6}px)` }}
      >
        <rect x="148" y="140" width="40" height="300" rx="12" fill="#6B472C" />
        <circle cx="168" cy="120" r="74" fill="#244B32" />
        <circle cx="118" cy="154" r="56" fill="#2E6B40" />
        <circle cx="195" cy="175" r="48" fill="#4F8A5B" />
        <circle cx="185" cy="405" r="58" fill="#2E6B40" />
        <circle cx="122" cy="412" r="46" fill="#4F8A5B" />
        <circle cx="72" cy="422" r="34" fill="#6BBF6D" />
      </svg>

      {/* Motion-Captured Animals Walking / Gliding Left & Right */}
      <div className="absolute bottom-3 left-6 flex items-end gap-5 text-4xl opacity-[0.3] sm:text-5xl">
        <span className="inline-block animate-patrol-lr">🐘</span>
        <span className="inline-block animate-patrol-rl" style={{ animationDelay: "1.2s" }}>🦁</span>
        <span className="inline-block animate-toy-bounce">🦒</span>
        <span className="inline-block animate-patrol-lr" style={{ animationDelay: "0.7s" }}>🐒</span>
        <span className="inline-block animate-patrol-rl" style={{ animationDelay: "2s" }}>🦌</span>
      </div>
      <div className="absolute bottom-3 right-8 flex items-end gap-5 text-4xl opacity-[0.3] sm:text-5xl">
        <span className="inline-block animate-patrol-rl">🐇</span>
        <span className="inline-block animate-patrol-lr" style={{ animationDelay: "1.6s" }}>🐢</span>
        <span className="inline-block animate-toy-bounce">🦊</span>
        <span className="inline-block animate-cloud-drift">🦋</span>
      </div>

      {/* Midground Gliding Butterflies & Leaves */}
      <div
        className="absolute left-[10%] top-[28%] text-3xl opacity-[0.28] animate-patrol-lr transition-transform duration-300"
        style={{ transform: `translate(${parallax.x * 20}px, ${parallax.y * 12}px)` }}
      >
        🦋
      </div>
      <div
        className="absolute right-[12%] top-[36%] text-3xl opacity-[0.24] animate-patrol-rl transition-transform duration-300"
        style={{ transform: `translate(${parallax.x * -18}px, ${parallax.y * 10}px)` }}
      >
        🦉
      </div>
    </div>
  );
}
