"use client";

import React, { useState } from "react";
import { Edit2, Plus, Trash2 } from "lucide-react";
import {
  AchievementStat,
  ExperienceItem,
  SkillCategory,
  SkillItem,
} from "@/types/portfolio";
import { FileUploadButton, inputCls, labelCls } from "./AdminShared";

const SKILL_CATEGORIES: SkillCategory[] = [
  "E-commerce",
  "Marketing",
  "Analytics",
  "Technology & AI",
];

export function ExperienceSkillsTab({
  experiences,
  skills,
  achievements,
  onExperiencesChange,
  onSkillsChange,
  onAchievementsChange,
}: {
  experiences: ExperienceItem[];
  skills: SkillItem[];
  achievements: AchievementStat[];
  onExperiencesChange: (next: ExperienceItem[]) => void;
  onSkillsChange: (next: SkillItem[]) => void;
  onAchievementsChange: (next: AchievementStat[]) => void;
}) {
  // ---------------- EXPERIENCE ----------------
  const [expEditId, setExpEditId] = useState<string | null>(null);
  const [companyName, setCompanyName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [duration, setDuration] = useState("");
  const [location, setLocation] = useState("");
  const [companyLogoUrl, setCompanyLogoUrl] = useState("");
  const [responsibilitiesText, setResponsibilitiesText] = useState("");
  const [platformsText, setPlatformsText] = useState("");
  const [achievementsText, setAchievementsText] = useState("");
  const [metricsText, setMetricsText] = useState("");
  const [expSortOrder, setExpSortOrder] = useState(1);
  const [expIsDemo, setExpIsDemo] = useState(false);
  const [expNotice, setExpNotice] = useState<string | null>(null);

  function loadExp(exp: ExperienceItem) {
    setExpEditId(exp.id);
    setCompanyName(exp.companyName);
    setJobTitle(exp.jobTitle);
    setDuration(exp.duration);
    setLocation(exp.location);
    setCompanyLogoUrl(exp.companyLogoUrl);
    setResponsibilitiesText(exp.responsibilities.join("\n"));
    setPlatformsText(exp.platformsManaged.join(", "));
    setAchievementsText(exp.keyAchievements.join("\n"));
    setMetricsText(exp.performanceMetrics.map((m) => `${m.label}: ${m.value}`).join("\n"));
    setExpSortOrder(exp.sortOrder);
    setExpIsDemo(exp.isDemo);
  }

  function resetExp() {
    setExpEditId(null);
    setCompanyName("");
    setJobTitle("");
    setDuration("");
    setLocation("");
    setCompanyLogoUrl("");
    setResponsibilitiesText("");
    setPlatformsText("");
    setAchievementsText("");
    setMetricsText("");
    setExpSortOrder(experiences.length + 1);
    setExpIsDemo(false);
  }

  async function saveExp(e: React.FormEvent) {
    e.preventDefault();
    setExpNotice(null);
    const payload = {
      companyName,
      jobTitle,
      duration,
      location,
      companyLogoUrl,
      responsibilities: responsibilitiesText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      platformsManaged: platformsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      keyAchievements: achievementsText
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      performanceMetrics: metricsText
        .split("\n")
        .map((line) => {
          const [label, ...rest] = line.split(":");
          if (!label || rest.length === 0) return null;
          return { label: label.trim(), value: rest.join(":").trim() };
        })
        .filter(Boolean),
      sortOrder: expSortOrder,
      isDemo: expIsDemo,
    };

    const url = expEditId ? `/api/experience/${expEditId}` : "/api/experience";
    const method = expEditId ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      if (expEditId) {
        onExperiencesChange(experiences.map((x) => (x.id === expEditId ? data : x)));
        setExpNotice("Work experience updated.");
      } else {
        onExperiencesChange([...experiences, data]);
        setExpNotice("Work experience added.");
      }
      resetExp();
    } else {
      const err = await res.json().catch(() => ({}));
      setExpNotice(`Error: ${err.error || "Failed to save experience"}`);
    }
  }

  async function deleteExp(id: string) {
    setExpNotice(null);
    const res = await fetch(`/api/experience/${id}`, { method: "DELETE" });
    if (res.ok) {
      onExperiencesChange(experiences.filter((x) => x.id !== id));
      if (expEditId === id) resetExp();
      setExpNotice("Work experience deleted.");
    } else {
      setExpNotice("Error: Failed to delete experience.");
    }
  }

  // ---------------- SKILLS ----------------
  const [skillEditId, setSkillEditId] = useState<string | null>(null);
  const [skillName, setSkillName] = useState("");
  const [skillCategory, setSkillCategory] = useState<SkillCategory>("E-commerce");
  const [skillProficiency, setSkillProficiency] = useState(90);
  const [skillDesc, setSkillDesc] = useState("");
  const [skillNotice, setSkillNotice] = useState<string | null>(null);

  function loadSkill(sk: SkillItem) {
    setSkillEditId(sk.id);
    setSkillName(sk.name);
    setSkillCategory(sk.category);
    setSkillProficiency(sk.proficiency);
    setSkillDesc(sk.description);
  }

  function resetSkill() {
    setSkillEditId(null);
    setSkillName("");
    setSkillCategory("E-commerce");
    setSkillProficiency(90);
    setSkillDesc("");
  }

  async function saveSkill(e: React.FormEvent) {
    e.preventDefault();
    setSkillNotice(null);
    const payload = {
      name: skillName,
      category: skillCategory,
      proficiency: skillProficiency,
      description: skillDesc,
      sortOrder: skills.length + 1,
      isDemo: false,
    };
    const url = skillEditId ? `/api/skills/${skillEditId}` : "/api/skills";
    const method = skillEditId ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      if (skillEditId) {
        onSkillsChange(skills.map((s) => (s.id === skillEditId ? data : s)));
        setSkillNotice("Skill updated.");
      } else {
        onSkillsChange([...skills, data]);
        setSkillNotice("Skill added.");
      }
      resetSkill();
    } else {
      setSkillNotice("Error: Failed to save skill.");
    }
  }

  async function removeSkill(id: string) {
    setSkillNotice(null);
    const res = await fetch(`/api/skills/${id}`, { method: "DELETE" });
    if (res.ok) {
      onSkillsChange(skills.filter((s) => s.id !== id));
      if (skillEditId === id) resetSkill();
      setSkillNotice("Skill deleted.");
    } else {
      setSkillNotice("Error: Failed to delete skill.");
    }
  }

  // ---------------- ACHIEVEMENTS ----------------
  const [achEditId, setAchEditId] = useState<string | null>(null);
  const [achLabel, setAchLabel] = useState("");
  const [achNum, setAchNum] = useState(0);
  const [achPrefix, setAchPrefix] = useState("");
  const [achSuffix, setAchSuffix] = useState("+");
  const [achSub, setAchSub] = useState("");
  const [achIcon, setAchIcon] = useState("TrendingUp");
  const [achVerified, setAchVerified] = useState(true);
  const [achIsDemo, setAchIsDemo] = useState(false);
  const [achNotice, setAchNotice] = useState<string | null>(null);

  function loadAch(a: AchievementStat) {
    setAchEditId(a.id);
    setAchLabel(a.label);
    setAchNum(a.numericValue);
    setAchPrefix(a.prefix);
    setAchSuffix(a.suffix);
    setAchSub(a.subtitle);
    setAchIcon(a.icon);
    setAchVerified(a.verified);
    setAchIsDemo(a.isDemo);
  }

  function resetAch() {
    setAchEditId(null);
    setAchLabel("");
    setAchNum(0);
    setAchPrefix("");
    setAchSuffix("+");
    setAchSub("");
    setAchIcon("TrendingUp");
    setAchVerified(true);
    setAchIsDemo(false);
  }

  async function saveAch(e: React.FormEvent) {
    e.preventDefault();
    setAchNotice(null);
    const payload = {
      label: achLabel,
      numericValue: achNum,
      prefix: achPrefix,
      suffix: achSuffix,
      subtitle: achSub,
      icon: achIcon,
      verified: achVerified,
      isDemo: achIsDemo,
      sortOrder: achievements.length + 1,
    };
    const url = achEditId ? `/api/achievements/${achEditId}` : "/api/achievements";
    const method = achEditId ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const data = await res.json();
      if (achEditId) {
        onAchievementsChange(achievements.map((a) => (a.id === achEditId ? data : a)));
        setAchNotice("Achievement updated.");
      } else {
        onAchievementsChange([...achievements, data]);
        setAchNotice("Achievement added.");
      }
      resetAch();
    } else {
      setAchNotice("Error: Failed to save achievement.");
    }
  }

  async function removeAch(id: string) {
    setAchNotice(null);
    const res = await fetch(`/api/achievements/${id}`, { method: "DELETE" });
    if (res.ok) {
      onAchievementsChange(achievements.filter((a) => a.id !== id));
      if (achEditId === id) resetAch();
      setAchNotice("Achievement deleted.");
    } else {
      setAchNotice("Error: Failed to delete achievement.");
    }
  }

  return (
    <div className="space-y-10">
      {/* EXPERIENCE */}
      <div className="glass-card rounded-2xl p-6 space-y-5">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {expEditId ? "Edit Work Experience" : "Add Work Experience"}
        </h2>
        <form onSubmit={saveExp} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Company Name *</label>
              <input required className={inputCls} value={companyName} onChange={(e) => setCompanyName(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Job Title *</label>
              <input required className={inputCls} value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Employment Duration *</label>
              <input required className={inputCls} value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="Jan 2024 – Present" />
            </div>
            <div>
              <label className={labelCls}>Location</label>
              <input className={inputCls} value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Company Logo URL</label>
              <input className={inputCls} value={companyLogoUrl} onChange={(e) => setCompanyLogoUrl(e.target.value)} />
              <div className="mt-2">
                <FileUploadButton folder="logos" accept="image/*" label="Upload Company Logo" onUploaded={(url) => setCompanyLogoUrl(url)} />
              </div>
            </div>
            <div>
              <label className={labelCls}>Platforms Managed (comma-separated)</label>
              <input className={inputCls} value={platformsText} onChange={(e) => setPlatformsText(e.target.value)} placeholder="Shopify, Amazon, Flipkart, Meta Ads" />
            </div>
            <div>
              <label className={labelCls}>Responsibilities (1 per line)</label>
              <textarea rows={3} className={inputCls} value={responsibilitiesText} onChange={(e) => setResponsibilitiesText(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Key Achievements (1 per line)</label>
              <textarea rows={3} className={inputCls} value={achievementsText} onChange={(e) => setAchievementsText(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Performance Metrics (Label: Value per line)</label>
              <textarea rows={2} className={inputCls} value={metricsText} onChange={(e) => setMetricsText(e.target.value)} placeholder={"Blended ROAS: 4.1x\nRevenue Scale: +85%"} />
            </div>
            <div className="flex items-end gap-4 pb-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input type="checkbox" checked={expIsDemo} onChange={(e) => setExpIsDemo(e.target.checked)} />
                Demo Sample
              </label>
            </div>
          </div>
          {expNotice && (
            <p className="text-xs font-semibold text-blue-600 dark:text-cyan-300">
              {expNotice}
            </p>
          )}
          <div className="flex gap-2">
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              <Plus className="h-3.5 w-3.5" />
              {expEditId ? "Update Experience" : "Add Experience"}
            </button>
            {expEditId && (
              <button type="button" onClick={resetExp} className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs cursor-pointer">Cancel</button>
            )}
          </div>
        </form>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
          {experiences.map((exp) => (
            <div key={exp.id} className="flex items-center justify-between py-2.5 gap-3">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">{exp.jobTitle} &mdash; {exp.companyName}</p>
                <p className="text-xs text-slate-500">{exp.duration}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => loadExp(exp)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs cursor-pointer"><Edit2 className="h-3 w-3" /> Edit</button>
                <button type="button" onClick={() => deleteExp(exp.id)} className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs text-rose-500 cursor-pointer"><Trash2 className="h-3 w-3" /> Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ACHIEVEMENTS */}
      <div className="glass-card rounded-2xl p-6 space-y-5">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {achEditId ? "Edit Achievement Stat" : "Add Verified Achievement Stat"}
        </h2>
        <form onSubmit={saveAch} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className={labelCls}>Label *</label>
              <input required className={inputCls} value={achLabel} onChange={(e) => setAchLabel(e.target.value)} placeholder="Revenue Generated" />
            </div>
            <div>
              <label className={labelCls}>Numeric Value *</label>
              <input required type="number" step="any" className={inputCls} value={achNum} onChange={(e) => setAchNum(Number(e.target.value))} />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className={labelCls}>Prefix</label>
                <input className={inputCls} value={achPrefix} onChange={(e) => setAchPrefix(e.target.value)} placeholder="₹" />
              </div>
              <div>
                <label className={labelCls}>Suffix</label>
                <input className={inputCls} value={achSuffix} onChange={(e) => setAchSuffix(e.target.value)} placeholder="Cr+" />
              </div>
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Subtitle / Context</label>
              <input className={inputCls} value={achSub} onChange={(e) => setAchSub(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Icon</label>
              <select className={inputCls} value={achIcon} onChange={(e) => setAchIcon(e.target.value)}>
                <option value="Briefcase">Briefcase</option>
                <option value="Megaphone">Megaphone</option>
                <option value="Wallet">Wallet</option>
                <option value="TrendingUp">TrendingUp</option>
                <option value="Store">Store</option>
                <option value="Award">Award</option>
              </select>
            </div>
          </div>
          <div className="flex flex-wrap gap-5 text-xs font-semibold">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={achVerified} onChange={(e) => setAchVerified(e.target.checked)} />
              Verified Figure
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input type="checkbox" checked={achIsDemo} onChange={(e) => setAchIsDemo(e.target.checked)} />
              Demo Placeholder
            </label>
          </div>
          {achNotice && (
            <p className="text-xs font-semibold text-blue-600 dark:text-cyan-300">
              {achNotice}
            </p>
          )}
          <div className="flex gap-2">
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              <Plus className="h-3.5 w-3.5" />
              {achEditId ? "Update Achievement" : "Add Achievement"}
            </button>
            {achEditId && <button type="button" onClick={resetAch} className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs cursor-pointer">Cancel</button>}
          </div>
        </form>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 pt-4 border-t border-slate-200 dark:border-slate-800">
          {achievements.map((a) => (
            <div key={a.id} className="rounded-xl border border-slate-200 dark:border-slate-800 p-3 flex items-center justify-between gap-2">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {a.prefix}{a.numericValue}{a.suffix} &mdash; {a.label}
                </p>
                <p className="text-[11px] text-slate-500">
                  {a.verified && !a.isDemo ? "Verified" : "Demo Placeholder"}
                </p>
              </div>
              <div className="flex gap-1.5">
                <button type="button" onClick={() => loadAch(a)} className="rounded border border-slate-200 dark:border-slate-700 p-1.5 cursor-pointer"><Edit2 className="h-3 w-3" /></button>
                <button type="button" onClick={() => removeAch(a.id)} className="rounded border border-rose-500/30 p-1.5 text-rose-500 cursor-pointer"><Trash2 className="h-3 w-3" /></button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* SKILLS */}
      <div className="glass-card rounded-2xl p-6 space-y-5">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {skillEditId ? "Edit Skill" : "Add Skill"}
        </h2>
        <form onSubmit={saveSkill} className="grid gap-4 sm:grid-cols-4 items-end">
          <div>
            <label className={labelCls}>Skill Name *</label>
            <input required className={inputCls} value={skillName} onChange={(e) => setSkillName(e.target.value)} />
          </div>
          <div>
            <label className={labelCls}>Category</label>
            <select className={inputCls} value={skillCategory} onChange={(e) => setSkillCategory(e.target.value as SkillCategory)}>
              {SKILL_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Proficiency ({skillProficiency}%)</label>
            <input type="range" min={10} max={100} value={skillProficiency} onChange={(e) => setSkillProficiency(Number(e.target.value))} className="w-full" />
          </div>
          <div className="flex gap-2">
            <button type="submit" className="flex-1 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              {skillEditId ? "Update Skill" : "Add Skill"}
            </button>
            {skillEditId && (
              <button type="button" onClick={resetSkill} className="rounded-xl border border-slate-300 dark:border-slate-700 px-3 py-2 text-xs cursor-pointer">
                Cancel
              </button>
            )}
          </div>
          <div className="sm:col-span-4">
            <label className={labelCls}>Short Description</label>
            <input className={inputCls} value={skillDesc} onChange={(e) => setSkillDesc(e.target.value)} />
          </div>
        </form>
        {skillNotice && (
          <p className="text-xs font-semibold text-blue-600 dark:text-cyan-300">
            {skillNotice}
          </p>
        )}

        <div className="flex flex-wrap gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
          {skills.map((s) => (
            <div key={s.id} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs">
              <span className="font-semibold text-slate-800 dark:text-slate-200">{s.name}</span>
              <span className="text-[10px] text-slate-500">({s.category})</span>
              <button type="button" onClick={() => loadSkill(s)} className="text-blue-500 hover:underline cursor-pointer">Edit</button>
              <button type="button" onClick={() => removeSkill(s.id)} className="text-rose-500 hover:underline cursor-pointer">Del</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
