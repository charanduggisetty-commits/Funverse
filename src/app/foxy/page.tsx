"use client";

import React from "react";
import dynamic from "next/dynamic";

const FoxyExperience = dynamic(() => import("@/components/foxy/FoxyExperience"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[calc(100dvh-118px)] min-h-[560px] w-full flex-col items-center justify-center rounded-[2rem] border-4 border-white bg-gradient-to-b from-[#A7E5FF] via-[#DDF4CF] to-[#87C97A] shadow-xl">
      <div className="text-7xl animate-bounce">🦊</div>
      <p className="mt-4 text-lg font-extrabold text-[#365432]">
        Loading Foxy&apos;s sunlit forest...
      </p>
    </div>
  ),
});

export default function FoxyPage() {
  return <FoxyExperience />;
}
