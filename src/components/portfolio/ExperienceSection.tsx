import React from "react";
import { Briefcase, Calendar, MapPin } from "lucide-react";
import { ExperienceItem } from "@/types/portfolio";
import { SectionHeader } from "./SectionHeader";

export function ExperienceSection({
  experiences,
}: {
  experiences: ExperienceItem[];
}) {
  return (
    <section
      id="experience"
      className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 border-t border-slate-200/70 dark:border-slate-800/70"
    >
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <SectionHeader
          badge="Experience & Journey"
          title="Career Timeline & Proven Execution"
          description="Roles, platforms managed, and measurable outcomes across e-commerce and performance marketing."
        />
      </div>

      {experiences.length === 0 ? (
        <div className="mt-10 glass-card rounded-2xl p-8 text-center text-sm text-slate-500">
          No work experience entries published yet.
        </div>
      ) : (
        <div className="mt-12 relative space-y-8 before:absolute before:left-4 sm:before:left-6 before:top-3 before:bottom-3 before:w-px before:bg-gradient-to-b before:from-blue-500 before:via-cyan-500 before:to-purple-600/40">
          {experiences.map((exp) => (
            <div key={exp.id} className="relative pl-12 sm:pl-16">
              <div className="absolute left-1.5 sm:left-3.5 top-6 flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-r from-blue-600 to-cyan-500 ring-4 ring-[var(--bg-primary)]" />

              <div className="glass-card rounded-2xl p-6 sm:p-7 space-y-5 hover:border-blue-500/40 transition-colors">
                <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4">
                  <div className="flex items-start gap-4">
                    {exp.companyLogoUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={exp.companyLogoUrl}
                        alt={exp.companyName}
                        className="h-12 w-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700"
                      />
                    ) : (
                      <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600/20 to-cyan-500/20 border border-blue-500/30 text-blue-600 dark:text-cyan-300">
                        <Briefcase className="h-5 w-5" />
                      </div>
                    )}
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                          {exp.jobTitle}
                        </h3>
                        {exp.isDemo && (
                          <span className="rounded-md border border-amber-500/40 bg-amber-500/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-600 dark:text-amber-300">
                            Demo Sample
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-semibold text-blue-600 dark:text-cyan-400">
                        {exp.companyName}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 px-2.5 py-1">
                      <Calendar className="h-3.5 w-3.5 text-blue-500" />
                      {exp.duration}
                    </span>
                    {exp.location && (
                      <span className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 px-2.5 py-1">
                        <MapPin className="h-3.5 w-3.5 text-cyan-500" />
                        {exp.location}
                      </span>
                    )}
                  </div>
                </div>

                {exp.performanceMetrics.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {exp.performanceMetrics.map((metric, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 px-3.5 py-2.5"
                      >
                        <p className="text-sm font-bold text-slate-900 dark:text-white tabular-nums">
                          {metric.value}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {metric.label}
                        </p>
                      </div>
                    ))}
                  </div>
                )}

                <div className="grid gap-5 md:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                      Key Responsibilities
                    </p>
                    <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                      {exp.responsibilities.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-blue-500" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                      Key Achievements
                    </p>
                    <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                      {exp.keyAchievements.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-cyan-400" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                {exp.platformsManaged.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Platforms:
                    </span>
                    {exp.platformsManaged.map((platform) => (
                      <span
                        key={platform}
                        className="rounded-md border border-blue-500/20 bg-blue-500/10 px-2.5 py-0.5 text-xs font-medium text-blue-700 dark:text-cyan-300"
                      >
                        {platform}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
