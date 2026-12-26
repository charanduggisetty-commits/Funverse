import React from "react";

interface IconProps {
  className?: string;
  size?: number;
}

export function StoryIcon({ className = "", size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <rect x="6" y="9" width="17" height="30" rx="4" fill="#FFF8E7" stroke="#2B2B2B" strokeWidth="2.8" />
      <rect x="25" y="9" width="17" height="30" rx="4" fill="#F2B93B" stroke="#2B2B2B" strokeWidth="2.8" />
      <path d="M11 17h7M11 23h7M11 29h5" stroke="#6F8F6D" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M30 17h7M30 23h7M30 29h5" stroke="#2B2B2B" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function QuizIcon({ className = "", size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <circle cx="24" cy="24" r="18" fill="#FFF8E7" stroke="#2B2B2B" strokeWidth="2.8" />
      <path
        d="M18.5 18.5C18.5 15.2 21 13 24.2 13C27.4 13 29.8 15 29.8 18C29.8 20.5 28.2 21.8 26.2 22.8C24.6 23.6 24 24.7 24 26.8"
        stroke="#6F8F6D"
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <circle cx="24" cy="33" r="2.5" fill="#E8735A" />
    </svg>
  );
}

export function PlayIcon({ className = "", size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <rect x="6" y="14" width="36" height="22" rx="11" fill="#FFF8E7" stroke="#2B2B2B" strokeWidth="2.8" />
      <path d="M16 21v8M12 25h8" stroke="#4F8A5B" strokeWidth="3" strokeLinecap="round" />
      <circle cx="32" cy="22" r="2.5" fill="#E8735A" />
      <circle cx="36" cy="27" r="2.5" fill="#F2B93B" />
    </svg>
  );
}

export function AskIcon({ className = "", size = 40 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
      <path
        d="M8 14C8 10.7 10.7 8 14 8H34C37.3 8 40 10.7 40 14V28C40 31.3 37.3 34 34 34H20L12 40V34H14C10.7 34 8 31.3 8 28V14Z"
        fill="#FFF8E7"
        stroke="#2B2B2B"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <circle cx="18" cy="21" r="2.4" fill="#6F8F6D" />
      <circle cx="24" cy="21" r="2.4" fill="#E8735A" />
      <circle cx="30" cy="21" r="2.4" fill="#4F8A5B" />
    </svg>
  );
}

export function StarIcon({ className = "", size = 22 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 2.5L14.9 8.6L21.5 9.5L16.7 14.1L17.9 20.7L12 17.5L6.1 20.7L7.3 14.1L2.5 9.5L9.1 8.6L12 2.5Z"
        fill="#F2B93B"
        stroke="#2B2B2B"
        strokeWidth="1.8"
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
        fill="#4F8A5B"
        stroke="#2B2B2B"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M9 12.2L11.2 14.4L15.5 9.8" stroke="#FFF8E7" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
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
          <circle cx="16" cy="16" r="12" fill="#FFF8E7" stroke="#2B2B2B" strokeWidth="2" />
          <circle cx="12" cy="12" r="2.2" fill="#E8735A" />
          <circle cx="20" cy="12" r="2.2" fill="#6F8F6D" />
          <circle cx="12" cy="20" r="2.2" fill="#F2B93B" />
          <circle cx="20" cy="20" r="2.2" fill="#4F8A5B" />
        </svg>
      );
    case "music":
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M13 22V9L25 6V19" stroke="#6F8F6D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="10" cy="22" r="3.5" fill="#E8735A" stroke="#2B2B2B" strokeWidth="1.8" />
          <circle cx="22" cy="19" r="3.5" fill="#F2B93B" stroke="#2B2B2B" strokeWidth="1.8" />
        </svg>
      );
    case "heart":
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M16 26C16 26 6 19.6 6 12.2C6 8.5 9 6 12.4 6C14.3 6 15.6 7.1 16 8.2C16.4 7.1 17.7 6 19.6 6C23 6 26 8.5 26 12.2C26 19.6 16 26 16 26Z" fill="#E8735A" stroke="#2B2B2B" strokeWidth="2" />
        </svg>
      );
    case "trophy":
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <path d="M9 6H23V14C23 18 19.9 21 16 21C12.1 21 9 18 9 14V6Z" fill="#F2B93B" stroke="#2B2B2B" strokeWidth="2" />
          <path d="M16 21V26M11 26H21" stroke="#2B2B2B" strokeWidth="2.2" strokeLinecap="round" />
        </svg>
      );
    case "compass":
      return (
        <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="12" fill="#FFF8E7" stroke="#2B2B2B" strokeWidth="2" />
          <path d="M19.5 12.5L17.5 17.5L12.5 19.5L14.5 14.5L19.5 12.5Z" fill="#6F8F6D" stroke="#2B2B2B" strokeWidth="1.5" />
        </svg>
      );
    default:
      return <StarIcon size={size} />;
  }
}
