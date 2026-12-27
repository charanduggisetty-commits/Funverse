import React from "react";

interface IconProps {
  className?: string;
  size?: number;
}

export type PortalWorldKey =
  | "foxy"
  | "stories"
  | "play"
  | "quizzes"
  | "music"
  | "space"
  | "paint"
  | "tools"
  | "ask"
  | "parents";

/** Custom Sage & Champagne Gold Royal Crest Emblem for Funverse */
export function FunverseCrest({ className = "", size = 44 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="fvChamp" x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#EBD8AE" />
          <stop offset="50%" stopColor="#C5A059" />
          <stop offset="100%" stopColor="#8F6E31" />
        </linearGradient>
        <linearGradient id="fvSage" x1="8" y1="10" x2="56" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3B5347" />
          <stop offset="100%" stopColor="#2C3E35" />
        </linearGradient>
      </defs>
      <path
        d="M32 4L54 13V30C54 44.5 44 54.5 32 60C20 54.5 10 44.5 10 30V13L32 4Z"
        fill="url(#fvSage)"
        stroke="url(#fvChamp)"
        strokeWidth="3"
      />
      <path
        d="M32 9.5L49 16.5V30C49 41.5 41.5 49.5 32 54.2C22.5 49.5 15 41.5 15 30V16.5L32 9.5Z"
        stroke="url(#fvChamp)"
        strokeWidth="1.2"
        strokeOpacity="0.7"
      />
      {/* Miniature gold crown */}
      <path d="M21 25L24.5 16.5L32 21.5L39.5 16.5L43 25H21Z" fill="url(#fvChamp)" />
      {/* Warm Fox Terracotta-Amber emblem */}
      <path
        d="M21 28L25 39L32 45L39 39L43 28L36 33H28L21 28Z"
        fill="#E07A5F"
        stroke="#FAF8F5"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <path d="M27 38L32 44.5L37 38H27Z" fill="#FAF8F5" />
      <circle cx="28.5" cy="34.5" r="1.4" fill="#2C3E35" />
      <circle cx="35.5" cy="34.5" r="1.4" fill="#2C3E35" />
      <circle cx="32" cy="40.5" r="1.7" fill="#2C3E35" />
      {/* Delicate sage leaf sprigs */}
      <path d="M16 42Q13 38 16 34Q19 38 16 42Z" fill="#7C9082" opacity="0.8" />
      <path d="M48 42Q45 38 48 34Q51 38 48 42Z" fill="#7C9082" opacity="0.8" />
    </svg>
  );
}

/** Delicate Sage Botanical Corner Flourish for Porcelain Portal Cards */
export function BotanicalCorner({ className = "" }: { className?: string }) {
  return (
    <svg width="42" height="42" viewBox="0 0 42 42" fill="none" className={className} aria-hidden="true">
      <path d="M2 2C14 2 24 10 28 22" stroke="#C5A059" strokeWidth="1.2" strokeOpacity="0.55" />
      <path d="M2 10Q10 6 14 14Q6 18 2 10Z" fill="#7C9082" fillOpacity="0.22" />
      <path d="M16 3Q22 8 18 16Q12 10 16 3Z" fill="#7C9082" fillOpacity="0.18" />
      <circle cx="28" cy="22" r="2" fill="#C5A059" fillOpacity="0.65" />
    </svg>
  );
}

/** Fine Champagne Gold Botanical Divider */
export function FiligreeDivider({ className = "" }: { className?: string }) {
  return (
    <div className={`flex items-center justify-center gap-3 ${className}`} aria-hidden="true">
      <span className="h-px flex-1 max-w-[160px] bg-gradient-to-r from-transparent to-[#C5A059]/75" />
      <svg width="36" height="18" viewBox="0 0 36 18" fill="none">
        <path d="M18 2L21 9L18 16L15 9L18 2Z" fill="#C5A059" />
        <path d="M3 9Q9 3 14 9Q9 15 3 9Z" stroke="#7C9082" strokeWidth="1.3" fill="#EFF3F0" />
        <path d="M33 9Q27 3 22 9Q27 15 33 9Z" stroke="#7C9082" strokeWidth="1.3" fill="#EFF3F0" />
      </svg>
      <span className="h-px flex-1 max-w-[160px] bg-gradient-to-l from-transparent to-[#C5A059]/75" />
    </div>
  );
}

/** Embossed Brushed Champagne Gold Wax Seal */
export function WaxSealIcon({ size = 48, className = "" }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 56 56" fill="none" className={className} aria-hidden="true">
      <defs>
        <radialGradient id="waxChamp" cx="35%" cy="28%" r="72%">
          <stop offset="0%" stopColor="#F5E8C8" />
          <stop offset="52%" stopColor="#C5A059" />
          <stop offset="100%" stopColor="#85652C" />
        </radialGradient>
      </defs>
      <path
        d="M28 4C32 4 36 6 39 8C43 9 48 12 49 17C52 21 53 27 51 32C52 37 49 43 44 45C41 49 35 52 30 51C25 53 19 52 15 48C10 46 6 41 6 35C3 31 3 25 6 20C6 14 11 10 16 9C20 5 24 4 28 4Z"
        fill="url(#waxChamp)"
        stroke="#6B501E"
        strokeWidth="1.4"
      />
      <circle cx="28" cy="28" r="16" stroke="#FAF8F5" strokeWidth="1.2" strokeOpacity="0.85" />
      <circle cx="28" cy="28" r="12.5" stroke="#6B501E" strokeWidth="0.9" strokeDasharray="2 2.4" />
      <path d="M21 27L23.5 21L28 24.5L32.5 21L35 27H21Z" fill="#FAF8F5" opacity="0.92" />
      <path d="M22 30.5H34L32.5 34H23.5L22 30.5Z" fill="#6B501E" opacity="0.45" />
    </svg>
  );
}

/** Custom Botanical & Champagne Gold SVG Emblems for all 10 worlds */
export function PortalEmblem({ world, size = 56, className = "" }: { world: PortalWorldKey; size?: number; className?: string }) {
  switch (world) {
    case "foxy":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#EFF3F0" stroke="#C5A059" strokeWidth="2.2" />
          <path d="M16 14L27 24L18 32L16 14Z" fill="#E07A5F" stroke="#2C3E35" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M48 14L37 24L46 32L48 14Z" fill="#E07A5F" stroke="#2C3E35" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M18 17L23 23L19 27Z" fill="#FAF8F5" />
          <path d="M46 17L41 23L45 27Z" fill="#FAF8F5" />
          <path d="M15 32C15 24 22 20 32 20C42 20 49 24 49 32C49 41 39 48 32 51C25 48 15 41 15 32Z" fill="#E07A5F" stroke="#2C3E35" strokeWidth="1.8" />
          <path d="M15 33C20 35 26 39 32 51C22 47 16 40 15 33Z" fill="#FAF8F5" />
          <path d="M49 33C44 35 38 39 32 51C42 47 48 40 49 33Z" fill="#FAF8F5" />
          <circle cx="25" cy="32" r="2.6" fill="#2C3E35" />
          <circle cx="39" cy="32" r="2.6" fill="#2C3E35" />
          <ellipse cx="32" cy="40" rx="3.8" ry="2.6" fill="#2C3E35" />
          <path d="M27 17L29 12L32 15L35 12L37 17H27Z" fill="#C5A059" />
        </svg>
      );
    case "stories":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#FAF8F5" stroke="#C5A059" strokeWidth="2.2" />
          <path d="M12 20C18 16 26 16 32 21C38 16 46 16 52 20V44C46 40 38 40 32 45C26 40 18 40 12 44V20Z" fill="#FFFFFF" stroke="#2C3E35" strokeWidth="2" strokeLinejoin="round" />
          <path d="M32 21V45" stroke="#C5A059" strokeWidth="2.2" />
          <path d="M18 26H27M18 32H26M37 26H46M37 32H45" stroke="#7C9082" strokeWidth="2" strokeLinecap="round" />
          <path d="M32 10L33.8 14L38 15.8L33.8 17.5L32 21.5L30.2 17.5L26 15.8L30.2 14L32 10Z" fill="#C5A059" />
        </svg>
      );
    case "play":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#EFF3F0" stroke="#C5A059" strokeWidth="2.2" />
          <rect x="12" y="21" width="40" height="24" rx="12" fill="#2C3E35" stroke="#C5A059" strokeWidth="1.8" />
          <path d="M23 28V38M18 33H28" stroke="#FAF8F5" strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="40" cy="30" r="2.6" fill="#E07A5F" />
          <circle cx="45" cy="35" r="2.6" fill="#C5A059" />
          <circle cx="36" cy="36" r="2.2" fill="#7C9082" />
        </svg>
      );
    case "quizzes":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#FAF8F5" stroke="#C5A059" strokeWidth="2.2" />
          <path d="M20 16H44V28C44 36 38.6 41 32 41C25.4 41 20 36 20 28V16Z" fill="#C5A059" stroke="#2C3E35" strokeWidth="1.8" />
          <path d="M32 41V48M24 48H40" stroke="#2C3E35" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M32 21L34.3 26L39.5 26.6L35.6 30.2L36.7 35.3L32 32.6L27.3 35.3L28.4 30.2L24.5 26.6L29.7 26L32 21Z" fill="#2C3E35" />
        </svg>
      );
    case "music":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#F6F1E4" stroke="#C5A059" strokeWidth="2.2" />
          <path d="M25 40V19L45 14V36" stroke="#2C3E35" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="20" cy="41" r="5.8" fill="#E07A5F" stroke="#2C3E35" strokeWidth="1.8" />
          <circle cx="40" cy="37" r="5.8" fill="#7C9082" stroke="#2C3E35" strokeWidth="1.8" />
          <path d="M25 24L45 19" stroke="#C5A059" strokeWidth="2" />
        </svg>
      );
    case "space":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#2C3E35" stroke="#C5A059" strokeWidth="2.2" />
          <ellipse cx="32" cy="34" rx="21" ry="6.5" transform="rotate(-16 32 34)" stroke="#EBD8AE" strokeWidth="2.4" />
          <circle cx="32" cy="34" r="10.5" fill="#C5A059" stroke="#FAF8F5" strokeWidth="1.5" />
          <circle cx="17" cy="19" r="2" fill="#FAF8F5" />
          <circle cx="48" cy="17" r="2.2" fill="#EBD8AE" />
          <circle cx="46" cy="46" r="1.4" fill="#FAF8F5" />
        </svg>
      );
    case "paint":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#FAF8F5" stroke="#C5A059" strokeWidth="2.2" />
          <path d="M32 14C20 14 12 22 12 32C12 42 20 50 30 50C33 50 35 48 35 45C35 43.2 33.8 41.8 33.8 40.2C33.8 38.4 35.4 37 37.5 37H42C47.5 37 52 33 52 28C52 20 43 14 32 14Z" fill="#FFFFFF" stroke="#2C3E35" strokeWidth="2" />
          <circle cx="24" cy="24" r="3.4" fill="#E07A5F" />
          <circle cx="35" cy="22" r="3.4" fill="#C5A059" />
          <circle cx="43" cy="28" r="3.4" fill="#7C9082" />
          <circle cx="22" cy="36" r="3.4" fill="#2C3E35" />
        </svg>
      );
    case "tools":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#EFF3F0" stroke="#C5A059" strokeWidth="2.2" />
          <rect x="18" y="14" width="28" height="36" rx="5" fill="#2C3E35" stroke="#C5A059" strokeWidth="1.8" />
          <rect x="22" y="18" width="20" height="9" rx="2" fill="#E3ECE5" />
          <circle cx="25" cy="33" r="2.1" fill="#FAF8F5" />
          <circle cx="32" cy="33" r="2.1" fill="#FAF8F5" />
          <circle cx="39" cy="33" r="2.1" fill="#C5A059" />
          <circle cx="25" cy="40" r="2.1" fill="#FAF8F5" />
          <circle cx="32" cy="40" r="2.1" fill="#FAF8F5" />
          <rect x="37" y="38" width="4.4" height="8" rx="2" fill="#E07A5F" />
        </svg>
      );
    case "ask":
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#EFF3F0" stroke="#C5A059" strokeWidth="2.2" />
          <path d="M14 20C14 16.7 16.7 14 20 14H44C47.3 14 50 16.7 50 20V36C50 39.3 47.3 42 44 42H28L18 50V42H20C16.7 42 14 39.3 14 36V20Z" fill="#FFFFFF" stroke="#2C3E35" strokeWidth="2" strokeLinejoin="round" />
          <path d="M32 21L33.8 25L38 26.8L33.8 28.5L32 32.5L30.2 28.5L26 26.8L30.2 25L32 21Z" fill="#C5A059" />
          <circle cx="22" cy="34" r="2" fill="#2C3E35" />
          <circle cx="32" cy="34" r="2" fill="#7C9082" />
          <circle cx="42" cy="34" r="2" fill="#E07A5F" />
        </svg>
      );
    case "parents":
    default:
      return (
        <svg width={size} height={size} viewBox="0 0 64 64" fill="none" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="28" fill="#FAF8F5" stroke="#C5A059" strokeWidth="2.2" />
          <path d="M32 13L47 19V31C47 41.5 40 48.2 32 52C24 48.2 17 41.5 17 31V19L32 13Z" fill="#2C3E35" stroke="#C5A059" strokeWidth="2" strokeLinejoin="round" />
          <path d="M25 32L30 37L40 26" stroke="#FAF8F5" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}

export function StoryIcon({ className = "", size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <rect x="6" y="9" width="17" height="30" rx="4" fill="#FAF8F5" stroke="#2C3E35" strokeWidth="2.4" />
      <rect x="25" y="9" width="17" height="30" rx="4" fill="#C5A059" stroke="#2C3E35" strokeWidth="2.4" />
      <path d="M11 17h7M11 23h7M11 29h5" stroke="#7C9082" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M30 17h7M30 23h7M30 29h5" stroke="#2C3E35" strokeWidth="2.2" strokeLinecap="round" />
    </svg>
  );
}

export function QuizIcon({ className = "", size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="18" fill="#FAF8F5" stroke="#2C3E35" strokeWidth="2.4" />
      <path
        d="M18.5 18.5C18.5 15.2 21 13 24.2 13C27.4 13 29.8 15 29.8 18C29.8 20.5 28.2 21.8 26.2 22.8C24.6 23.6 24 24.7 24 26.8"
        stroke="#7C9082"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <circle cx="24" cy="33" r="2.5" fill="#C5A059" />
    </svg>
  );
}

export function PlayIcon({ className = "", size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <rect x="6" y="14" width="36" height="22" rx="11" fill="#FAF8F5" stroke="#2C3E35" strokeWidth="2.4" />
      <path d="M16 21v8M12 25h8" stroke="#7C9082" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="32" cy="22" r="2.5" fill="#E07A5F" />
      <circle cx="36" cy="27" r="2.5" fill="#C5A059" />
    </svg>
  );
}

export function AskIcon({ className = "", size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M8 14C8 10.7 10.7 8 14 8H34C37.3 8 40 10.7 40 14V28C40 31.3 37.3 34 34 34H20L12 40V34H14C10.7 34 8 31.3 8 28V14Z"
        fill="#FAF8F5"
        stroke="#2C3E35"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="21" r="2.3" fill="#7C9082" />
      <circle cx="24" cy="21" r="2.3" fill="#C5A059" />
      <circle cx="30" cy="21" r="2.3" fill="#E07A5F" />
    </svg>
  );
}

export function StarIcon({ className = "", size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 2.5L14.9 8.6L21.5 9.5L16.7 14.1L17.9 20.7L12 17.5L6.1 20.7L7.3 14.1L2.5 9.5L9.1 8.6L12 2.5Z"
        fill="#C5A059"
        stroke="#2C3E35"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function ShieldIcon({ className = "", size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 3L4.5 6.2V11.8C4.5 16.5 7.7 20.2 12 21.5C16.3 20.2 19.5 16.5 19.5 11.8V6.2L12 3Z"
        fill="#7C9082"
        stroke="#C5A059"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M9 12.2L11.2 14.4L15.5 9.8" stroke="#FAF8F5" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function BadgeGlyph({ icon, size = 28 }: { icon: string; size?: number }) {
  switch (icon) {
    case "book":
      return <StoryIcon size={size} />;
    case "brain":
      return <QuizIcon size={size} />;
    case "palette":
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="12" fill="#FAF8F5" stroke="#2C3E35" strokeWidth="2" />
          <circle cx="12" cy="12" r="2.2" fill="#E07A5F" />
          <circle cx="20" cy="12" r="2.2" fill="#7C9082" />
          <circle cx="12" cy="20" r="2.2" fill="#C5A059" />
          <circle cx="20" cy="20" r="2.2" fill="#2C3E35" />
        </svg>
      );
    case "music":
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M13 22V9L25 6V19" stroke="#2C3E35" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="10" cy="22" r="3.5" fill="#E07A5F" stroke="#2C3E35" strokeWidth="1.5" />
          <circle cx="22" cy="19" r="3.5" fill="#C5A059" stroke="#2C3E35" strokeWidth="1.5" />
        </svg>
      );
    case "heart":
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M16 26C16 26 6 19.6 6 12.2C6 8.5 9 6 12.4 6C14.3 6 15.6 7.1 16 8.2C16.4 7.1 17.7 6 19.6 6C23 6 26 8.5 26 12.2C26 19.6 16 26 16 26Z" fill="#E07A5F" stroke="#2C3E35" strokeWidth="1.8" />
        </svg>
      );
    case "trophy":
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M9 6H23V14C23 18 19.9 21 16 21C12.1 21 9 18 9 14V6Z" fill="#C5A059" stroke="#2C3E35" strokeWidth="1.8" />
          <path d="M16 21V26M11 26H21" stroke="#2C3E35" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case "compass":
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="12" fill="#FAF8F5" stroke="#2C3E35" strokeWidth="2" />
          <path d="M19.5 12.5L17.5 17.5L12.5 19.5L14.5 14.5L19.5 12.5Z" fill="#7C9082" stroke="#2C3E35" strokeWidth="1.4" />
        </svg>
      );
    default:
      return <StarIcon size={size} />;
  }
}
