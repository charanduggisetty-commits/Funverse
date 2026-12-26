"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "@/components/AppContext";
import { ShieldIcon } from "@/components/PictureIcons";
import { ToySvg } from "@/components/ToySvgs";

export default function PrivacyPage() {
  const { t } = useApp();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <ShieldIcon size={36} />
          <div>
            <h1 className="text-3xl font-extrabold text-nav">{t.privacy.title}</h1>
            <p className="text-sm font-semibold text-ink/80">{t.privacy.subtitle}</p>
          </div>
        </div>
        <ToySvg kind="top" size={68} />
      </div>

      <div className="cb-card border-2 border-royal/20 bg-white p-6 shadow-sm">
        <ul className="space-y-3">
          {t.privacy.points.map((pt, i) => (
            <li key={i} className="flex items-start gap-3 text-base font-medium text-ink">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-leaf text-xs font-extrabold text-cream">
                ✓
              </span>
              <span>{pt}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="cb-card border-2 border-sunflower bg-sunflower/20 p-5">
        <h2 className="text-lg font-extrabold text-ink">
          {t.privacy.reviewNoticeTitle}
        </h2>
        <p className="mt-1 text-sm font-medium text-ink/85">
          {t.privacy.reviewNoticeBody}
        </p>
      </div>

      <div className="rounded-2xl border-2 border-coral/40 bg-coral/10 p-5">
        <h2 className="text-lg font-extrabold text-coral">
          {t.ask.childlineTitle}
        </h2>
        <p className="mt-1 text-sm font-bold text-ink">{t.ask.childlineText}</p>
      </div>

      <div>
        <Link
          href="/"
          className="cb-btn-burgundy inline-block rounded-full px-5 py-2.5 text-sm font-extrabold"
        >
          ← {t.nav.home}
        </Link>
      </div>
    </div>
  );
}
