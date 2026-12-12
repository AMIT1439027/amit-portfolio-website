import React from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Calendar, Clock } from "lucide-react";
import { BlogPost } from "@/types/portfolio";
import { formatDate } from "@/lib/formatters";
import { SectionHeader } from "./SectionHeader";

export function InsightsSection({ posts }: { posts: BlogPost[] }) {
  const latest = posts.slice(0, 3);

  return (
    <section
      id="insights"
      className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 border-t border-slate-200/70 dark:border-slate-800/70"
    >
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
        <SectionHeader
          badge="Marketing Insights & Blog"
          title="Playbooks, Experiments & Building in Public"
          description="Practical writing on E-commerce Growth, Marketplace PPC, Performance Marketing, AI workflows, and Analytics."
        />
        <Link
          href="/blog"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 dark:text-cyan-400 hover:underline shrink-0"
        >
          View all articles
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      {latest.length === 0 ? (
        <div className="mt-10 glass-card rounded-2xl p-8 text-center text-sm text-slate-500">
          No articles published yet.
        </div>
      ) : (
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {latest.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="group glass-card rounded-2xl overflow-hidden flex flex-col justify-between hover:border-blue-500/50 transition-all"
            >
              <div>
                <div className="relative h-40 bg-gradient-to-br from-slate-900 via-indigo-950 to-cyan-950 border-b border-slate-200/70 dark:border-slate-800 flex items-center justify-center overflow-hidden">
                  {post.featuredImage ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={post.featuredImage}
                      alt={post.title}
                      className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <BookOpen className="h-8 w-8 text-cyan-400/80" />
                  )}
                  <span className="absolute top-3 left-3 rounded-lg bg-slate-950/75 backdrop-blur-md border border-white/10 px-2.5 py-1 text-[11px] font-semibold text-cyan-300">
                    {post.category}
                  </span>
                  {post.isDemo && (
                    <span className="absolute top-3 right-3 rounded-lg bg-amber-500/90 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-950">
                      Sample
                    </span>
                  )}
                </div>

                <div className="p-5 space-y-2.5">
                  <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {formatDate(post.publishedAt)}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5" />
                      {post.readingTime}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white group-hover:text-blue-500 transition-colors line-clamp-2">
                    {post.title}
                  </h3>
                  <p className="text-sm text-slate-600 dark:text-slate-300 line-clamp-3">
                    {post.excerpt}
                  </p>
                </div>
              </div>

              <div className="px-5 pb-5 pt-2 flex items-center justify-between text-xs font-semibold text-blue-600 dark:text-cyan-400">
                <span>Read article</span>
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-1 transition-transform" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
