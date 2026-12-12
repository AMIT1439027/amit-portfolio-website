import React from "react";
import { getPortfolioSnapshot } from "@/lib/data-store";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { HeroSection } from "@/components/portfolio/HeroSection";
import { AboutSection } from "@/components/portfolio/AboutSection";
import { ExperienceSection } from "@/components/portfolio/ExperienceSection";
import { SkillsSection } from "@/components/portfolio/SkillsSection";
import { ProjectsSection } from "@/components/portfolio/ProjectsSection";
import { CampaignDashboardSection } from "@/components/portfolio/CampaignDashboardSection";
import { CaseStudiesSection } from "@/components/portfolio/CaseStudiesSection";
import { AchievementsSection } from "@/components/portfolio/AchievementsSection";
import { InsightsSection } from "@/components/portfolio/InsightsSection";
import { ContactSection } from "@/components/portfolio/ContactSection";

export const dynamic = "force-dynamic";
export const fetchCache = "force-no-store";

export default async function HomePage() {
  const data = await getPortfolioSnapshot(false);

  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      <main className="flex-1">
        <HeroSection profile={data.profile} />
        <AchievementsSection achievements={data.achievements} />
        <AboutSection profile={data.profile} />
        <ExperienceSection experiences={data.experiences} />
        <SkillsSection skills={data.skills} />
        <ProjectsSection projects={data.projects} />
        <CampaignDashboardSection campaigns={data.campaigns} />
        <CaseStudiesSection caseStudies={data.caseStudies} />
        <InsightsSection posts={data.posts} />
        <ContactSection profile={data.profile} />
      </main>
      <Footer profile={data.profile} />
    </div>
  );
}
