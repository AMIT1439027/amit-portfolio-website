import React from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  AlertTriangle,
  ArrowLeft,
  BarChart,
  CheckCircle2,
  Compass,
  Lightbulb,
  Rocket,
  Settings2,
  Target,
  TrendingUp,
} from "lucide-react";
import { getCaseStudyBySlug, getPortfolioSnapshot } from "@/lib/data-store";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export default async function CaseStudyDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [cs, snapshot] = await Promise.all([
    getCaseStudyBySlug(slug),
    getPortfolioSnapshot(false),
  ]);

  if (!cs) notFound();

  const sections = [
    { number: "01", title: "Business Challenge", body: cs.businessChallenge, icon: AlertTriangle },
    { number: "02", title: "Initial Situation", body: cs.initialSituation, icon: Compass },
    { number: "03", title: "Marketing Objective", body: cs.marketingObjective, icon: Target },
    { number: "04", title: "Strategy Developed", body: cs.strategyDeveloped, icon: TrendingUp },
    { number: "05", title: "Execution Process", body: cs.executionProcess, icon: Rocket },
    { number: "06", title: "Campaign Optimization", body: cs.campaignOptimization, icon: Settings2 },
    { number: "07", title: "Performance Results", body: cs.performanceResults, icon: BarChart },
    { number: "08", title: "Key Learnings", body: cs.keyLearnings, icon: Lightbulb },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-5xl px-4 py-14 sm:px-6 lg:px-8 space-y-10">
        <div className="space-y-4">
          <Link
            href="/case-studies"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-cyan-400 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Case Studies
          </Link>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-lg bg-blue-500/10 border border-blue-500/25 px-3 py-1 text-xs font-semibold text-blue-600 dark:text-cyan-300">
              {cs.platform}
            </span>
            <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-medium text-slate-600 dark:text-slate-300">
              {cs.clientOrBrand}
            </span>
            <span className="rounded-lg bg-slate-100 dark:bg-slate-800 px-3 py-1 text-xs font-medium text-slate-600 dark:text-slate-300">
              {cs.duration}
            </span>
            {cs.isDemo ? (
              <span className="rounded-lg bg-amber-500/15 border border-amber-500/35 px-3 py-1 text-xs font-bold text-amber-700 dark:text-amber-300">
                Demo Illustration — Replace in Admin
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs font-semibold text-emerald-600 dark:text-emerald-300">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Verified Case Study
              </span>
            )}
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            {cs.title}
          </h1>
          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            {cs.subtitle}
          </p>

          {cs.coverImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={cs.coverImage}
              alt={cs.title}
              className="w-full max-h-96 rounded-2xl object-cover border border-slate-200 dark:border-slate-800"
            />
          )}

          {cs.metricsHighlight.length > 0 && (
            <div className="grid gap-4 sm:grid-cols-3 pt-2">
              {cs.metricsHighlight.map((m, idx) => (
                <div key={idx} className="glass-card rounded-2xl p-5">
                  <p className="text-2xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                    {m.value}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {m.label}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* 8-Stage Structured Framework */}
        <div className="grid gap-5 md:grid-cols-2">
          {sections.map((sec) => {
            const Icon = sec.icon;
            return (
              <section key={sec.number} className="glass-card rounded-2xl p-6 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-blue-500/10 text-blue-600 dark:text-cyan-300">
                      <Icon className="h-4 w-4" />
                    </span>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      {sec.title}
                    </h2>
                  </div>
                  <span className="font-mono text-xs font-bold text-slate-400">
                    {sec.number}
                  </span>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-line">
                  {sec.body || "Case study details coming soon."}
                </p>
              </section>
            );
          })}
        </div>

        {/* Supporting Screenshots & Evidence */}
        <section className="glass-card rounded-2xl p-6 sm:p-8 space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              Ad Dashboards, Analytics &amp; Creative Evidence
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Uploaded screenshots from Ad Managers, Marketplace Seller Central, Sales Reports, and Creatives.
            </p>
          </div>

          {cs.supportingAssets.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 dark:border-slate-700 p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              No supporting dashboard or creative screenshots attached to this case study yet.
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {cs.supportingAssets.map((asset, idx) => (
                <a
                  key={idx}
                  href={asset.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={asset.url}
                    alt={asset.caption}
                    className="h-52 w-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="p-3 flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {asset.caption}
                    </p>
                    <span className="rounded bg-blue-500/10 px-2 py-0.5 text-[10px] font-semibold text-blue-600 dark:text-cyan-300">
                      {asset.category}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          )}
        </section>
      </main>
      <Footer profile={snapshot.profile} />
    </div>
  );
}
