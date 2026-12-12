import React from "react";
import { Building2, Compass, Layers, Target, UserCheck } from "lucide-react";
import { ProfileData } from "@/types/portfolio";
import { SectionHeader } from "./SectionHeader";

export function AboutSection({ profile }: { profile: ProfileData }) {
  return (
    <section id="about" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
      <SectionHeader
        badge="About Me"
        title="Marketing Strategy Meets Scalable Growth Systems"
        description={profile.tagline}
      />

      <div className="mt-10 grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7 space-y-6">
          <div className="glass-card rounded-2xl p-6 sm:p-7 space-y-4">
            <div className="flex items-center gap-2.5 text-sm font-semibold text-blue-600 dark:text-cyan-300">
              <UserCheck className="h-4 w-4" />
              <span>Professional Introduction</span>
            </div>
            <div className="space-y-3 text-sm sm:text-base text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-line">
              {profile.intro}
            </div>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <div className="glass-card rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-purple-600 dark:text-purple-300">
                <Compass className="h-4 w-4" />
                <span>Career Journey</span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {profile.careerJourney}
              </p>
            </div>

            <div className="glass-card rounded-2xl p-6 space-y-3">
              <div className="flex items-center gap-2 text-sm font-semibold text-cyan-600 dark:text-cyan-300">
                <Target className="h-4 w-4" />
                <span>Marketing Philosophy</span>
              </div>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {profile.marketingPhilosophy}
              </p>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className="glass-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400">
              <Layers className="h-4 w-4" />
              <span>Core Expertise</span>
            </div>
            <ul className="space-y-2.5">
              {profile.coreExpertise.map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2.5 text-sm text-slate-700 dark:text-slate-300"
                >
                  <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-gradient-to-r from-blue-500 to-cyan-400" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="glass-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-emerald-600 dark:text-emerald-400">
              <Building2 className="h-4 w-4" />
              <span>Industries Worked In</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {profile.industries.map((industry) => (
                <span
                  key={industry}
                  className="rounded-lg border border-slate-200 dark:border-slate-700/80 bg-slate-100/80 dark:bg-slate-900/70 px-3 py-1 text-xs font-medium text-slate-700 dark:text-slate-300"
                >
                  {industry}
                </span>
              ))}
            </div>
            <div className="pt-2 border-t border-slate-200/80 dark:border-slate-800">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Professional Goals
              </p>
              <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {profile.professionalGoals}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
