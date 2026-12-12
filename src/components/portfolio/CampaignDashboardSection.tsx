"use client";

import React, { useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  ArrowUpDown,
  BarChart3,
  CheckCircle2,
  Filter,
  TrendingUp,
} from "lucide-react";
import { CampaignMetric, MarketingPlatform } from "@/types/portfolio";
import { formatCompactNumber, formatCurrency } from "@/lib/formatters";
import { SectionHeader } from "./SectionHeader";

const PLATFORMS: ("All" | MarketingPlatform)[] = [
  "All",
  "Amazon Ads",
  "Flipkart Ads",
  "Google Ads",
  "Meta Ads",
  "Meesho Ads",
];

const PLATFORM_COLORS: Record<string, string> = {
  "Amazon Ads": "#3B82F6",
  "Flipkart Ads": "#06B6D4",
  "Google Ads": "#8B5CF6",
  "Meta Ads": "#6366F1",
  "Meesho Ads": "#10B981",
};

type SortKey =
  | "adSpend"
  | "revenue"
  | "roas"
  | "acos"
  | "tacos"
  | "orders"
  | "conversionRate";

export function CampaignDashboardSection({
  campaigns,
}: {
  campaigns: CampaignMetric[];
}) {
  const [platformFilter, setPlatformFilter] = useState<"All" | MarketingPlatform>("All");
  const [dataModeFilter, setDataModeFilter] = useState<"all" | "verified">("all");
  const [sortBy, setSortBy] = useState<SortKey>("revenue");
  const [sortDir, setSortDir] = useState<"desc" | "asc">("desc");

  const hasDemoData = campaigns.some((c) => c.isDemo);
  const hasVerifiedData = campaigns.some((c) => !c.isDemo);

  const filtered = useMemo(() => {
    return campaigns
      .filter((c) => (platformFilter === "All" ? true : c.platform === platformFilter))
      .filter((c) => (dataModeFilter === "verified" ? !c.isDemo : true))
      .sort((a, b) => {
        const diff = a[sortBy] - b[sortBy];
        return sortDir === "desc" ? -diff : diff;
      });
  }, [campaigns, platformFilter, dataModeFilter, sortBy, sortDir]);

  const summary = useMemo(() => {
    const spend = filtered.reduce((sum, c) => sum + c.adSpend, 0);
    const revenue = filtered.reduce((sum, c) => sum + c.revenue, 0);
    const orders = filtered.reduce((sum, c) => sum + c.orders, 0);
    const clicks = filtered.reduce((sum, c) => sum + c.clicks, 0);
    const impressions = filtered.reduce((sum, c) => sum + c.impressions, 0);
    const avgTacos =
      filtered.length > 0
        ? filtered.reduce((sum, c) => sum + c.tacos, 0) / filtered.length
        : 0;
    const roas = spend > 0 ? revenue / spend : 0;
    const acos = revenue > 0 ? (spend / revenue) * 100 : 0;
    const ctr = impressions > 0 ? (clicks / impressions) * 100 : 0;
    const cvr = clicks > 0 ? (orders / clicks) * 100 : 0;
    const currency = filtered[0]?.currency || "INR";
    return {
      spend,
      revenue,
      orders,
      clicks,
      impressions,
      roas,
      acos,
      avgTacos,
      ctr,
      cvr,
      currency,
    };
  }, [filtered]);

  const platformSummary = useMemo(() => {
    const map = new Map<
      string,
      { platform: string; adSpend: number; revenue: number; orders: number; roas: number }
    >();
    for (const c of filtered) {
      const existing = map.get(c.platform) || {
        platform: c.platform,
        adSpend: 0,
        revenue: 0,
        orders: 0,
        roas: 0,
      };
      existing.adSpend += c.adSpend;
      existing.revenue += c.revenue;
      existing.orders += c.orders;
      map.set(c.platform, existing);
    }
    return Array.from(map.values()).map((item) => ({
      ...item,
      roas: item.adSpend > 0 ? Number((item.revenue / item.adSpend).toFixed(2)) : 0,
    }));
  }, [filtered]);

  const monthlyTrend = useMemo(() => {
    const map = new Map<
      string,
      { month: string; adSpend: number; revenue: number; roas: number }
    >();
    for (const c of filtered) {
      const existing = map.get(c.month) || {
        month: c.month,
        adSpend: 0,
        revenue: 0,
        roas: 0,
      };
      existing.adSpend += c.adSpend;
      existing.revenue += c.revenue;
      map.set(c.month, existing);
    }
    return Array.from(map.values())
      .sort((a, b) => a.month.localeCompare(b.month))
      .map((item) => ({
        ...item,
        roas: item.adSpend > 0 ? Number((item.revenue / item.adSpend).toFixed(2)) : 0,
      }));
  }, [filtered]);

  function toggleSort(key: SortKey) {
    if (sortBy === key) {
      setSortDir((prev) => (prev === "desc" ? "asc" : "desc"));
    } else {
      setSortBy(key);
      setSortDir("desc");
    }
  }

  return (
    <section
      id="performance"
      className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 border-t border-slate-200/70 dark:border-slate-800/70"
    >
      <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
        <SectionHeader
          badge="Campaign Performance & Marketing Dashboard"
          title="Interactive Multi-Channel Ad Analytics"
          description="Live platform-wise ROAS, ACOS, TACoS, Revenue vs Ad Spend, and monthly scaling trends across Amazon, Flipkart, Google, Meta, and Meesho."
        />
      </div>

      {/* Explicit Demo Data Disclosure Banner */}
      {hasDemoData && (
        <div className="mt-6 rounded-2xl border border-amber-500/35 bg-amber-500/10 p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="flex items-start gap-3">
            <AlertTriangle className="h-5 w-5 text-amber-500 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-amber-800 dark:text-amber-200">
              <span className="font-bold">Demo Data Notice:</span> Sample campaign rows labeled{" "}
              <span className="font-semibold">[DEMO]</span> are illustrative placeholders only—not actual brand results. Verified campaign reports will replace demo figures as live metrics are published.
            </div>
          </div>
          {hasVerifiedData && (
            <button
              type="button"
              onClick={() =>
                setDataModeFilter((prev) => (prev === "all" ? "verified" : "all"))
              }
              className="shrink-0 rounded-xl border border-amber-500/40 bg-white/70 dark:bg-slate-900/70 px-3 py-1.5 text-xs font-semibold text-amber-700 dark:text-amber-300 cursor-pointer"
            >
              {dataModeFilter === "all" ? "Show Verified Only" : "Show All (incl. Demo)"}
            </button>
          )}
        </div>
      )}

      {/* Platform Filter Bar */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
            <Filter className="h-3.5 w-3.5" />
            Platform:
          </span>
          {PLATFORMS.map((platform) => (
            <button
              key={platform}
              type="button"
              onClick={() => setPlatformFilter(platform)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                platformFilter === platform
                  ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md shadow-blue-500/20"
                  : "border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 hover:border-blue-500/40"
              }`}
            >
              {platform}
            </button>
          ))}
        </div>

        <span className="text-xs text-slate-500 dark:text-slate-400">
          Showing {filtered.length} campaign{filtered.length === 1 ? "" : "s"}
        </span>
      </div>

      {/* Top KPI Cards */}
      <div className="mt-6 grid gap-4 grid-cols-2 md:grid-cols-3 lg:grid-cols-6">
        <div className="glass-card rounded-2xl p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Ad Spend
          </p>
          <p className="mt-1.5 text-xl font-bold text-slate-900 dark:text-white tabular-nums">
            {formatCurrency(summary.spend, summary.currency)}
          </p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Revenue Generated
          </p>
          <p className="mt-1.5 text-xl font-bold text-emerald-600 dark:text-emerald-400 tabular-nums">
            {formatCurrency(summary.revenue, summary.currency)}
          </p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Blended ROAS
          </p>
          <p className="mt-1.5 text-xl font-bold text-blue-600 dark:text-cyan-400 tabular-nums">
            {summary.roas.toFixed(2)}x
          </p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            ACOS / Avg TACoS
          </p>
          <p className="mt-1.5 text-xl font-bold text-slate-900 dark:text-white tabular-nums">
            {summary.acos.toFixed(1)}% / {summary.avgTacos.toFixed(1)}%
          </p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Total Orders
          </p>
          <p className="mt-1.5 text-xl font-bold text-slate-900 dark:text-white tabular-nums">
            {summary.orders.toLocaleString("en-IN")}
          </p>
        </div>
        <div className="glass-card rounded-2xl p-4">
          <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            CTR / Conv. Rate
          </p>
          <p className="mt-1.5 text-xl font-bold text-purple-600 dark:text-purple-400 tabular-nums">
            {summary.ctr.toFixed(2)}% / {summary.cvr.toFixed(2)}%
          </p>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-8 glass-card rounded-2xl p-10 text-center text-sm text-slate-500">
          No campaigns match this filter yet.
        </div>
      ) : (
        <>
          {/* Charts Grid */}
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            {/* Revenue vs Ad Spend Bar Chart */}
            <div className="glass-card rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <BarChart3 className="h-4 w-4 text-blue-500" />
                    Revenue vs Ad Spend by Platform
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Platform-wise spend efficiency comparison
                  </p>
                </div>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={platformSummary} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                    <XAxis dataKey="platform" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <YAxis
                      tick={{ fontSize: 11, fill: "#94a3b8" }}
                      tickFormatter={(val) => formatCompactNumber(Number(val))}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        border: "1px solid rgba(148,163,184,0.25)",
                        borderRadius: "12px",
                        color: "#f8fafc",
                        fontSize: "12px",
                      }}
                      formatter={(value) =>
                        formatCurrency(Number(value ?? 0), summary.currency)
                      }
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Bar dataKey="adSpend" name="Ad Spend" fill="#3B82F6" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="revenue" name="Revenue" fill="#06B6D4" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* ROAS Comparison Chart */}
            <div className="glass-card rounded-2xl p-5 sm:p-6">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-cyan-400" />
                    ROAS Comparison Across Platforms
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Return on Ad Spend multiplier (Revenue / Spend)
                  </p>
                </div>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={platformSummary} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                    <XAxis dataKey="platform" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#94a3b8" }} unit="x" />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        border: "1px solid rgba(148,163,184,0.25)",
                        borderRadius: "12px",
                        color: "#f8fafc",
                        fontSize: "12px",
                      }}
                      formatter={(value) => `${Number(value ?? 0).toFixed(2)}x`}
                    />
                    <Bar dataKey="roas" name="ROAS" radius={[8, 8, 0, 0]}>
                      {platformSummary.map((entry) => (
                        <Cell
                          key={entry.platform}
                          fill={PLATFORM_COLORS[entry.platform] || "#8B5CF6"}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Monthly Performance Trend */}
            <div className="glass-card rounded-2xl p-5 sm:p-6 lg:col-span-2">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Monthly Performance Trend (Spend vs Revenue)
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Chronological scaling curve across recorded months
                  </p>
                </div>
              </div>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyTrend} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.38} />
                        <stop offset="95%" stopColor="#06B6D4" stopOpacity={0.0} />
                      </linearGradient>
                      <linearGradient id="spendGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0.0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.18)" />
                    <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#94a3b8" }} />
                    <YAxis
                      tick={{ fontSize: 11, fill: "#94a3b8" }}
                      tickFormatter={(val) => formatCompactNumber(Number(val))}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        border: "1px solid rgba(148,163,184,0.25)",
                        borderRadius: "12px",
                        color: "#f8fafc",
                        fontSize: "12px",
                      }}
                      formatter={(value) =>
                        formatCurrency(Number(value ?? 0), summary.currency)
                      }
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      name="Revenue"
                      stroke="#06B6D4"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#revGrad)"
                    />
                    <Area
                      type="monotone"
                      dataKey="adSpend"
                      name="Ad Spend"
                      stroke="#8B5CF6"
                      strokeWidth={2.5}
                      fillOpacity={1}
                      fill="url(#spendGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Campaign-Wise Performance Table */}
          <div className="mt-8 glass-card rounded-2xl overflow-hidden">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-slate-200/80 dark:border-slate-800 px-5 py-4">
              <div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  Campaign-Wise Performance Breakdown
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Click column headers to sort by Spend, Revenue, ROAS, ACOS, TACoS, Orders, or CVR.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200/80 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/70 text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Campaign</th>
                    <th className="px-3 py-3">Platform</th>
                    <th className="px-3 py-3">Duration</th>
                    <th className="px-3 py-3">
                      <button type="button" onClick={() => toggleSort("adSpend")} className="inline-flex items-center gap-1 hover:text-blue-500 cursor-pointer">
                        Spend <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-3 py-3">
                      <button type="button" onClick={() => toggleSort("revenue")} className="inline-flex items-center gap-1 hover:text-blue-500 cursor-pointer">
                        Revenue <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-3 py-3">
                      <button type="button" onClick={() => toggleSort("roas")} className="inline-flex items-center gap-1 hover:text-blue-500 cursor-pointer">
                        ROAS <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-3 py-3">
                      <button type="button" onClick={() => toggleSort("acos")} className="inline-flex items-center gap-1 hover:text-blue-500 cursor-pointer">
                        ACOS <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-3 py-3">
                      <button type="button" onClick={() => toggleSort("tacos")} className="inline-flex items-center gap-1 hover:text-blue-500 cursor-pointer">
                        TACoS <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-3 py-3">Impr.</th>
                    <th className="px-3 py-3">Clicks</th>
                    <th className="px-3 py-3">CTR</th>
                    <th className="px-3 py-3">CPC</th>
                    <th className="px-3 py-3">
                      <button type="button" onClick={() => toggleSort("orders")} className="inline-flex items-center gap-1 hover:text-blue-500 cursor-pointer">
                        Orders <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                    <th className="px-3 py-3">
                      <button type="button" onClick={() => toggleSort("conversionRate")} className="inline-flex items-center gap-1 hover:text-blue-500 cursor-pointer">
                        CVR <ArrowUpDown className="h-3 w-3" />
                      </button>
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200/70 dark:divide-slate-800/80">
                  {filtered.map((c) => (
                    <tr
                      key={c.id}
                      className="hover:bg-slate-50/70 dark:hover:bg-slate-900/40 transition-colors"
                    >
                      <td className="px-4 py-3 font-semibold text-slate-900 dark:text-white min-w-[200px]">
                        <div className="flex items-center gap-2">
                          <span>{c.campaignName}</span>
                          {c.isDemo ? (
                            <span className="shrink-0 rounded bg-amber-500/15 border border-amber-500/30 px-1.5 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-300">
                              DEMO
                            </span>
                          ) : (
                            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500 shrink-0" />
                          )}
                        </div>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap">
                        <span className="rounded-md bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 font-medium text-blue-700 dark:text-cyan-300">
                          {c.platform}
                        </span>
                      </td>
                      <td className="px-3 py-3 whitespace-nowrap text-slate-600 dark:text-slate-300">
                        {c.duration} ({c.month})
                      </td>
                      <td className="px-3 py-3 tabular-nums font-medium text-slate-800 dark:text-slate-200">
                        {formatCurrency(c.adSpend, c.currency)}
                      </td>
                      <td className="px-3 py-3 tabular-nums font-semibold text-emerald-600 dark:text-emerald-400">
                        {formatCurrency(c.revenue, c.currency)}
                      </td>
                      <td className="px-3 py-3 tabular-nums font-bold text-blue-600 dark:text-cyan-400">
                        {c.roas.toFixed(2)}x
                      </td>
                      <td className="px-3 py-3 tabular-nums text-slate-600 dark:text-slate-300">
                        {c.acos.toFixed(1)}%
                      </td>
                      <td className="px-3 py-3 tabular-nums text-slate-600 dark:text-slate-300">
                        {c.tacos.toFixed(1)}%
                      </td>
                      <td className="px-3 py-3 tabular-nums text-slate-600 dark:text-slate-300">
                        {formatCompactNumber(c.impressions)}
                      </td>
                      <td className="px-3 py-3 tabular-nums text-slate-600 dark:text-slate-300">
                        {formatCompactNumber(c.clicks)}
                      </td>
                      <td className="px-3 py-3 tabular-nums text-slate-600 dark:text-slate-300">
                        {c.ctr.toFixed(2)}%
                      </td>
                      <td className="px-3 py-3 tabular-nums text-slate-600 dark:text-slate-300">
                        {formatCurrency(c.cpc, c.currency)}
                      </td>
                      <td className="px-3 py-3 tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                        {c.orders.toLocaleString("en-IN")}
                      </td>
                      <td className="px-3 py-3 tabular-nums text-purple-600 dark:text-purple-400 font-semibold">
                        {c.conversionRate.toFixed(2)}%
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </section>
  );
}
