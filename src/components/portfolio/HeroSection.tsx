"use client";

import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowRight,
  Download,
  Globe,
  Mail,
  Sparkles,
} from "lucide-react";
import {
  GithubIcon,
  InstagramIcon,
  LinkedinIcon,
  TwitterIcon,
} from "@/components/SocialIcons";
import { ProfileData } from "@/types/portfolio";

export function HeroSection({ profile }: { profile: ProfileData }) {
  const roles =
    profile.animatedRoles.length > 0
      ? profile.animatedRoles
      : [
          "E-commerce Growth Strategist",
          "Performance Marketing Manager",
          "Marketplace Growth Specialist",
          "AI & Marketing Automation Enthusiast",
        ];

  const [roleIndex, setRoleIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setRoleIndex((prev) => (prev + 1) % roles.length);
    }, 2800);
    return () => clearInterval(timer);
  }, [roles.length]);

  const socialItems = [
    { label: "LinkedIn", href: profile.socialLinks.linkedin, icon: LinkedinIcon },
    { label: "X / Twitter", href: profile.socialLinks.twitter, icon: TwitterIcon },
    { label: "GitHub", href: profile.socialLinks.github, icon: GithubIcon },
    { label: "Instagram", href: profile.socialLinks.instagram, icon: InstagramIcon },
    { label: "Website", href: profile.socialLinks.website, icon: Globe },
  ].filter((item) => Boolean(item.href));

  return (
    <section className="relative overflow-hidden hero-grid border-b border-slate-200/80 dark:border-slate-800/80">
      <div className="pointer-events-none absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-blue-600/15 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 right-1/4 h-96 w-96 rounded-full bg-cyan-500/15 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-6">
            {/* Live availability & Tagline */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                </span>
                {profile.isAvailable
                  ? profile.availabilityStatus
                  : "Currently Engaged"}
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-500/25 bg-purple-500/10 px-3 py-1.5 text-xs font-medium text-purple-700 dark:text-purple-300">
                <Sparkles className="h-3.5 w-3.5" />
                {profile.tagline}
              </span>
            </div>

            {/* Name & Animated Role */}
            <div className="space-y-2">
              <p className="text-sm font-semibold uppercase tracking-widest text-blue-600 dark:text-cyan-400">
                {profile.name}
              </p>
              <div className="h-8 flex items-center overflow-hidden">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={roles[roleIndex]}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.35 }}
                    className="text-base sm:text-lg font-semibold text-slate-700 dark:text-slate-200"
                  >
                    {roles[roleIndex]}
                  </motion.p>
                </AnimatePresence>
              </div>
            </div>

            {/* Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-[1.08]">
              {profile.heroHeadline.split(".").map((part, idx, arr) =>
                part.trim() ? (
                  <span key={idx} className={idx === 2 ? "gradient-text block sm:inline" : ""}>
                    {part.trim()}
                    {idx < arr.length - 1 ? ". " : ""}
                  </span>
                ) : null
              )}
            </h1>

            {/* Subheadline */}
            <p className="max-w-2xl text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed">
              {profile.heroSubheadline}
            </p>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href="#projects"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-blue-500 to-cyan-500 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-blue-600/25 hover:opacity-95 transition-opacity"
              >
                Explore My Work
                <ArrowRight className="h-4 w-4" />
              </a>

              <a
                href="/api/resume"
                download="Amit-Kumar-Resume.pdf"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white/80 dark:bg-slate-900/80 px-5 py-3 text-sm font-semibold text-slate-800 dark:text-slate-100 hover:border-blue-500/60 transition-colors"
              >
                <Download className="h-4 w-4 text-blue-500" />
                Download Resume
              </a>

              <a
                href="#contact"
                className="inline-flex items-center gap-2 rounded-xl border border-purple-500/30 bg-purple-500/10 px-5 py-3 text-sm font-semibold text-purple-700 dark:text-purple-200 hover:bg-purple-500/20 transition-colors"
              >
                <Mail className="h-4 w-4" />
                Contact Me
              </a>
            </div>

            {/* Social Links */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400 mr-1">
                Connect:
              </span>
              {socialItems.map((social) => {
                const Icon = social.icon;
                return (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={social.label}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-blue-500/50 hover:text-blue-500 transition-colors"
                  >
                    <Icon className="h-3.5 w-3.5" />
                    {social.label}
                  </a>
                );
              })}
            </div>
          </div>

          {/* Right: Portrait & Core Focus Card */}
          <div className="lg:col-span-5">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
              className="glass-card rounded-3xl p-5 sm:p-6 shadow-2xl shadow-blue-950/20"
            >
              <div className="relative overflow-hidden rounded-2xl border border-slate-200/80 dark:border-slate-700/60 bg-slate-950 aspect-square max-h-[380px] w-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={profile.avatarUrl || "/images/amit-placeholder.svg"}
                  alt={`${profile.name} — E-commerce Marketing Manager`}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-x-3 bottom-3 rounded-xl bg-slate-950/80 backdrop-blur-md border border-white/10 p-3 text-white">
                  <p className="text-xs font-semibold text-cyan-300">
                    Focus Stack
                  </p>
                  <p className="text-xs text-slate-300 mt-0.5 line-clamp-2">
                    Shopify &bull; Amazon &amp; Flipkart Ads &bull; Meta &amp; Google Ads &bull; AI Automation
                  </p>
                </div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-800 p-2.5">
                  <p className="text-xs font-bold text-slate-900 dark:text-white">D2C + B2C</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Omnichannel</p>
                </div>
                <div className="rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-800 p-2.5">
                  <p className="text-xs font-bold text-slate-900 dark:text-white">ROAS &amp; TACoS</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Profit-Led</p>
                </div>
                <div className="rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200/70 dark:border-slate-800 p-2.5">
                  <p className="text-xs font-bold text-slate-900 dark:text-white">AI + Scripts</p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">Automated</p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
