import React from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, Clock, Tag } from "lucide-react";
import { getPortfolioSnapshot, getPostBySlug } from "@/lib/data-store";
import { formatDate } from "@/lib/formatters";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) return { title: "Article Not Found" };
  return {
    title: post.seoTitle || `${post.title} | Amit Kumar`,
    description: post.seoDescription || post.excerpt,
  };
}

function renderFormattedContent(content: string) {
  const blocks = content.split(/\n{2,}/);
  return blocks.map((block, idx) => {
    const trimmed = block.trim();
    if (trimmed.startsWith("## ")) {
      return (
        <h2
          key={idx}
          className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white pt-4"
        >
          {trimmed.replace(/^##\s+/, "")}
        </h2>
      );
    }
    if (trimmed.startsWith("### ")) {
      return (
        <h3
          key={idx}
          className="text-lg font-bold text-slate-800 dark:text-slate-100 pt-2"
        >
          {trimmed.replace(/^###\s+/, "")}
        </h3>
      );
    }
    if (trimmed.startsWith("- ") || /^\d+\.\s/.test(trimmed)) {
      const lines = trimmed.split("\n");
      return (
        <ul key={idx} className="space-y-2 pl-5 list-disc text-slate-700 dark:text-slate-300">
          {lines.map((line, lIdx) => (
            <li key={lIdx} className="leading-relaxed">
              {line.replace(/^(-|\d+\.)\s+/, "").replace(/\*\*(.*?)\*\*/g, "$1")}
            </li>
          ))}
        </ul>
      );
    }
    return (
      <p key={idx} className="text-base text-slate-700 dark:text-slate-300 leading-relaxed">
        {trimmed.replace(/\*\*(.*?)\*\*/g, "$1")}
      </p>
    );
  });
}

export default async function BlogDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, snapshot] = await Promise.all([
    getPostBySlug(slug),
    getPortfolioSnapshot(false),
  ]);

  if (!post) notFound();

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-3xl px-4 py-14 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-4">
          <Link
            href="/blog"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-cyan-400 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All Marketing Insights
          </Link>

          <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 dark:text-slate-400">
            <span className="rounded-lg bg-blue-500/10 border border-blue-500/25 px-2.5 py-1 font-semibold text-blue-600 dark:text-cyan-300">
              {post.category}
            </span>
            <span className="inline-flex items-center gap-1">
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(post.publishedAt)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5" />
              {post.readingTime}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight">
            {post.title}
          </h1>

          <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
            {post.excerpt}
          </p>

          {post.featuredImage && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.featuredImage}
              alt={post.title}
              className="w-full max-h-80 rounded-2xl object-cover border border-slate-200 dark:border-slate-800"
            />
          )}
        </div>

        <article className="glass-card rounded-2xl p-6 sm:p-8 space-y-5">
          {renderFormattedContent(post.content)}
        </article>

        {post.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <Tag className="h-4 w-4 text-slate-400" />
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1 text-xs font-medium text-slate-600 dark:text-slate-300"
              >
                #{tag}
              </span>
            ))}
          </div>
        )}
      </main>
      <Footer profile={snapshot.profile} />
    </div>
  );
}
