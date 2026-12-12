"use client";

import React, { useState } from "react";
import { Upload, CheckCircle2, Loader2 } from "lucide-react";

export function FileUploadButton({
  folder = "general",
  accept = "image/*,.pdf,.csv,.xlsx,.mp4",
  label = "Upload File",
  onUploaded,
}: {
  folder?: string;
  accept?: string;
  label?: string;
  onUploaded: (url: string, fileName: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    setDone(false);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Upload failed");
      } else {
        onUploaded(data.url, data.fileName);
        setDone(true);
      }
    } catch {
      setError("Network error during upload");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <div className="inline-flex flex-col gap-1">
      <label className="inline-flex items-center gap-2 rounded-xl border border-blue-500/35 bg-blue-500/10 px-3.5 py-2 text-xs font-semibold text-blue-600 dark:text-cyan-300 hover:bg-blue-500/20 cursor-pointer transition-colors">
        {uploading ? (
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
        ) : done ? (
          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
        ) : (
          <Upload className="h-3.5 w-3.5" />
        )}
        <span>{uploading ? "Uploading..." : label}</span>
        <input
          type="file"
          accept={accept}
          onChange={handleChange}
          className="hidden"
          disabled={uploading}
        />
      </label>
      {error && <span className="text-[11px] text-rose-500">{error}</span>}
    </div>
  );
}

export const inputCls =
  "w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 px-3.5 py-2 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none";

export const labelCls =
  "block text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1";
