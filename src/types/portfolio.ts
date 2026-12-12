export type ThemeMode = "dark" | "light";

export type ProjectCategory =
  | "E-commerce Growth"
  | "Performance Marketing"
  | "Marketplace Management"
  | "Shopify Projects"
  | "Marketing Automation"
  | "Brand Campaigns"
  | "Analytics & Reporting";

export type SkillCategory =
  | "E-commerce"
  | "Marketing"
  | "Analytics"
  | "Technology & AI";

export type MarketingPlatform =
  | "Amazon Ads"
  | "Flipkart Ads"
  | "Google Ads"
  | "Meta Ads"
  | "Meesho Ads";

export type BlogCategory =
  | "E-commerce Growth"
  | "Digital Marketing"
  | "Performance Marketing"
  | "AI in Marketing"
  | "Marketplace Strategies"
  | "Marketing Analytics"
  | "Business Growth";

export type InquiryType =
  | "Collaboration Inquiry"
  | "Job Opportunity"
  | "Consulting"
  | "General";

export interface SocialLinks {
  linkedin: string;
  github: string;
  twitter: string;
  instagram: string;
  website: string;
}

export interface ProfileData {
  name: string;
  title: string;
  tagline: string;
  heroHeadline: string;
  heroSubheadline: string;
  intro: string;
  careerJourney: string;
  marketingPhilosophy: string;
  coreExpertise: string[];
  industries: string[];
  professionalGoals: string;
  animatedRoles: string[];
  availabilityStatus: string;
  isAvailable: boolean;
  avatarUrl: string;
  resumeUrl: string;
  location: string;
  email: string;
  whatsapp: string;
  socialLinks: SocialLinks;
  updatedAt: string;
}

export interface ExperienceMetric {
  label: string;
  value: string;
}

export interface ExperienceItem {
  id: string;
  companyName: string;
  jobTitle: string;
  duration: string;
  location: string;
  responsibilities: string[];
  platformsManaged: string[];
  keyAchievements: string[];
  performanceMetrics: ExperienceMetric[];
  companyLogoUrl: string;
  sortOrder: number;
  isDemo: boolean;
}

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  proficiency: number;
  description: string;
  sortOrder: number;
  isDemo: boolean;
}

export interface SupportingMedia {
  title: string;
  url: string;
  type: "image" | "file";
}

export interface ProjectItem {
  id: string;
  slug: string;
  title: string;
  category: ProjectCategory;
  description: string;
  coverImage: string;
  objective: string;
  strategy: string;
  execution: string;
  toolsUsed: string[];
  results: string;
  keyLearnings: string;
  supportingMedia: SupportingMedia[];
  featured: boolean;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CampaignMetric {
  id: string;
  campaignName: string;
  platform: MarketingPlatform;
  duration: string;
  month: string;
  adSpend: number;
  revenue: number;
  roas: number;
  acos: number;
  tacos: number;
  impressions: number;
  clicks: number;
  ctr: number;
  cpc: number;
  orders: number;
  conversionRate: number;
  currency: "INR" | "USD";
  notes: string;
  isDemo: boolean;
  createdAt: string;
}

export interface CaseStudyAsset {
  caption: string;
  url: string;
  category: "Ad Dashboard" | "Marketplace Analytics" | "Sales Report" | "Campaign Creative";
}

export interface CaseStudyItem {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  clientOrBrand: string;
  platform: string;
  duration: string;
  coverImage: string;
  businessChallenge: string;
  initialSituation: string;
  marketingObjective: string;
  strategyDeveloped: string;
  executionProcess: string;
  campaignOptimization: string;
  performanceResults: string;
  keyLearnings: string;
  metricsHighlight: ExperienceMetric[];
  supportingAssets: CaseStudyAsset[];
  isDemo: boolean;
  publishedAt: string;
}

export interface AchievementStat {
  id: string;
  label: string;
  numericValue: number;
  prefix: string;
  suffix: string;
  subtitle: string;
  icon: string;
  verified: boolean;
  isDemo: boolean;
  sortOrder: number;
}

export interface BlogPost {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  featuredImage: string;
  category: BlogCategory;
  tags: string[];
  seoTitle: string;
  seoDescription: string;
  publishedAt: string;
  status: "published" | "draft";
  readingTime: string;
  isDemo: boolean;
}

export interface ContactInquiry {
  id: string;
  name: string;
  email: string;
  company: string;
  inquiryType: InquiryType;
  message: string;
  status: "new" | "reviewed" | "replied";
  createdAt: string;
}

export interface PortfolioDatabase {
  profile: ProfileData;
  experiences: ExperienceItem[];
  skills: SkillItem[];
  projects: ProjectItem[];
  campaigns: CampaignMetric[];
  caseStudies: CaseStudyItem[];
  achievements: AchievementStat[];
  posts: BlogPost[];
  inquiries: ContactInquiry[];
}
