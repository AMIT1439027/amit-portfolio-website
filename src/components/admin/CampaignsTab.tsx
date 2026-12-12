"use client";

import React, { useState } from "react";
import { Edit2, Plus, Trash2, Upload } from "lucide-react";
import { CampaignMetric, MarketingPlatform } from "@/types/portfolio";
import { formatCurrency } from "@/lib/formatters";
import { inputCls, labelCls } from "./AdminShared";

const PLATFORMS: MarketingPlatform[] = [
  "Amazon Ads",
  "Flipkart Ads",
  "Google Ads",
  "Meta Ads",
  "Meesho Ads",
];

const EMPTY_CAMPAIGN: Omit<CampaignMetric, "id" | "createdAt"> = {
  campaignName: "",
  platform: "Amazon Ads",
  duration: "30 Days",
  month: new Date().toISOString().slice(0, 7),
  adSpend: 0,
  revenue: 0,
  roas: 0,
  acos: 0,
  tacos: 0,
  impressions: 0,
  clicks: 0,
  ctr: 0,
  cpc: 0,
  orders: 0,
  conversionRate: 0,
  currency: "INR",
  notes: "",
  isDemo: false,
};

export function CampaignsTab({
  campaigns,
  onChange,
}: {
  campaigns: CampaignMetric[];
  onChange: (next: CampaignMetric[]) => void;
}) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_CAMPAIGN);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  function startEdit(item: CampaignMetric) {
    setEditingId(item.id);
    setForm({
      campaignName: item.campaignName,
      platform: item.platform,
      duration: item.duration,
      month: item.month,
      adSpend: item.adSpend,
      revenue: item.revenue,
      roas: item.roas,
      acos: item.acos,
      tacos: item.tacos,
      impressions: item.impressions,
      clicks: item.clicks,
      ctr: item.ctr,
      cpc: item.cpc,
      orders: item.orders,
      conversionRate: item.conversionRate,
      currency: item.currency,
      notes: item.notes,
      isDemo: item.isDemo,
    });
  }

  function resetForm() {
    setEditingId(null);
    setForm(EMPTY_CAMPAIGN);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const url = editingId ? `/api/campaigns/${editingId}` : "/api/campaigns";
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(`Error: ${data.error}`);
      } else {
        if (editingId) {
          onChange(campaigns.map((c) => (c.id === editingId ? data : c)));
          setMessage("Campaign updated.");
        } else {
          onChange([...campaigns, data]);
          setMessage("Campaign added to dashboard.");
        }
        resetForm();
      }
    } catch {
      setMessage("Network error saving campaign.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: string) {
    setMessage(null);
    const res = await fetch(`/api/campaigns/${id}`, { method: "DELETE" });
    if (res.ok) {
      onChange(campaigns.filter((c) => c.id !== id));
      if (editingId === id) resetForm();
      setMessage("Campaign deleted.");
    } else {
      setMessage("Error: Failed to delete campaign.");
    }
  }

  async function handleCsvUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setMessage(null);
    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).filter((l) => l.trim());
      if (lines.length < 2) {
        setMessage("CSV needs a header row and at least 1 data row.");
        return;
      }
      const headers = lines[0].split(",").map((h) => h.trim().toLowerCase());
      const createdList: CampaignMetric[] = [];
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(",").map((c) => c.trim());
        const getVal = (key: string) => {
          const idx = headers.indexOf(key.toLowerCase());
          return idx >= 0 ? cols[idx] : "";
        };
        const campaignName = getVal("campaignname") || getVal("campaign") || `Imported Row ${i}`;
        const platformRaw = getVal("platform") || "Amazon Ads";
        const platform = PLATFORMS.includes(platformRaw as MarketingPlatform)
          ? (platformRaw as MarketingPlatform)
          : "Amazon Ads";

        const res = await fetch("/api/campaigns", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            campaignName,
            platform,
            duration: getVal("duration") || "30 Days",
            month: getVal("month") || new Date().toISOString().slice(0, 7),
            adSpend: Number(getVal("adspend") || getVal("spend") || 0),
            revenue: Number(getVal("revenue") || 0),
            roas: Number(getVal("roas") || 0),
            acos: Number(getVal("acos") || 0),
            tacos: Number(getVal("tacos") || 0),
            impressions: Number(getVal("impressions") || 0),
            clicks: Number(getVal("clicks") || 0),
            ctr: Number(getVal("ctr") || 0),
            cpc: Number(getVal("cpc") || 0),
            orders: Number(getVal("orders") || 0),
            conversionRate: Number(getVal("conversionrate") || getVal("cvr") || 0),
            currency: getVal("currency") === "USD" ? "USD" : "INR",
            notes: getVal("notes") || "Imported via CSV report",
            isDemo: false,
          }),
        });
        if (res.ok) {
          createdList.push(await res.json());
        }
      }
      if (createdList.length > 0) {
        onChange([...campaigns, ...createdList]);
        setMessage(`Imported ${createdList.length} verified campaign(s) from CSV.`);
      }
    } catch {
      setMessage("Failed to parse CSV file.");
    } finally {
      e.target.value = "";
    }
  }

  return (
    <div className="space-y-6">
      <div className="glass-card rounded-2xl p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white">
              {editingId ? "Edit Campaign Metrics" : "Add Verified Campaign Report"}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Leave ROAS, ACOS, CTR, CPC, or CVR at 0 to auto-calculate from Spend, Revenue, Impressions, Clicks &amp; Orders.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 rounded-xl border border-cyan-500/35 bg-cyan-500/10 px-3.5 py-2 text-xs font-semibold text-cyan-700 dark:text-cyan-300 cursor-pointer">
            <Upload className="h-3.5 w-3.5" />
            <span>Import CSV Report</span>
            <input type="file" accept=".csv" onChange={handleCsvUpload} className="hidden" />
          </label>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="sm:col-span-2">
              <label className={labelCls}>Campaign Name *</label>
              <input
                required
                className={inputCls}
                value={form.campaignName}
                onChange={(e) => setForm({ ...form, campaignName: e.target.value })}
                placeholder="e.g. Amazon Sponsored Products Q4 Scale"
              />
            </div>
            <div>
              <label className={labelCls}>Platform</label>
              <select
                className={inputCls}
                value={form.platform}
                onChange={(e) =>
                  setForm({ ...form, platform: e.target.value as MarketingPlatform })
                }
              >
                {PLATFORMS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Currency</label>
              <select
                className={inputCls}
                value={form.currency}
                onChange={(e) =>
                  setForm({ ...form, currency: e.target.value as "INR" | "USD" })
                }
              >
                <option value="INR">INR (₹)</option>
                <option value="USD">USD ($)</option>
              </select>
            </div>

            <div>
              <label className={labelCls}>Duration</label>
              <input
                className={inputCls}
                value={form.duration}
                onChange={(e) => setForm({ ...form, duration: e.target.value })}
                placeholder="30 Days"
              />
            </div>
            <div>
              <label className={labelCls}>Month (YYYY-MM)</label>
              <input
                className={inputCls}
                value={form.month}
                onChange={(e) => setForm({ ...form, month: e.target.value })}
                placeholder="2026-12"
              />
            </div>
            <div>
              <label className={labelCls}>Total Ad Spend</label>
              <input
                type="number"
                step="any"
                className={inputCls}
                value={form.adSpend}
                onChange={(e) => setForm({ ...form, adSpend: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className={labelCls}>Revenue Generated</label>
              <input
                type="number"
                step="any"
                className={inputCls}
                value={form.revenue}
                onChange={(e) => setForm({ ...form, revenue: Number(e.target.value) })}
              />
            </div>

            <div>
              <label className={labelCls}>ROAS (auto if 0)</label>
              <input
                type="number"
                step="0.01"
                className={inputCls}
                value={form.roas}
                onChange={(e) => setForm({ ...form, roas: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className={labelCls}>ACOS % (auto if 0)</label>
              <input
                type="number"
                step="0.01"
                className={inputCls}
                value={form.acos}
                onChange={(e) => setForm({ ...form, acos: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className={labelCls}>TACoS %</label>
              <input
                type="number"
                step="0.01"
                className={inputCls}
                value={form.tacos}
                onChange={(e) => setForm({ ...form, tacos: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className={labelCls}>Orders</label>
              <input
                type="number"
                className={inputCls}
                value={form.orders}
                onChange={(e) => setForm({ ...form, orders: Number(e.target.value) })}
              />
            </div>

            <div>
              <label className={labelCls}>Impressions</label>
              <input
                type="number"
                className={inputCls}
                value={form.impressions}
                onChange={(e) =>
                  setForm({ ...form, impressions: Number(e.target.value) })
                }
              />
            </div>
            <div>
              <label className={labelCls}>Clicks</label>
              <input
                type="number"
                className={inputCls}
                value={form.clicks}
                onChange={(e) => setForm({ ...form, clicks: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className={labelCls}>CTR % (auto if 0)</label>
              <input
                type="number"
                step="0.01"
                className={inputCls}
                value={form.ctr}
                onChange={(e) => setForm({ ...form, ctr: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className={labelCls}>CPC (auto if 0)</label>
              <input
                type="number"
                step="0.01"
                className={inputCls}
                value={form.cpc}
                onChange={(e) => setForm({ ...form, cpc: Number(e.target.value) })}
              />
            </div>
            <div>
              <label className={labelCls}>Conv. Rate % (auto if 0)</label>
              <input
                type="number"
                step="0.01"
                className={inputCls}
                value={form.conversionRate}
                onChange={(e) =>
                  setForm({ ...form, conversionRate: Number(e.target.value) })
                }
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Notes</label>
              <input
                className={inputCls}
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
            <div className="flex items-end pb-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isDemo}
                  onChange={(e) => setForm({ ...form, isDemo: e.target.checked })}
                />
                Mark as Demo Data
              </label>
            </div>
          </div>

          {message && (
            <p className="text-xs font-semibold text-blue-600 dark:text-cyan-300">
              {message}
            </p>
          )}

          <div className="flex flex-wrap gap-2">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              {saving ? "Saving..." : editingId ? "Update Campaign" : "Add Campaign"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 cursor-pointer"
              >
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Existing Campaigns List */}
      <div className="glass-card rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200 dark:border-slate-800">
          <h3 className="text-sm font-bold text-slate-900 dark:text-white">
            Stored Campaigns ({campaigns.length})
          </h3>
        </div>
        <div className="divide-y divide-slate-200 dark:divide-slate-800">
          {campaigns.map((c) => (
            <div
              key={c.id}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5"
            >
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-slate-900 dark:text-white">
                    {c.campaignName}
                  </span>
                  <span className="rounded bg-blue-500/10 px-2 py-0.5 text-[10px] font-semibold text-blue-600 dark:text-cyan-300">
                    {c.platform}
                  </span>
                  {c.isDemo && (
                    <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-bold text-amber-600 dark:text-amber-300">
                      DEMO
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                  Spend: {formatCurrency(c.adSpend, c.currency)} &bull; Revenue:{" "}
                  {formatCurrency(c.revenue, c.currency)} &bull; ROAS: {c.roas}x &bull;
                  TACoS: {c.tacos}% &bull; Orders: {c.orders}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => startEdit(c)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-blue-500 cursor-pointer"
                >
                  <Edit2 className="h-3 w-3" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(c.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1.5 text-xs font-medium text-rose-600 dark:text-rose-300 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
