"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  BookOpen,
  Briefcase,
  Database,
  ExternalLink,
  FolderKanban,
  Lock,
  LogOut,
  ShieldCheck,
  Trash2,
  User,
} from "lucide-react";
import { PortfolioDatabase } from "@/types/portfolio";
import { AdminSession } from "@/lib/auth";
import { ProfileTab } from "./ProfileTab";
import { CampaignsTab } from "./CampaignsTab";
import { ProjectsCasesTab } from "./ProjectsCasesTab";
import { ExperienceSkillsTab } from "./ExperienceSkillsTab";
import { BlogInquiriesTab } from "./BlogInquiriesTab";
import { inputCls, labelCls } from "./AdminShared";

type AdminTab =
  | "overview"
  | "profile"
  | "campaigns"
  | "projects"
  | "experience"
  | "blog";

export function AdminDashboardClient({
  initialSession,
}: {
  initialSession: AdminSession;
}) {
  const [session, setSession] = useState<AdminSession>(initialSession);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<AdminTab>("overview");
  const [db, setDb] = useState<PortfolioDatabase | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [clearNotice, setClearNotice] = useState<string | null>(null);

  async function loadDashboardData() {
    setLoadingData(true);
    try {
      const res = await fetch("/api/portfolio?admin=1", { cache: "no-store" });
      if (res.ok) {
        const snapshot = (await res.json()) as PortfolioDatabase;
        setDb(snapshot);
      }
    } finally {
      setLoadingData(false);
    }
  }

  useEffect(() => {
    if (session.authenticated) {
      loadDashboardData();
    }
  }, [session.authenticated]);

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    setLoggingIn(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Invalid credentials");
      } else {
        setSession({ authenticated: true, email, mode: data.mode });
      }
    } catch {
      setAuthError("Network error while signing in.");
    } finally {
      setLoggingIn(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setSession({ ...session, authenticated: false, email: null });
    setDb(null);
  }

  async function handleClearDemo() {
    const res = await fetch("/api/demo/clear", { method: "POST" });
    if (res.ok) {
      setClearNotice("All demo sample records have been removed.");
      await loadDashboardData();
    }
  }

  if (!session.authenticated) {
    return (
      <div className="mx-auto max-w-md px-4 py-20">
        <div className="glass-card rounded-3xl p-8 space-y-6 shadow-2xl">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 dark:text-white">
                Admin CMS Sign In
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Auth Mode: {session.mode === "supabase" ? "Supabase Auth" : "Local Dev Session"}
              </p>
            </div>
          </div>

          {session.mode === "local" && (
            <div className="rounded-xl border border-blue-500/25 bg-blue-500/10 p-3.5 text-xs text-blue-700 dark:text-cyan-200 space-y-1">
              <p className="font-semibold">Local Dev Mode Active (No Supabase keys set)</p>
              <p>
                Default email: <code className="font-mono">admin@amitkumar.growth</code>
                <br />
                Default password: <code className="font-mono">AmitGrowth@2026</code>
              </p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className={labelCls}>Admin Email</label>
              <input
                type="email"
                required
                className={inputCls}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@amitkumar.growth"
              />
            </div>
            <div>
              <label className={labelCls}>Password</label>
              <input
                type="password"
                required
                className={inputCls}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••••••"
              />
            </div>

            {authError && (
              <div className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs font-medium text-rose-600 dark:text-rose-300">
                {authError}
              </div>
            )}

            <button
              type="submit"
              disabled={loggingIn}
              className="w-full rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 py-2.5 text-sm font-semibold text-white shadow-md hover:opacity-95 disabled:opacity-60 cursor-pointer"
            >
              {loggingIn ? "Signing In..." : "Access Admin Dashboard"}
            </button>
          </form>

          <div className="text-center">
            <Link href="/" className="text-xs font-semibold text-blue-500 hover:underline">
              &larr; Return to Public Portfolio
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: "overview", label: "Overview", icon: Database },
    { id: "profile", label: "Profile & Resume", icon: User },
    { id: "campaigns", label: "Campaigns & Data", icon: BarChart3 },
    { id: "projects", label: "Projects & Case Studies", icon: FolderKanban },
    { id: "experience", label: "Experience, Skills & Stats", icon: Briefcase },
    { id: "blog", label: "Blog & Inquiries", icon: BookOpen },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="glass-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 text-white">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-slate-900 dark:text-white">
              Portfolio Content Management System
            </h1>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Signed in as {session.email} &bull; Mode:{" "}
              {session.mode === "supabase" ? "Supabase Cloud" : "Local File Store"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-blue-500"
          >
            View Live Site
            <ExternalLink className="h-3.5 w-3.5" />
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3.5 py-2 text-xs font-semibold text-rose-600 dark:text-rose-300 cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            Sign Out
          </button>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-semibold transition-all cursor-pointer ${
                tab === t.id
                  ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md shadow-blue-500/20"
                  : "border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 hover:border-blue-500/40"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {t.label}
            </button>
          );
        })}
      </div>

      {loadingData || !db ? (
        <div className="glass-card rounded-2xl p-12 text-center text-sm text-slate-500">
          Loading portfolio records...
        </div>
      ) : (
        <>
          {tab === "overview" && (
            <div className="space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <div className="glass-card rounded-2xl p-5">
                  <p className="text-xs text-slate-500">Projects</p>
                  <p className="text-2xl font-bold mt-1">{db.projects.length}</p>
                </div>
                <div className="glass-card rounded-2xl p-5">
                  <p className="text-xs text-slate-500">Campaigns Tracked</p>
                  <p className="text-2xl font-bold mt-1">{db.campaigns.length}</p>
                </div>
                <div className="glass-card rounded-2xl p-5">
                  <p className="text-xs text-slate-500">Case Studies</p>
                  <p className="text-2xl font-bold mt-1">{db.caseStudies.length}</p>
                </div>
                <div className="glass-card rounded-2xl p-5">
                  <p className="text-xs text-slate-500">Blog Posts / Inquiries</p>
                  <p className="text-2xl font-bold mt-1">
                    {db.posts.length} / {db.inquiries.length}
                  </p>
                </div>
              </div>

              <div className="glass-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="text-base font-bold text-slate-900 dark:text-white">
                    Demo Data Management
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    All initial sample campaigns, projects, case studies, and placeholder metrics are tagged as Demo Data. Remove all demo items in one click when ready to publish solely your verified data.
                  </p>
                  {clearNotice && (
                    <p className="text-xs font-semibold text-emerald-500 pt-1">
                      {clearNotice}
                    </p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={handleClearDemo}
                  className="shrink-0 inline-flex items-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/15 px-4 py-2.5 text-xs font-semibold text-amber-700 dark:text-amber-300 hover:bg-amber-500/25 cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                  Clear All Demo Data
                </button>
              </div>
            </div>
          )}

          {tab === "profile" && (
            <ProfileTab
              profile={db.profile}
              onSaved={(profile) => setDb({ ...db, profile })}
            />
          )}

          {tab === "campaigns" && (
            <CampaignsTab
              campaigns={db.campaigns}
              onChange={(campaigns) => setDb({ ...db, campaigns })}
            />
          )}

          {tab === "projects" && (
            <ProjectsCasesTab
              projects={db.projects}
              caseStudies={db.caseStudies}
              onProjectsChange={(projects) => setDb({ ...db, projects })}
              onCaseStudiesChange={(caseStudies) => setDb({ ...db, caseStudies })}
            />
          )}

          {tab === "experience" && (
            <ExperienceSkillsTab
              experiences={db.experiences}
              skills={db.skills}
              achievements={db.achievements}
              onExperiencesChange={(experiences) => setDb({ ...db, experiences })}
              onSkillsChange={(skills) => setDb({ ...db, skills })}
              onAchievementsChange={(achievements) => setDb({ ...db, achievements })}
            />
          )}

          {tab === "blog" && (
            <BlogInquiriesTab
              posts={db.posts}
              inquiries={db.inquiries}
              onPostsChange={(posts) => setDb({ ...db, posts })}
              onInquiriesChange={(inquiries) => setDb({ ...db, inquiries })}
            />
          )}
        </>
      )}
    </div>
  );
}
