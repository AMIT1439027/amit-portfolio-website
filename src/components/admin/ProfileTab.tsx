"use client";

import React, { useState } from "react";
import { Save } from "lucide-react";
import { ProfileData } from "@/types/portfolio";
import { FileUploadButton, inputCls, labelCls } from "./AdminShared";

export function ProfileTab({
  profile,
  onSaved,
}: {
  profile: ProfileData;
  onSaved: (next: ProfileData) => void;
}) {
  const [form, setForm] = useState<ProfileData>(profile);
  const [rolesText, setRolesText] = useState(profile.animatedRoles.join("\n"));
  const [expertiseText, setExpertiseText] = useState(profile.coreExpertise.join("\n"));
  const [industriesText, setIndustriesText] = useState(profile.industries.join(", "));
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setNotice(null);
    try {
      const payload: ProfileData = {
        ...form,
        animatedRoles: rolesText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        coreExpertise: expertiseText
          .split("\n")
          .map((s) => s.trim())
          .filter(Boolean),
        industries: industriesText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      };
      const res = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        setNotice(`Error: ${data.error || "Failed to update profile"}`);
      } else {
        onSaved(data);
        setNotice("Profile, About Me, Social Links & Resume updated.");
      }
    } catch {
      setNotice("Error: Network issue while saving profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="glass-card rounded-2xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Personal Branding, Hero &amp; Media
          </h2>
          <label className="inline-flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
            <input
              type="checkbox"
              checked={form.isAvailable}
              onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })}
              className="rounded border-slate-400"
            />
            Show Live Availability Indicator
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Full Name</label>
            <input
              className={inputCls}
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Availability Status Text</label>
            <input
              className={inputCls}
              value={form.availabilityStatus}
              onChange={(e) =>
                setForm({ ...form, availabilityStatus: e.target.value })
              }
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Professional Title</label>
            <input
              className={inputCls}
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Tagline</label>
            <input
              className={inputCls}
              value={form.tagline}
              onChange={(e) => setForm({ ...form, tagline: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Hero Headline</label>
            <input
              className={inputCls}
              value={form.heroHeadline}
              onChange={(e) => setForm({ ...form, heroHeadline: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Hero Subheadline</label>
            <textarea
              rows={2}
              className={inputCls}
              value={form.heroSubheadline}
              onChange={(e) => setForm({ ...form, heroSubheadline: e.target.value })}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
          <div className="space-y-2">
            <label className={labelCls}>Profile Photo URL</label>
            <input
              className={inputCls}
              value={form.avatarUrl}
              onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })}
            />
            <FileUploadButton
              folder="avatars"
              accept="image/*"
              label="Upload Portrait Photo"
              onUploaded={(url) => setForm({ ...form, avatarUrl: url })}
            />
          </div>

          <div className="space-y-2">
            <label className={labelCls}>Resume PDF URL</label>
            <input
              className={inputCls}
              value={form.resumeUrl}
              onChange={(e) => setForm({ ...form, resumeUrl: e.target.value })}
            />
            <FileUploadButton
              folder="resumes"
              accept=".pdf"
              label="Upload Custom Resume PDF"
              onUploaded={(url) => setForm({ ...form, resumeUrl: url })}
            />
          </div>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          About Me &amp; Animated Roles
        </h2>

        <div>
          <label className={labelCls}>Professional Introduction</label>
          <textarea
            rows={5}
            className={inputCls}
            value={form.intro}
            onChange={(e) => setForm({ ...form, intro: e.target.value })}
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Career Journey</label>
            <textarea
              rows={3}
              className={inputCls}
              value={form.careerJourney}
              onChange={(e) => setForm({ ...form, careerJourney: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Marketing Philosophy</label>
            <textarea
              rows={3}
              className={inputCls}
              value={form.marketingPhilosophy}
              onChange={(e) =>
                setForm({ ...form, marketingPhilosophy: e.target.value })
              }
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Animated Hero Roles (1 per line)</label>
            <textarea
              rows={4}
              className={inputCls}
              value={rolesText}
              onChange={(e) => setRolesText(e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls}>Core Expertise (1 per line)</label>
            <textarea
              rows={4}
              className={inputCls}
              value={expertiseText}
              onChange={(e) => setExpertiseText(e.target.value)}
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Industries (comma-separated)</label>
            <input
              className={inputCls}
              value={industriesText}
              onChange={(e) => setIndustriesText(e.target.value)}
            />
          </div>
          <div>
            <label className={labelCls}>Professional Goals</label>
            <input
              className={inputCls}
              value={form.professionalGoals}
              onChange={(e) =>
                setForm({ ...form, professionalGoals: e.target.value })
              }
            />
          </div>
        </div>
      </div>

      <div className="glass-card rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          Contact &amp; Social Media Links
        </h2>
        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className={labelCls}>Email</label>
            <input
              className={inputCls}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>WhatsApp Number</label>
            <input
              className={inputCls}
              value={form.whatsapp}
              onChange={(e) => setForm({ ...form, whatsapp: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>Location</label>
            <input
              className={inputCls}
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
            />
          </div>
          <div>
            <label className={labelCls}>LinkedIn URL</label>
            <input
              className={inputCls}
              value={form.socialLinks.linkedin}
              onChange={(e) =>
                setForm({
                  ...form,
                  socialLinks: { ...form.socialLinks, linkedin: e.target.value },
                })
              }
            />
          </div>
          <div>
            <label className={labelCls}>X / Twitter URL</label>
            <input
              className={inputCls}
              value={form.socialLinks.twitter}
              onChange={(e) =>
                setForm({
                  ...form,
                  socialLinks: { ...form.socialLinks, twitter: e.target.value },
                })
              }
            />
          </div>
          <div>
            <label className={labelCls}>GitHub URL</label>
            <input
              className={inputCls}
              value={form.socialLinks.github}
              onChange={(e) =>
                setForm({
                  ...form,
                  socialLinks: { ...form.socialLinks, github: e.target.value },
                })
              }
            />
          </div>
          <div>
            <label className={labelCls}>Instagram URL</label>
            <input
              className={inputCls}
              value={form.socialLinks.instagram}
              onChange={(e) =>
                setForm({
                  ...form,
                  socialLinks: { ...form.socialLinks, instagram: e.target.value },
                })
              }
            />
          </div>
          <div>
            <label className={labelCls}>Personal Website URL</label>
            <input
              className={inputCls}
              value={form.socialLinks.website}
              onChange={(e) =>
                setForm({
                  ...form,
                  socialLinks: { ...form.socialLinks, website: e.target.value },
                })
              }
            />
          </div>
        </div>
      </div>

      {notice && (
        <div className="rounded-xl border border-blue-500/30 bg-blue-500/10 px-4 py-3 text-sm font-medium text-blue-700 dark:text-cyan-300">
          {notice}
        </div>
      )}

      <button
        type="submit"
        disabled={saving}
        className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 to-cyan-500 px-5 py-2.5 text-sm font-semibold text-white shadow-md hover:opacity-95 disabled:opacity-60 cursor-pointer"
      >
        <Save className="h-4 w-4" />
        {saving ? "Saving Profile..." : "Save Profile & Branding"}
      </button>
    </form>
  );
}
