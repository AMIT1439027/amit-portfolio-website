"use client";

import React, { useState } from "react";
import { Edit2, Mail, Plus, Trash2 } from "lucide-react";
import { BlogCategory, BlogPost, ContactInquiry } from "@/types/portfolio";
import { formatDate } from "@/lib/formatters";
import { FileUploadButton, inputCls, labelCls } from "./AdminShared";

const BLOG_CATEGORIES: BlogCategory[] = [
  "E-commerce Growth",
  "Digital Marketing",
  "Performance Marketing",
  "AI in Marketing",
  "Marketplace Strategies",
  "Marketing Analytics",
  "Business Growth",
];

export function BlogInquiriesTab({
  posts,
  inquiries,
  onPostsChange,
  onInquiriesChange,
}: {
  posts: BlogPost[];
  inquiries: ContactInquiry[];
  onPostsChange: (next: BlogPost[]) => void;
  onInquiriesChange: (next: ContactInquiry[]) => void;
}) {
  const [postEditId, setPostEditId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<BlogCategory>("E-commerce Growth");
  const [excerpt, setExcerpt] = useState("");
  const [content, setContent] = useState("");
  const [featuredImage, setFeaturedImage] = useState("");
  const [tagsText, setTagsText] = useState("");
  const [seoTitle, setSeoTitle] = useState("");
  const [seoDescription, setSeoDescription] = useState("");
  const [readingTime, setReadingTime] = useState("4 min read");
  const [status, setStatus] = useState<"published" | "draft">("published");
  const [isDemo, setIsDemo] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  function loadPost(p: BlogPost) {
    setPostEditId(p.id);
    setTitle(p.title);
    setCategory(p.category);
    setExcerpt(p.excerpt);
    setContent(p.content);
    setFeaturedImage(p.featuredImage);
    setTagsText(p.tags.join(", "));
    setSeoTitle(p.seoTitle);
    setSeoDescription(p.seoDescription);
    setReadingTime(p.readingTime);
    setStatus(p.status);
    setIsDemo(p.isDemo);
  }

  function resetPost() {
    setPostEditId(null);
    setTitle("");
    setCategory("E-commerce Growth");
    setExcerpt("");
    setContent("");
    setFeaturedImage("");
    setTagsText("");
    setSeoTitle("");
    setSeoDescription("");
    setReadingTime("4 min read");
    setStatus("published");
    setIsDemo(false);
  }

  async function savePost(e: React.FormEvent) {
    e.preventDefault();
    setNotice(null);
    const payload = {
      title,
      category,
      excerpt,
      content,
      featuredImage,
      tags: tagsText
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      seoTitle: seoTitle || title,
      seoDescription: seoDescription || excerpt,
      readingTime,
      status,
      isDemo,
    };

    const url = postEditId ? `/api/blog/${postEditId}` : "/api/blog";
    const method = postEditId ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      setNotice(`Error: ${data.error}`);
      return;
    }
    if (postEditId) {
      onPostsChange(posts.map((p) => (p.id === postEditId ? data : p)));
      setNotice("Article updated.");
    } else {
      onPostsChange([data, ...posts]);
      setNotice("Article saved.");
    }
    resetPost();
  }

  async function deletePost(id: string) {
    setNotice(null);
    const res = await fetch(`/api/blog/${id}`, { method: "DELETE" });
    if (res.ok) {
      onPostsChange(posts.filter((p) => p.id !== id));
      if (postEditId === id) resetPost();
      setNotice("Article deleted.");
    } else {
      setNotice("Error: Failed to delete article.");
    }
  }

  async function updateInquiry(id: string, nextStatus: ContactInquiry["status"]) {
    const res = await fetch(`/api/contact/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: nextStatus }),
    });
    if (res.ok) {
      const updated = await res.json();
      onInquiriesChange(inquiries.map((i) => (i.id === id ? updated : i)));
    }
  }

  async function deleteInquiry(id: string) {
    const res = await fetch(`/api/contact/${id}`, { method: "DELETE" });
    if (res.ok) {
      onInquiriesChange(inquiries.filter((i) => i.id !== id));
    }
  }

  return (
    <div className="space-y-10">
      {/* BLOG EDITOR */}
      <div className="glass-card rounded-2xl p-6 space-y-5">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          {postEditId ? "Edit Marketing Insight Article" : "Write New Article"}
        </h2>

        <form onSubmit={savePost} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={labelCls}>Article Title *</label>
              <input required className={inputCls} value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Category</label>
              <select className={inputCls} value={category} onChange={(e) => setCategory(e.target.value as BlogCategory)}>
                {BLOG_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Excerpt</label>
              <textarea rows={2} className={inputCls} value={excerpt} onChange={(e) => setExcerpt(e.target.value)} />
            </div>
            <div className="sm:col-span-2">
              <label className={labelCls}>Content (Supports ## Headings &amp; - Bullet lists) *</label>
              <textarea required rows={7} className={inputCls} value={content} onChange={(e) => setContent(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Featured Image URL</label>
              <input className={inputCls} value={featuredImage} onChange={(e) => setFeaturedImage(e.target.value)} />
              <div className="mt-2">
                <FileUploadButton folder="blog" accept="image/*" label="Upload Featured Image" onUploaded={(url) => setFeaturedImage(url)} />
              </div>
            </div>
            <div>
              <label className={labelCls}>Tags (comma-separated)</label>
              <input className={inputCls} value={tagsText} onChange={(e) => setTagsText(e.target.value)} placeholder="Amazon PPC, AI, Growth" />
            </div>
            <div>
              <label className={labelCls}>SEO Meta Title</label>
              <input className={inputCls} value={seoTitle} onChange={(e) => setSeoTitle(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>SEO Meta Description</label>
              <input className={inputCls} value={seoDescription} onChange={(e) => setSeoDescription(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Reading Time</label>
              <input className={inputCls} value={readingTime} onChange={(e) => setReadingTime(e.target.value)} />
            </div>
            <div>
              <label className={labelCls}>Publication Status</label>
              <select className={inputCls} value={status} onChange={(e) => setStatus(e.target.value as "published" | "draft")}>
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
            <input type="checkbox" checked={isDemo} onChange={(e) => setIsDemo(e.target.checked)} />
            Mark as Sample Post
          </label>

          {notice && <p className="text-xs font-semibold text-blue-600 dark:text-cyan-300">{notice}</p>}

          <div className="flex gap-2">
            <button type="submit" className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-4 py-2 text-xs font-semibold text-white cursor-pointer">
              <Plus className="h-3.5 w-3.5" />
              {postEditId ? "Update Article" : "Publish Article"}
            </button>
            {postEditId && (
              <button type="button" onClick={resetPost} className="rounded-xl border border-slate-300 dark:border-slate-700 px-4 py-2 text-xs cursor-pointer">Cancel</button>
            )}
          </div>
        </form>

        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 divide-y divide-slate-200 dark:divide-slate-800">
          {posts.map((p) => (
            <div key={p.id} className="flex items-center justify-between py-2.5 gap-3">
              <div>
                <p className="text-sm font-bold text-slate-900 dark:text-white">
                  {p.title}{" "}
                  <span className="ml-1 rounded bg-slate-200 dark:bg-slate-800 px-1.5 py-0.5 text-[10px]">
                    {p.status}
                  </span>
                </p>
                <p className="text-xs text-slate-500">{p.category} &bull; {formatDate(p.publishedAt)}</p>
              </div>
              <div className="flex gap-2">
                <button type="button" onClick={() => loadPost(p)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs cursor-pointer"><Edit2 className="h-3 w-3" /> Edit</button>
                <button type="button" onClick={() => deletePost(p.id)} className="inline-flex items-center gap-1 rounded-lg border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 text-xs text-rose-500 cursor-pointer"><Trash2 className="h-3 w-3" /> Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* INQUIRIES INBOX */}
      <div className="glass-card rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Mail className="h-5 w-5 text-blue-500" />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Contact &amp; Collaboration Inquiries ({inquiries.length})
          </h2>
        </div>

        {inquiries.length === 0 ? (
          <p className="text-xs text-slate-500">No contact inquiries received yet.</p>
        ) : (
          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {inquiries.map((inq) => (
              <div key={inq.id} className="py-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="text-sm font-bold text-slate-900 dark:text-white">{inq.name}</span>
                    <span className="ml-2 text-xs text-blue-500">{inq.email}</span>
                    {inq.company && <span className="ml-2 text-xs text-slate-500">({inq.company})</span>}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded bg-purple-500/10 px-2 py-0.5 text-[11px] font-semibold text-purple-600 dark:text-purple-300">
                      {inq.inquiryType}
                    </span>
                    <select
                      value={inq.status}
                      onChange={(e) =>
                        updateInquiry(inq.id, e.target.value as ContactInquiry["status"])
                      }
                      className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 text-xs"
                    >
                      <option value="new">New</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="replied">Replied</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => deleteInquiry(inq.id)}
                      className="rounded-lg border border-rose-500/30 p-1 text-rose-500 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-slate-700 dark:text-slate-300">{inq.message}</p>
                <p className="text-[11px] text-slate-400">{formatDate(inq.createdAt)}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
