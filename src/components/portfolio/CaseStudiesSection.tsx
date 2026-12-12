import React from "react";
import Link from "next/link";
import { ArrowRight, FileBarChart2 } from "lucide-react";
import { CaseStudyItem } from "@/types/portfolio";
import { SectionHeader } from "./SectionHeader";

export function CaseStudiesSection({
  caseStudies,
}: {
  caseStudies: CaseStudyItem[];
}) {
  return (
    <section
      id="case-studies"
      className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 border-t border-slate-200/70 dark:border-slate-800/70"
    >
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <SectionHeader
          badge="Case Studies"
          title="Deep-Dive Growth Case Studies"
          description="Structured 8-part breakdowns covering challenge, initial state, objective, strategy, execution, optimization, results, and learnings."
        />
        <Link
          href="/case-studies"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-cyan-400 hover:underline shrink-0"
        >
          Explore full library
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {caseStudies.length === 0 ? (
        <div className="mt-10 glass-card rounded-2xl p-8 text-center text-sm text-slate-500">
          No case studies published yet.
        </div>
      ) : (
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          {caseStudies.slice(0, 4).map((cs) => (
            <Link
              key={cs.id}
              href={`/case-studies/${cs.slug}`}
              className="group glass-card rounded-2xl p-6 sm:p-7 flex flex-col justify-between gap-5 hover:border-blue-500/50 transition-all"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-blue-500/10 border border-blue-500/20 px-2.5 py-1 text-xs font-semibold text-blue-600 dark:text-cyan-300">
                    <FileBarChart2 className="h-3.5 w-3.5" />
                    {cs.platform}
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {cs.duration}
                    </span>
                    {cs.isDemo && (
                      <span className="rounded bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 text-[10px] font-bold uppercase text-amber-600 dark:text-amber-300">
                        Demo Case Study
                      </span>
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-blue-500 transition-colors">
                    {cs.title}
                  </h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {cs.subtitle}
                  </p>
                </div>

                {cs.metricsHighlight.length > 0 && (
                  <div className="grid grid-cols-3 gap-2.5">
                    {cs.metricsHighlight.map((m, i) => (
                      <div
                        key={i}
                        className="rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/70 p-2.5"
                      >
                        <p className="text-xs font-bold text-slate-900 dark:text-white tabular-nums">
                          {m.value}
                        </p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                          {m.label}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-slate-200/70 dark:border-slate-800 pt-4 text-xs font-semibold text-blue-600 dark:text-cyan-400">
                <span>Read 8-part case study &amp; view screenshots</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
