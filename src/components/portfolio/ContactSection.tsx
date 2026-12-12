"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Mail,
  MapPin,
  MessageCircle,
  Send,
  AlertCircle,
} from "lucide-react";
import { LinkedinIcon } from "@/components/SocialIcons";
import { InquiryType, ProfileData } from "@/types/portfolio";
import { SectionHeader } from "./SectionHeader";

const INQUIRY_TYPES: InquiryType[] = [
  "Collaboration Inquiry",
  "Job Opportunity",
  "Consulting",
  "General",
];

export function ContactSection({ profile }: { profile: ProfileData }) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [company, setCompany] = useState("");
  const [inquiryType, setInquiryType] = useState<InquiryType>("Collaboration Inquiry");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus(null);

    if (name.trim().length < 2) {
      setStatus({ type: "error", text: "Please enter your name (at least 2 characters)." });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setStatus({ type: "error", text: "Please enter a valid email address." });
      return;
    }
    if (message.trim().length < 10) {
      setStatus({ type: "error", text: "Please enter a message of at least 10 characters." });
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          company: company.trim(),
          inquiryType,
          message: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setStatus({ type: "error", text: data.error || "Failed to send message." });
      } else {
        setStatus({
          type: "success",
          text: "Thank you! Your inquiry has been saved and Amit will get back to you shortly.",
        });
        setName("");
        setEmail("");
        setCompany("");
        setMessage("");
      }
    } catch {
      setStatus({ type: "error", text: "Network error while submitting your inquiry." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section
      id="contact"
      className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8 border-t border-slate-200/70 dark:border-slate-800/70"
    >
      <SectionHeader
        badge="Contact"
        title="Let's Scale Your Brand Together"
        description="Reach out for E-commerce Marketing Leadership roles, Performance Growth consulting, or AI Automation collaborations."
      />

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="lg:col-span-5 space-y-4">
          <div className="glass-card rounded-2xl p-6 space-y-5">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Direct Channels
            </h3>

            <a
              href={`mailto:${profile.email}`}
              className="flex items-center gap-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4 hover:border-blue-500/50 transition-colors"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10 text-blue-600 dark:text-cyan-300">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Email
                </p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {profile.email}
                </p>
              </div>
            </a>

            <a
              href={profile.socialLinks.linkedin}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4 hover:border-blue-500/50 transition-colors"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/10 text-blue-600 dark:text-blue-400">
                <LinkedinIcon className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  LinkedIn Profile
                </p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  Connect with {profile.name}
                </p>
              </div>
            </a>

            <a
              href={`https://wa.me/${profile.whatsapp.replace(/[^0-9]/g, "")}`}
              target="_blank"
              rel="noreferrer"
              className="flex items-center gap-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4 hover:border-emerald-500/50 transition-colors"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <MessageCircle className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  WhatsApp Contact
                </p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {profile.whatsapp}
                </p>
              </div>
            </a>

            <div className="flex items-center gap-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800 p-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400">
                <MapPin className="h-5 w-5" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Location
                </p>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {profile.location}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7">
          <form
            onSubmit={handleSubmit}
            className="glass-card rounded-2xl p-6 sm:p-8 space-y-5"
            noValidate
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="contact-name"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Full Name *
                </label>
                <input
                  id="contact-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-email"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Email Address *
                </label>
                <input
                  id="contact-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
                />
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label
                  htmlFor="contact-company"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Brand / Company
                </label>
                <input
                  id="contact-company"
                  type="text"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  placeholder="Optional"
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="contact-type"
                  className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                >
                  Inquiry Type
                </label>
                <select
                  id="contact-type"
                  value={inquiryType}
                  onChange={(e) => setInquiryType(e.target.value as InquiryType)}
                  className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
                >
                  {INQUIRY_TYPES.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="contact-message"
                className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300"
              >
                Message *
              </label>
              <textarea
                id="contact-message"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Share details about the opportunity, brand goals, or collaboration..."
                className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-4 py-2.5 text-sm text-slate-900 dark:text-white focus:border-blue-500 focus:outline-none"
              />
            </div>

            {status && (
              <div
                className={`flex items-start gap-2.5 rounded-xl p-3.5 text-sm ${
                  status.type === "success"
                    ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
                    : "border border-rose-500/30 bg-rose-500/10 text-rose-700 dark:text-rose-300"
                }`}
              >
                {status.type === "success" ? (
                  <CheckCircle2 className="h-4 w-4 mt-0.5 shrink-0" />
                ) : (
                  <AlertCircle className="h-4 w-4 mt-0.5 shrink-0" />
                )}
                <span>{status.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 hover:opacity-95 disabled:opacity-60 cursor-pointer transition-opacity"
            >
              <Send className="h-4 w-4" />
              {submitting ? "Sending Inquiry..." : "Send Inquiry"}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}
