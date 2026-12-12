"use client";

import React, { useState } from "react";
import { BarChart3, Cpu, Megaphone, ShoppingBag } from "lucide-react";
import { SkillCategory, SkillItem } from "@/types/portfolio";
import { SectionHeader } from "./SectionHeader";

const CATEGORY_META: {
  key: SkillCategory;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  accent: string;
}[] = [
  { key: "E-commerce", label: "E-commerce", icon: ShoppingBag, accent: "from-blue-600 to-cyan-500" },
  { key: "Marketing", label: "Marketing", icon: Megaphone, accent: "from-purple-600 to-blue-500" },
  { key: "Analytics", label: "Analytics", icon: BarChart3, accent: "from-cyan-500 to-emerald-500" },
  { key: "Technology & AI", label: "Technology & AI", icon: Cpu, accent: "from-violet-600 to-cyan-500" },
];

export function SkillsSection({ skills }: { skills: SkillItem[] }) {
  const [activeCategory, setActiveCategory] = useState<"All" | SkillCategory>("All");

  const visibleCategories =
    activeCategory === "All"
      ? CATEGORY_META
      : CATEGORY_META.filter((c) => c.key === activeCategory);

  return (
    <section
      id="skills"
      className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 border-t border-slate-200/70 dark:border-slate-800/70"
    >
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6">
        <SectionHeader
          badge="Skills & Expertise"
          title="Full-Stack E-commerce, Paid Growth & AI Capabilities"
          description="Operational depth across marketplaces, performance ad platforms, web analytics, and workflow automation."
        />

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCategory("All")}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
              activeCategory === "All"
                ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md shadow-blue-500/20"
                : "border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 hover:border-blue-500/40"
            }`}
          >
            All Categories
          </button>
          {CATEGORY_META.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => setActiveCategory(cat.key)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
                activeCategory === cat.key
                  ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md shadow-blue-500/20"
                  : "border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 hover:border-blue-500/40"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-10 grid gap-6 md:grid-cols-2">
        {visibleCategories.map((cat) => {
          const Icon = cat.icon;
          const catSkills = skills.filter((s) => s.category === cat.key);
          return (
            <div key={cat.key} className="glass-card rounded-2xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${cat.accent} text-white shadow-md`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      {cat.label}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {catSkills.length} specialized capabilities
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-3.5">
                {catSkills.map((skill) => (
                  <div
                    key={skill.id}
                    className="rounded-xl border border-slate-200/70 dark:border-slate-800/80 bg-white/50 dark:bg-slate-900/50 p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-slate-900 dark:text-white">
                        {skill.name}
                      </span>
                      <span className="text-xs font-mono font-semibold text-blue-600 dark:text-cyan-400 tabular-nums">
                        {skill.proficiency}%
                      </span>
                    </div>
                    {skill.description && (
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {skill.description}
                      </p>
                    )}
                    <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
                      <div
                        className={`h-full rounded-full bg-gradient-to-r ${cat.accent}`}
                        style={{ width: `${Math.min(100, Math.max(0, skill.proficiency))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
