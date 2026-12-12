"use client";

import React, { useState } from "react";
import { Edit2, Plus, Trash2 } from "lucide-react";
import {
  CaseStudyAsset,
  CaseStudyItem,
  ProjectCategory,
  ProjectItem,
} from "@/types/portfolio";
import { FileUploadButton, inputCls, labelCls } from "./AdminShared";

const PROJECT_CATEGORIES: ProjectCategory[] = [
  "E-commerce Growth",
  "Performance Marketing",
  "Marketplace Management",
  "Shopify Projects",
  "Marketing Automation",
  "Brand Campaigns",
  "Analytics & Reporting",
];

export function ProjectsCasesTab({
  projects,
  caseStudies,
  onProjectsChange,
  onCaseStudiesChange,
}: {
  projects: ProjectItem[];
  caseStudies: CaseStudyItem[];
  onProjectsChange: (next: ProjectItem[]) => void;
  onCaseStudiesChange: (next: CaseStudyItem[]) => void;
}) {
  // ---------------- PROJECTS ----------------
  const [projEditId, setProjEditId] = useState<string | null>(null);
  const [projTitle, setProjTitle] = useState("");
  const [projCategory, setProjCategory] = useState<ProjectCategory>("E-commerce Growth");
  const [projDesc, setProjDesc] = useState("");
  const [projCover, setProjCover] = useState("");
  const [projObjective, setProjObjective] = useState("");
  const [projStrategy, setProjStrategy] = useState("");
  const [projExecution, setProjExecution] = useState("");
  const [projTools, setProjTools] = useState("");
  const [projResults, setProjResults] = useState("");
  const [projLearnings, setProjLearnings] = useState("");
  const [projFeatured, setProjFeatured] = useState(true);
  const [projIsDemo, setProjIsDemo] = useState(false);
  const [projMedia, setProjMedia] = useState<ProjectItem["supportingMedia"]>([]);
  const [projNotice, setProjNotice] = useState<string | null>(null);

  function loadProject(p: ProjectItem) {
    setProjEditId(p.id);
    setProjTitle(p.title);
    setProjCategory(p.category);
    setProjDesc(p.description);
    setProjCover(p.coverImage);
    setProjObjective(p.objective);
    setProjStrategy(p.strategy);
    setProjExecution(p.execution);
    setProjTools(p.toolsUsed.join(", "));
    setProjResults(p.results);
    setProjLearnings(p.keyLearnings);
    setProjFeatured(p.featured);
    setProjIsDemo(p.isDemo);
    setProjMedia(p.supportingMedia);
  }

  function resetProject() {
    setProjEditId(null);
    setProjTitle("");
    setProjCategory("E-commerce Growth");
    setProjDesc("");
    setProjCover("");
    setProjObjective("");
    setProjStrategy("");
    setProjExecution("");
    setProjTools("");
    setProjResults("");
    setProjLearnings("");
    setProjFeatured(true);
    setProjIsDemo(false);
    setProjMedia([]);
  }

  async function saveProject(e: React.FormEvent) {
    e.preventDefault();
    setProjNotice(null);
    const payload = {
      title: projTitle,
      category: projCategory,
      description: projDesc,
      coverImage: projCover,
      objective: projObjective,
      strategy: projStrategy,
      execution: projExecution,
      toolsUsed: projTools
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      results: projResults,
      keyLearnings: projLearnings,
      supportingMedia: projMedia,
      featured: projFeatured,
      isDemo: projIsDemo,
    };

    const url = projEditId ? `/api/projects/${projEditId}` : "/api/projects";
    const method = projEditId ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setProjNotice(`Error: ${data.error}`);
      return;
    }
    if (projEditId) {
      onProjectsChange(projects.map((p) => (p.id === projEditId ? data : p)));
      setProjNotice("Project updated.");
    } else {
      onProjectsChange([data, ...projects]);
      setProjNotice("Project created.");
    }
    resetProject();
  }

  async function removeProject(id: string) {
    setProjNotice(null);
    const res = await fetch(`/api/projects/${id}`, { method: "DELETE" });
    if (res.ok) {
      onProjectsChange(projects.filter((p) => p.id !== id));
      if (projEditId === id) resetProject();
      setProjNotice("Project deleted.");
    } else {
      setProjNotice("Error: Failed to delete project.");
    }
  }

  // ---------------- CASE STUDIES ----------------
  const [csEditId, setCsEditId] = useState<string | null>(null);
  const [csTitle, setCsTitle] = useState("");
  const [csSubtitle, setCsSubtitle] = useState("");
  const [csClient, setCsClient] = useState("");
  const [csPlatform, setCsPlatform] = useState("");
  const [csDuration, setCsDuration] = useState("");
  const [csCover, setCsCover] = useState("");
  const [csChallenge, setCsChallenge] = useState("");
  const [csSituation, setCsSituation] = useState("");
  const [csObjective, setCsObjective] = useState("");
  const [csStrategy, setCsStrategy] = useState("");
  const [csExecution, setCsExecution] = useState("");
  const [csOptimization, setCsOptimization] = useState("");
  const [csResults, setCsResults] = useState("");
  const [csLearnings, setCsLearnings] = useState("");
  const [csHighlightsText, setCsHighlightsText] = useState("");
  const [csAssets, setCsAssets] = useState<CaseStudyAsset[]>([]);
  const [csAssetCategory, setCsAssetCategory] =
    useState<CaseStudyAsset["category"]>("Ad Dashboard");
  const [csIsDemo, setCsIsDemo] = useState(false);
  const [csNotice, setCsNotice] = useState<string | null>(null);

  function loadCaseStudy(cs: CaseStudyItem) {
    setCsEditId(cs.id);
    setCsTitle(cs.title);
    setCsSubtitle(cs.subtitle);
    setCsClient(cs.clientOrBrand);
    setCsPlatform(cs.platform);
    setCsDuration(cs.duration);
    setCsCover(cs.coverImage);
    setCsChallenge(cs.businessChallenge);
    setCsSituation(cs.initialSituation);
    setCsObjective(cs.marketingObjective);
    setCsStrategy(cs.strategyDeveloped);
    setCsExecution(cs.executionProcess);
    setCsOptimization(cs.campaignOptimization);
    setCsResults(cs.performanceResults);
    setCsLearnings(cs.keyLearnings);
    setCsHighlightsText(
      cs.metricsHighlight.map((m) => `${m.label}: ${m.value}`).join("\n")
    );
    setCsAssets(cs.supportingAssets);
    setCsIsDemo(cs.isDemo);
  }

  function resetCaseStudy() {
    setCsEditId(null);
    setCsTitle("");
    setCsSubtitle("");
    setCsClient("");
    setCsPlatform("");
    setCsDuration("");
    setCsCover("");
    setCsChallenge("");
    setCsSituation("");
    setCsObjective("");
    setCsStrategy("");
    setCsExecution("");
    setCsOptimization("");
    setCsResults("");
    setCsLearnings("");
    setCsHighlightsText("");
    setCsAssets([]);
    setCsIsDemo(false);
  }

  async function saveCaseStudy(e: React.FormEvent) {
    e.preventDefault();
    setCsNotice(null);
    const metricsHighlight = csHighlightsText
      .split("\n")
      .map((line) => {
        const [label, ...rest] = line.split(":");
        if (!label || rest.length === 0) return null;
        return { label: label.trim(), value: rest.join(":").trim() };
      })
      .filter(Boolean);

    const payload = {
      title: csTitle,
      subtitle: csSubtitle,
      clientOrBrand: csClient,
      platform: csPlatform,
      duration: csDuration,
      coverImage: csCover,
      businessChallenge: csChallenge,
      initialSituation: csSituation,
      marketingObjective: csObjective,
      strategyDeveloped: csStrategy,
      executionProcess: csExecution,
      campaignOptimization: csOptimization,
      performanceResults: csResults,
      keyLearnings: csLearnings,
      metricsHighlight,
      supportingAssets: csAssets,
      isDemo: csIsDemo,
    };

    const url = csEditId ? `/api/case-studies/${csEditId}` : "/api/case-studies";
    const method = csEditId ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setCsNotice(`Error: ${data.error}`);
      return;
    }
    if (csEditId) {
      onCaseStudiesChange(caseStudies.map((c) => (c.id === csEditId ? data : c)));
      setCsNotice("Case study updated.");
    } else {
      onCaseStudiesChange([data, ...caseStudies]);
      setCsNotice("Case study published.");
    }
    resetCaseStudy();
  }

  async function removeCaseStudy(id: string) {
    setCsNotice(null);
    const res = await fetch(`/api/case-studies/${id}`, { method: "DELETE" });
    if (res.ok) {
      onCaseStudiesChange(caseStudies.filter((c) => c.id !== id));
      if (csEditId === id) resetCaseStudy();
      setCsNotice("Case study deleted.");
    } else {
      setCsNotice("Error: Failed to delete case study.");
    }
  }

  return (
    <div className="space-y-10">
      {/* PROJECTS CRUD */}
      <div className="glass-card rounded-2xl p-6 space-y-5">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {projEditId ? "Edit Project" : "Add Project"}
        </h2>

        <form onSubmit={saveProject} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Project Title *</label>
              <input
                required
                className={inputCls}
                value={projTitle}
                onChange={(e) => setProjTitle(e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>Category</label>
              <select
                className={inputCls}
                value={projCategory}
                onChange={(e) => setProjCategory(e.target.value as ProjectCategory)}
              >
                {PROJECT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Description *</label>
              <textarea
                required
                rows={2}
                className={inputCls}
                value={projDesc}
                onChange={(e) => setProjDesc(e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>Cover Image URL</label>
              <input
                className={inputCls}
                value={projCover}
                onChange={(e) => setProjCover(e.target.value)}
              />
              <div className="mt-2">
                <FileUploadButton
                  folder="projects"
                  accept="image/*"
                  label="Upload Cover Image"
                  onUploaded={(url) => setProjCover(url)}
                />
              </div>
            </div>
            <div>
              <label className={labelCls}>Tools Used (comma-separated)</label>
              <input
                className={inputCls}
                value={projTools}
                onChange={(e) => setProjTools(e.target.value)}
                placeholder="Shopify, Meta Ads, GA4, Looker Studio"
              />
              <div className="mt-2 flex items-center gap-4">
                <FileUploadButton
                  folder="projects"
                  accept="image/*,.pdf,.xlsx,.csv"
                  label="Attach Screenshot / File"
                  onUploaded={(url, fileName) =>
                    setProjMedia((prev) => [
                      ...prev,
                      {
                        title: fileName,
                        url,
                        type: /\.(png|jpg|jpeg|webp|gif|svg)$/i.test(fileName)
                          ? "image"
                          : "file",
                      },
                    ])
                  }
                />
                <span className="text-xs text-slate-500">
                  {projMedia.length} attached
                </span>
              </div>
              {projMedia.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {projMedia.map((m, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-2 py-1 text-[11px]">
                      <span className="truncate max-w-[140px]">{m.title}</span>
                      <button
                        type="button"
                        onClick={() => setProjMedia((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-rose-500 font-bold cursor-pointer"
                      >
                        &times;
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className={labelCls}>Objective</label>
              <textarea
                rows={2}
                className={inputCls}
                value={projObjective}
                onChange={(e) => setProjObjective(e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>Strategy</label>
              <textarea
                rows={2}
                className={inputCls}
                value={projStrategy}
                onChange={(e) => setProjStrategy(e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>Execution</label>
              <textarea
                rows={2}
                className={inputCls}
                value={projExecution}
                onChange={(e) => setProjExecution(e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>Results</label>
              <textarea
                rows={2}
                className={inputCls}
                value={projResults}
                onChange={(e) => setProjResults(e.target.value)}
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Key Learnings</label>
              <input
                className={inputCls}
                value={projLearnings}
                onChange={(e) => setProjLearnings(e.target.value)}
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-5 text-xs font-semibold text-slate-700 dark:text-slate-200">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={projFeatured}
                onChange={(e) => setProjFeatured(e.target.checked)}
              />
              Featured Project
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={projIsDemo}
                onChange={(e) => setProjIsDemo(e.target.checked)}
              />
              Mark as Demo Data
            </label>
          </div>

          {projNotice && (
            <p className="text-xs font-semibold text-blue-600 dark:text-cyan-300">
              {projNotice}
            </p>
          )}

          <div className="flex gap-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              {projEditId ? "Update Project" : "Save Project"}
            </button>
            {projEditId && (
              <button
                type="button"
                onClick={resetProject}
                className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
          {projects.map((p) => (
            <div key={p.id} className="flex items-center justify-between py-2.5 gap-3">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {p.title}{" "}
                  {p.isDemo && (
                    <span className="ml-1 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-600">
                      DEMO
                    </span>
                  )}
                </p>
                <p className="text-xs text-slate-500">{p.category}</p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => loadProject(p)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs cursor-pointer"
                >
                  <Edit2 className="h-3 w-3" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => removeProject(p.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs text-rose-500 cursor-pointer"
                >
                  <Trash2 className="h-3 w-3" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* CASE STUDIES CRUD */}
      <div className="glass-card rounded-2xl p-6 space-y-5">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {csEditId ? "Edit 8-Stage Case Study" : "Add 8-Stage Case Study"}
        </h2>

        <form onSubmit={saveCaseStudy} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Title *</label>
              <input
                required
                className={inputCls}
                value={csTitle}
                onChange={(e) => setCsTitle(e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>Client / Brand</label>
              <input
                className={inputCls}
                value={csClient}
                onChange={(e) => setCsClient(e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>Platforms</label>
              <input
                className={inputCls}
                value={csPlatform}
                onChange={(e) => setCsPlatform(e.target.value)}
                placeholder="Amazon Ads & Seller Central"
              />
            </div>
            <div>
              <label className={labelCls}>Duration</label>
              <input
                className={inputCls}
                value={csDuration}
                onChange={(e) => setCsDuration(e.target.value)}
                placeholder="90 Days"
              />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Subtitle / Executive Summary</label>
              <input
                className={inputCls}
                value={csSubtitle}
                onChange={(e) => setCsSubtitle(e.target.value)}
              />
            </div>
            <div>
              <label className={labelCls}>1. Business Challenge</label>
              <textarea rows={2} className={inputCls} value={csChallenge} onChange={(e) => setCsChallenge(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>2. Initial Situation</label>
              <textarea rows={2} className={inputCls} value={csSituation} onChange={(e) => setCsSituation(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>3. Marketing Objective</label>
              <textarea rows={2} className={inputCls} value={csObjective} onChange={(e) => setCsObjective(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>4. Strategy Developed</label>
              <textarea rows={2} className={inputCls} value={csStrategy} onChange={(e) => setCsStrategy(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>5. Execution Process</label>
              <textarea rows={2} className={inputCls} value={csExecution} onChange={(e) => setCsExecution(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>6. Campaign Optimization</label>
              <textarea rows={2} className={inputCls} value={csOptimization} onChange={(e) => setCsOptimization(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>7. Performance Results</label>
              <textarea rows={2} className={inputCls} value={csResults} onChange={(e) => setCsResults(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>8. Key Learnings</label>
              <textarea rows={2} className={inputCls} value={csLearnings} onChange={(e) => setCsLearnings(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Highlight Metrics (Label: Value per line)</label>
              <textarea
                rows={3}
                className={inputCls}
                value={csHighlightsText}
                onChange={(e) => setCsHighlightsText(e.target.value)}
                placeholder={"ROAS: 4.5x\nTACoS Reduction: -5.2%\nRevenue Growth: +112%"}
              />
            </div>
            <div className="space-y-2">
              <label className={labelCls}>Upload Ad Dashboard / Analytics Screenshots</label>
              <div className="flex flex-wrap items-center gap-2">
                <select
                  className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs"
                  value={csAssetCategory}
                  onChange={(e) =>
                    setCsAssetCategory(e.target.value as CaseStudyAsset["category"])
                  }
                >
                  <option value="Ad Dashboard">Ad Dashboard</option>
                  <option value="Marketplace Analytics">Marketplace Analytics</option>
                  <option value="Sales Report">Sales Report</option>
                  <option value="Campaign Creative">Campaign Creative</option>
                </select>
                <FileUploadButton
                  folder="case-studies"
                  accept="image/*"
                  label="Upload Screenshot"
                  onUploaded={(url, fileName) =>
                    setCsAssets((prev) => [
                      ...prev,
                      { caption: fileName, url, category: csAssetCategory },
                    ])
                  }
                />
              </div>
              <p className="text-xs text-slate-500">
                {csAssets.length} supporting screenshot(s) attached
              </p>
              {csAssets.length > 0 && (
                <div className="flex flex-wrap gap-1.5">
                  {csAssets.map((a, idx) => (
                    <span key={idx} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 px-2 py-1 text-[11px]">
                      <span className="truncate max-w-[140px]">{a.caption}</span>
                      <button
                        type="button"
                        onClick={() => setCsAssets((prev) => prev.filter((_, i) => i !== idx))}
                        className="text-rose-500 font-bold cursor-pointer"
                      >
                        &times;
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={csIsDemo}
              onChange={(e) => setCsIsDemo(e.target.checked)}
            />
            Mark as Demo Case Study
          </label>

          {csNotice && (
            <p className="text-xs font-semibold text-blue-600 dark:text-cyan-300">
              {csNotice}
            </p>
          )}

          <div className="flex gap-2">
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              {csEditId ? "Update Case Study" : "Publish Case Study"}
            </button>
            {csEditId && (
              <button
                type="button"
                onClick={resetCaseStudy}
                className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs font-semibold cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </form>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
          {caseStudies.map((cs) => (
            <div key={cs.id} className="flex items-center justify-between py-2.5 gap-3">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {cs.title}{" "}
                  {cs.isDemo && (
                    <span className="ml-1 rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] text-amber-600">
                      DEMO
                    </span>
                  )}
                </p>
                <p className="text-xs text-slate-500">
                  {cs.platform} &bull; {cs.duration}
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => loadCaseStudy(cs)}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs cursor-pointer"
                >
                  <Edit2 className="h-3 w-3" /> Edit
                </button>
                <button
                  type="button"
                  onClick={() => removeCaseStudy(cs.id)}
                  className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs text-rose-500 cursor-pointer"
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
