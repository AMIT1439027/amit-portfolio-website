import Link from "next/link";
import { ProfileData } from "@/types/portfolio";
import { ArrowUpRight, Mail, MapPin, MessageCircle } from "lucide-react";
import { LinkedinIcon } from "@/components/SocialIcons";

export function Footer({ profile }: { profile: ProfileData }) {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white/60 dark:bg-[#050811]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-blue-600 via-cyan-500 to-purple-600 text-white font-bold">
                AK
              </div>
              <div>
                <p className="font-bold text-slate-900 dark:text-white">{profile.name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">{profile.tagline}</p>
              </div>
            </div>
            <p className="max-w-md text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {profile.title}
            </p>
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <MapPin className="h-3.5 w-3.5 text-cyan-500" />
              <span>{profile.location}</span>
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              Navigation
            </p>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li><Link href="/#about" className="hover:text-blue-500">About</Link></li>
              <li><Link href="/#experience" className="hover:text-blue-500">Experience</Link></li>
              <li><Link href="/#projects" className="hover:text-blue-500">Projects</Link></li>
              <li><Link href="/#performance" className="hover:text-blue-500">Marketing Dashboard</Link></li>
              <li><Link href="/case-studies" className="hover:text-blue-500">Case Studies</Link></li>
              <li><Link href="/blog" className="hover:text-blue-500">Insights &amp; Blog</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-3">
              Connect
            </p>
            <ul className="space-y-2 text-sm text-slate-600 dark:text-slate-300">
              <li>
                <a
                  href={profile.socialLinks.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-blue-500"
                >
                  <LinkedinIcon className="h-4 w-4 text-blue-500" />
                  LinkedIn
                  <ArrowUpRight className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${profile.email}`}
                  className="inline-flex items-center gap-1.5 hover:text-blue-500"
                >
                  <Mail className="h-4 w-4 text-cyan-500" />
                  {profile.email}
                </a>
              </li>
              <li>
                <a
                  href={`https://wa.me/${profile.whatsapp.replace(/[^0-9]/g, "")}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-blue-500"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-500" />
                  WhatsApp
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-slate-200 dark:border-slate-800/80 pt-6 text-xs text-slate-500 dark:text-slate-400">
          <p>&copy; {new Date().getFullYear()} {profile.name}. Built for E-commerce Growth, Performance &amp; AI Automation.</p>
          <p>Dynamic Portfolio &amp; Analytics Platform</p>
        </div>
      </div>
    </footer>
  );
}
