import React from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getPortfolioSnapshot } from "@/lib/data-store";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { BlogExplorer } from "@/components/portfolio/BlogExplorer";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export const metadata = {
  title: "Marketing Insights & Blog | Amit Kumar",
  description:
    "Articles and playbooks on E-commerce Growth, Performance Marketing, Marketplace Strategies, AI in Marketing, and Marketing Analytics.",
};

export default async function BlogIndexPage() {
  const data = await getPortfolioSnapshot(false);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1 mx-auto w-full max-w-7xl px-4 py-14 sm:px-6 lg:px-8 space-y-8">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-cyan-400 hover:underline"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Portfolio
          </Link>
          <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            Marketing Insights &amp; Growth Notes
          </h1>
          <p className="mt-2 max-w-2xl text-sm sm:text-base text-slate-600 dark:text-slate-400">
            Frameworks, experiments, and AI workflows published directly from the CMS.
          </p>
        </div>

        <BlogExplorer posts={data.posts} />
      </main>
      <Footer profile={data.profile} />
    </div>
  );
}
