"use client";

import React, { useMemo, useState } from "react";
import { ArrowUpRight, FileText, FolderKanban, Layers, Sparkles, X } from "lucide-react";
import { ProjectCategory, ProjectItem } from "@/types/portfolio";
import { SectionHeader } from "./SectionHeader";

const PROJECT_CATEGORIES: ("All" | ProjectCategory)[] = [
  "All",
  "E-commerce Growth",
  "Performance Marketing",
  "Marketplace Management",
  "Shopify Projects",
  "Marketing Automation",
  "Brand Campaigns",
  "Analytics & Reporting",
];

export function ProjectsSection({ projects }: { projects: ProjectItem[] }) {
  const [selectedCategory, setSelectedCategory] = useState<"All" | ProjectCategory>("All");
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);

  const filtered = useMemo(() => {
    if (selectedCategory === "All") return projects;
    return projects.filter((p) => p.category === selectedCategory);
  }, [projects, selectedCategory]);

  return (
    <section
      id="projects"
      className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 border-t border-slate-200/70 dark:border-slate-800/70"
    >
      <SectionHeader
        badge="Projects & Portfolio"
        title="Growth Initiatives, Storefronts & Automation Builds"
        description="Filter by discipline or inspect any project for its full objective, strategy, execution, tools, results, and key learnings."
      />

      {/* Category Filters */}
      <div className="mt-8 flex flex-wrap gap-2">
        {PROJECT_CATEGORIES.map((category) => (
          <button
            key={category}
            type="button"
            onClick={() => setSelectedCategory(category)}
            className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all cursor-pointer ${
              selectedCategory === category
                ? "bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-md shadow-blue-500/20"
                : "border border-slate-200 dark:border-slate-800 bg-white/70 dark:bg-slate-900/70 text-slate-600 dark:text-slate-300 hover:border-blue-500/40"
            }`}
          >
            {category}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="mt-10 glass-card rounded-2xl p-10 text-center text-sm text-slate-500">
          No projects found in &ldquo;{selectedCategory}&rdquo;.
        </div>
      ) : (
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((project) => (
            <article
              key={project.id}
              onClick={() => setActiveProject(project)}
              className="group glass-card rounded-2xl overflow-hidden flex flex-col justify-between cursor-pointer hover:border-blue-500/50 hover:-translate-y-0.5 transition-all"
            >
              <div>
                <div className="relative h-44 w-full overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-indigo-950 border-b border-slate-200/70 dark:border-slate-800">
                  {project.coverImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={project.coverImage}
                      alt={project.title}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center p-6 text-center">
                      <FolderKanban className="h-9 w-9 text-cyan-400/80 mb-2" />
                      <span className="text-xs font-medium text-slate-300">
                        {project.category}
                      </span>
                    </div>
                  )}

                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                    <span className="rounded-lg bg-slate-950/75 backdrop-blur-md border border-white/10 px-2.5 py-1 text-[11px] font-semibold text-cyan-300">
                      {project.category}
                    </span>
                    {project.isDemo && (
                      <span className="rounded-lg bg-amber-500/90 px-2 py-1 text-[10px] font-bold uppercase tracking-wider text-slate-950">
                        Demo Data
                      </span>
                    )}
                  </div>
                </div>

                <div className="p-5 space-y-3">
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-500 transition-colors line-clamp-2">
                    {project.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3 leading-relaxed">
                    {project.description}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-2 space-y-3">
                <div className="flex flex-wrap gap-1.5">
                  {project.toolsUsed.slice(0, 4).map((tool) => (
                    <span
                      key={tool}
                      className="rounded-md bg-slate-100 dark:bg-slate-800/80 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300"
                    >
                      {tool}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-between border-t border-slate-200/70 dark:border-slate-800 pt-3 text-xs font-semibold text-blue-600 dark:text-cyan-400">
                  <span>Inspect Strategy &amp; Results</span>
                  <ArrowUpRight className="h-4 w-4 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Detail Modal */}
      {activeProject && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-sm p-4"
          onClick={() => setActiveProject(null)}
        >
          <div
            className="glass-card w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#0b1120] p-6 sm:p-8 shadow-2xl space-y-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-lg bg-blue-500/10 border border-blue-500/25 px-2.5 py-1 text-xs font-semibold text-blue-600 dark:text-cyan-300">
                    {activeProject.category}
                  </span>
                  {activeProject.isDemo && (
                    <span className="rounded-lg bg-amber-500/15 border border-amber-500/30 px-2.5 py-1 text-xs font-bold text-amber-600 dark:text-amber-300">
                      Demo Illustration — Edit in Admin
                    </span>
                  )}
                </div>
                <h3 className="text-2xl font-bold text-slate-900 dark:text-white">
                  {activeProject.title}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-300">
                  {activeProject.description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveProject(null)}
                aria-label="Close project details"
                className="rounded-xl border border-slate-200 dark:border-slate-700 p-2 text-slate-500 hover:text-slate-900 dark:hover:text-white cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {activeProject.coverImage && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={activeProject.coverImage}
                alt={activeProject.title}
                className="w-full max-h-72 rounded-2xl object-cover border border-slate-200 dark:border-slate-800"
              />
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-blue-600 dark:text-cyan-400">
                  Objective
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeProject.objective || "Not specified yet."}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-purple-600 dark:text-purple-400">
                  Strategy
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeProject.strategy || "Not specified yet."}
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-cyan-600 dark:text-cyan-300">
                  Execution
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                  {activeProject.execution || "Not specified yet."}
                </p>
              </div>
              <div className="rounded-2xl border border-emerald-500/25 bg-emerald-500/5 p-4 space-y-1.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
                  Results
                </p>
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {activeProject.results || "Not specified yet."}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/80 dark:border-slate-800 p-4 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Sparkles className="h-3.5 w-3.5 text-amber-400" />
                <span>Key Learnings</span>
              </div>
              <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
                {activeProject.keyLearnings || "Not specified yet."}
              </p>
            </div>

            <div className="space-y-2">
              <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                <Layers className="h-3.5 w-3.5" />
                Tools Used
              </p>
              <div className="flex flex-wrap gap-2">
                {activeProject.toolsUsed.map((tool) => (
                  <span
                    key={tool}
                    className="rounded-lg border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-700 dark:text-cyan-300"
                  >
                    {tool}
                  </span>
                ))}
              </div>
            </div>

            {activeProject.supportingMedia.length > 0 && (
              <div className="space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Supporting Screenshots &amp; Files
                </p>
                <div className="grid gap-3 sm:grid-cols-2">
                  {activeProject.supportingMedia.map((media, idx) =>
                    media.type === "image" ? (
                      <a
                        key={idx}
                        href={media.url}
                        target="_blank"
                        rel="noreferrer"
                        className="block rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800"
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={media.url}
                          alt={media.title}
                          className="h-36 w-full object-cover"
                        />
                        <p className="p-2 text-xs font-medium text-slate-600 dark:text-slate-300">
                          {media.title}
                        </p>
                      </a>
                    ) : (
                      <a
                        key={idx}
                        href={media.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-800 p-3 text-xs font-semibold text-blue-600 dark:text-cyan-400 hover:bg-slate-50 dark:hover:bg-slate-900"
                      >
                        <FileText className="h-4 w-4" />
                        <span>{media.title}</span>
                      </a>
                    )
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </section>
  );
}
