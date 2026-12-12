"use client";

import React, { useEffect, useRef, useState } from "react";
import { useInView } from "framer-motion";
import {
  Award,
  Briefcase,
  CheckCircle2,
  Megaphone,
  Store,
  TrendingUp,
  Wallet,
  AlertTriangle,
} from "lucide-react";
import { AchievementStat } from "@/types/portfolio";
import { SectionHeader } from "./SectionHeader";

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Briefcase,
  Megaphone,
  Wallet,
  TrendingUp,
  Store,
  Award,
};

function AnimatedCounter({
  value,
  prefix,
  suffix,
}: {
  value: number;
  prefix: string;
  suffix: string;
}) {
  const ref = useRef<HTMLSpanElement | null>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 900;
    const start = performance.now();
    let frame = 0;

    const tick = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(value * eased);
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [inView, value]);

  const isDecimal = !Number.isInteger(value);
  const formatted = isDecimal
    ? display.toFixed(1)
    : Math.round(display).toLocaleString("en-IN");

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
}

export function AchievementsSection({
  achievements,
}: {
  achievements: AchievementStat[];
}) {
  const hasDemo = achievements.some((a) => a.isDemo || !a.verified);

  return (
    <section
      id="achievements"
      className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 border-t border-slate-200/70 dark:border-slate-800/70"
    >
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4">
        <SectionHeader
          badge="Achievements & Impact"
          title="Measurable Growth Footprint"
          description="Editable performance milestones — displaying verified status transparently so no unverified demo figures are presented as real results."
        />
        {hasDemo && (
          <div className="inline-flex items-center gap-2 rounded-xl border border-amber-500/35 bg-amber-500/10 px-3.5 py-2 text-xs font-medium text-amber-700 dark:text-amber-300">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>Illustrative demo placeholders marked below — pending verification</span>
          </div>
        )}
      </div>

      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {achievements.map((stat) => {
          const Icon = ICON_MAP[stat.icon] || TrendingUp;
          return (
            <div
              key={stat.id}
              className="glass-card rounded-2xl p-6 space-y-3 hover:border-blue-500/40 transition-colors"
            >
              <div className="flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600/20 to-cyan-500/20 border border-blue-500/30 text-blue-600 dark:text-cyan-300">
                  <Icon className="h-5 w-5" />
                </div>
                {stat.verified && !stat.isDemo ? (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-300">
                    <CheckCircle2 className="h-3 w-3" />
                    Verified
                  </span>
                ) : (
                  <span className="rounded-full bg-amber-500/15 border border-amber-500/30 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                    Demo Placeholder
                  </span>
                )}
              </div>

              <div className="pt-1">
                <p className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                  <AnimatedCounter
                    value={stat.numericValue}
                    prefix={stat.prefix}
                    suffix={stat.suffix}
                  />
                </p>
                <p className="mt-1 text-sm font-semibold text-slate-700 dark:text-slate-200">
                  {stat.label}
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {stat.subtitle}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
