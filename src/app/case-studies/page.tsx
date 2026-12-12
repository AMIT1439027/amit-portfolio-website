import React from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, FileBarChart2 } from "lucide-react";
import { getPortfolioSnapshot } from "@/lib/data-store";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export const metadata = {
  title: "Case Studies | Amit Kumar — E-commerce & Performance Growth",
  description:
    "Detailed 8-part e-commerce and performance marketing case studies with strategy, execution, optimization, and campaign screenshots.",
};

export default async function CaseStudiesPage() {
  const data = await getPortfolioSnapshot(false);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-cyan-400 hover:underline"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Portfolio
        </Link>

        <div className="mt-4 space-y-2 max-w-2xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Marketing Case Studies
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-400">
            End-to-end breakdowns following an 8-stage growth architecture: Challenge, Initial Situation, Objective, Strategy, Execution, Optimization, Results, and Key Learnings.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {data.caseStudies.map((cs) => (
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
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-blue-500 transition-colors">
                    {cs.title}
                  </h2>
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
                        <p className="text-[10px] text-slate-500 dark:text-slate-400">
                          {m.label}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-slate-200/70 dark:border-slate-800 pt-4 text-xs font-semibold text-blue-600 dark:text-cyan-400">
                <span>Open full 8-stage breakdown</span>
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      </main>
      <Footer profile={data.profile} />
    </div>
  );
}
