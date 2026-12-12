import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import {
  AchievementStat,
  BlogPost,
  CampaignMetric,
  CaseStudyItem,
  ContactInquiry,
  ExperienceItem,
  PortfolioDatabase,
  ProfileData,
  ProjectItem,
  SkillItem,
} from "@/types/portfolio";
import { DEFAULT_SEED_DATA } from "./seed-data";
import {
  createAdminSupabaseClient,
  createPublicSupabaseClient,
  createServerSupabaseClient,
  isSupabaseConfigured,
} from "./supabase";
import { getWritableDataDir } from "./runtime-paths";

const BUNDLED_SEED_DB_FILE = path.join(process.cwd(), "data", "portfolio-db.json");

let writeQueue: Promise<unknown> = Promise.resolve();

async function getDbFilePath(): Promise<string> {
  const dir = await getWritableDataDir();
  return path.join(dir, "portfolio-db.json");
}

async function ensureLocalDb(): Promise<PortfolioDatabase> {
  const dbFile = await getDbFilePath();
  try {
    const raw = await fs.readFile(dbFile, "utf8");
    const parsed = JSON.parse(raw) as PortfolioDatabase;
    return parsed;
  } catch {
    let initial: PortfolioDatabase;
    try {
      const bundledRaw = await fs.readFile(BUNDLED_SEED_DB_FILE, "utf8");
      initial = JSON.parse(bundledRaw) as PortfolioDatabase;
    } catch {
      initial = structuredClone(DEFAULT_SEED_DATA);
    }
    await fs.writeFile(dbFile, JSON.stringify(initial, null, 2), "utf8");
    return initial;
  }
}

async function mutateLocalDb<T>(
  mutator: (db: PortfolioDatabase) => T | Promise<T>
): Promise<T> {
  const run = writeQueue.then(async () => {
    const dbFile = await getDbFilePath();
    const db = await ensureLocalDb();
    const result = await mutator(db);
    const tmpFile = `${dbFile}.${crypto.randomBytes(4).toString("hex")}.tmp`;
    await fs.writeFile(tmpFile, JSON.stringify(db, null, 2), "utf8");
    await fs.rename(tmpFile, dbFile);
    return result;
  });
  writeQueue = run.catch(() => undefined);
  return run;
}

async function getWriteSupabase() {
  const admin = createAdminSupabaseClient();
  if (admin) return admin;
  const server = await createServerSupabaseClient();
  return server;
}

async function getReadSupabase() {
  return (await createServerSupabaseClient()) ?? createPublicSupabaseClient();
}

let supabaseSeedChecked = false;

async function ensureSupabaseSeeded(): Promise<boolean> {
  if (!isSupabaseConfigured()) return false;
  if (supabaseSeedChecked) return true;

  const reader = await getReadSupabase();
  if (!reader) return false;
  const { data: existingProfile, error } = await reader
    .from("profile")
    .select("id")
    .eq("id", "main")
    .maybeSingle();

  if (error) {
    // Table may not exist yet or schema not run
    return false;
  }
  if (existingProfile) {
    supabaseSeedChecked = true;
    return true;
  }

  const writer = await getWriteSupabase();
  if (!writer) return false;

  const seed = DEFAULT_SEED_DATA;
  await writer.from("profile").upsert({
    id: "main",
    data: seed.profile,
    updated_at: seed.profile.updatedAt,
  });

  const [expCount, skillCount, projCount, campCount, csCount, achCount, postCount] =
    await Promise.all([
      writer.from("experiences").select("id", { count: "exact", head: true }),
      writer.from("skills").select("id", { count: "exact", head: true }),
      writer.from("projects").select("id", { count: "exact", head: true }),
      writer.from("campaigns").select("id", { count: "exact", head: true }),
      writer.from("case_studies").select("id", { count: "exact", head: true }),
      writer.from("achievements").select("id", { count: "exact", head: true }),
      writer.from("posts").select("id", { count: "exact", head: true }),
    ]);

  if ((expCount.count ?? 0) === 0 && seed.experiences.length > 0) {
    await writer.from("experiences").insert(
      seed.experiences.map((e) => ({
        company_name: e.companyName,
        job_title: e.jobTitle,
        duration: e.duration,
        location: e.location,
        responsibilities: e.responsibilities,
        platforms_managed: e.platformsManaged,
        key_achievements: e.keyAchievements,
        performance_metrics: e.performanceMetrics,
        company_logo_url: e.companyLogoUrl,
        sort_order: e.sortOrder,
        is_demo: e.isDemo,
      }))
    );
  }
  if ((skillCount.count ?? 0) === 0 && seed.skills.length > 0) {
    await writer.from("skills").insert(
      seed.skills.map((s) => ({
        name: s.name,
        category: s.category,
        proficiency: s.proficiency,
        description: s.description,
        sort_order: s.sortOrder,
        is_demo: s.isDemo,
      }))
    );
  }
  if ((projCount.count ?? 0) === 0 && seed.projects.length > 0) {
    await writer.from("projects").insert(
      seed.projects.map((p) => ({
        slug: p.slug,
        title: p.title,
        category: p.category,
        description: p.description,
        cover_image: p.coverImage,
        objective: p.objective,
        strategy: p.strategy,
        execution: p.execution,
        tools_used: p.toolsUsed,
        results: p.results,
        key_learnings: p.keyLearnings,
        supporting_media: p.supportingMedia,
        featured: p.featured,
        is_demo: p.isDemo,
      }))
    );
  }
  if ((campCount.count ?? 0) === 0 && seed.campaigns.length > 0) {
    await writer.from("campaigns").insert(
      seed.campaigns.map((c) => ({
        campaign_name: c.campaignName,
        platform: c.platform,
        duration: c.duration,
        month: c.month,
        ad_spend: c.adSpend,
        revenue: c.revenue,
        roas: c.roas,
        acos: c.acos,
        tacos: c.tacos,
        impressions: c.impressions,
        clicks: c.clicks,
        ctr: c.ctr,
        cpc: c.cpc,
        orders: c.orders,
        conversion_rate: c.conversionRate,
        currency: c.currency,
        notes: c.notes,
        is_demo: c.isDemo,
      }))
    );
  }
  if ((csCount.count ?? 0) === 0 && seed.caseStudies.length > 0) {
    await writer.from("case_studies").insert(
      seed.caseStudies.map((cs) => ({
        slug: cs.slug,
        title: cs.title,
        subtitle: cs.subtitle,
        client_or_brand: cs.clientOrBrand,
        platform: cs.platform,
        duration: cs.duration,
        cover_image: cs.coverImage,
        business_challenge: cs.businessChallenge,
        initial_situation: cs.initialSituation,
        marketing_objective: cs.marketingObjective,
        strategy_developed: cs.strategyDeveloped,
        execution_process: cs.executionProcess,
        campaign_optimization: cs.campaignOptimization,
        performance_results: cs.performanceResults,
        key_learnings: cs.keyLearnings,
        metrics_highlight: cs.metricsHighlight,
        supporting_assets: cs.supportingAssets,
        is_demo: cs.isDemo,
        published_at: cs.publishedAt,
      }))
    );
  }
  if ((achCount.count ?? 0) === 0 && seed.achievements.length > 0) {
    await writer.from("achievements").insert(
      seed.achievements.map((a) => ({
        label: a.label,
        numeric_value: a.numericValue,
        prefix: a.prefix,
        suffix: a.suffix,
        subtitle: a.subtitle,
        icon: a.icon,
        verified: a.verified,
        is_demo: a.isDemo,
        sort_order: a.sortOrder,
      }))
    );
  }
  if ((postCount.count ?? 0) === 0 && seed.posts.length > 0) {
    await writer.from("posts").insert(
      seed.posts.map((p) => ({
        slug: p.slug,
        title: p.title,
        excerpt: p.excerpt,
        content: p.content,
        featured_image: p.featuredImage,
        category: p.category,
        tags: p.tags,
        seo_title: p.seoTitle,
        seo_description: p.seoDescription,
        published_at: p.publishedAt,
        status: p.status,
        reading_time: p.readingTime,
        is_demo: p.isDemo,
      }))
    );
  }

  supabaseSeedChecked = true;
  return true;
}

export async function getSupabaseDiagnostics() {
  const hasUrl = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);
  const hasAnonKey = Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  const hasServiceRoleKey = Boolean(process.env.SUPABASE_SERVICE_ROLE_KEY);
  const bucket = process.env.NEXT_PUBLIC_SUPABASE_STORAGE_BUCKET || "portfolio-media";

  if (!hasUrl || !hasAnonKey) {
    return {
      configured: false,
      hasUrl,
      hasAnonKey,
      hasServiceRoleKey,
      bucket,
      schemaReady: false,
      storageReady: false,
      error: "Missing NEXT_PUBLIC_SUPABASE_URL or NEXT_PUBLIC_SUPABASE_ANON_KEY",
    };
  }

  const client = createAdminSupabaseClient() ?? (await getReadSupabase());
  if (!client) {
    return {
      configured: true,
      hasUrl,
      hasAnonKey,
      hasServiceRoleKey,
      bucket,
      schemaReady: false,
      storageReady: false,
      error: "Could not create Supabase client",
    };
  }

  const { error: tableErr } = await client.from("profile").select("id").limit(1);
  const { error: bucketErr } = await client.storage.from(bucket).list("", { limit: 1 });

  return {
    configured: true,
    hasUrl,
    hasAnonKey,
    hasServiceRoleKey,
    bucket,
    schemaReady: !tableErr,
    storageReady: !bucketErr,
    error: tableErr?.message || bucketErr?.message || null,
  };
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

// ============================================================================
// FULL DATABASE SNAPSHOT (PUBLIC PORTFOLIO LOAD)
// ============================================================================
export async function getPortfolioSnapshot(includeDrafts = false): Promise<PortfolioDatabase> {
  if (!isSupabaseConfigured()) {
    const db = await ensureLocalDb();
    return {
      ...db,
      posts: includeDrafts
        ? db.posts
        : db.posts.filter((p) => p.status === "published"),
      inquiries: includeDrafts ? db.inquiries : [],
    };
  }

  const seeded = await ensureSupabaseSeeded();
  const supabase = await getReadSupabase();
  if (!supabase) return structuredClone(DEFAULT_SEED_DATA);

  const [
    profileRes,
    expRes,
    skillsRes,
    projRes,
    campRes,
    csRes,
    achRes,
    postsRes,
    inqRes,
  ] = await Promise.all([
    supabase.from("profile").select("data").eq("id", "main").maybeSingle(),
    supabase.from("experiences").select("*").order("sort_order", { ascending: true }),
    supabase.from("skills").select("*").order("sort_order", { ascending: true }),
    supabase.from("projects").select("*").order("created_at", { ascending: false }),
    supabase.from("campaigns").select("*").order("month", { ascending: true }),
    supabase.from("case_studies").select("*").order("published_at", { ascending: false }),
    supabase.from("achievements").select("*").order("sort_order", { ascending: true }),
    includeDrafts
      ? supabase.from("posts").select("*").order("published_at", { ascending: false })
      : supabase
          .from("posts")
          .select("*")
          .eq("status", "published")
          .order("published_at", { ascending: false }),
    includeDrafts
      ? supabase.from("inquiries").select("*").order("created_at", { ascending: false })
      : Promise.resolve({ data: [], error: null }),
  ]);

  const seed = DEFAULT_SEED_DATA;
  const useSeedFallback = !seeded && !profileRes.data;

  const profile: ProfileData =
    (profileRes.data?.data as ProfileData | undefined) ?? seed.profile;

  const experiences: ExperienceItem[] =
    expRes.data && !expRes.error
      ? expRes.data.length > 0 || !useSeedFallback
        ? expRes.data.map(mapExperienceRow)
        : seed.experiences
      : seed.experiences;

  const skills: SkillItem[] =
    skillsRes.data && !skillsRes.error
      ? skillsRes.data.length > 0 || !useSeedFallback
        ? skillsRes.data.map(mapSkillRow)
        : seed.skills
      : seed.skills;

  const projects: ProjectItem[] =
    projRes.data && !projRes.error
      ? projRes.data.length > 0 || !useSeedFallback
        ? projRes.data.map(mapProjectRow)
        : seed.projects
      : seed.projects;

  const campaigns: CampaignMetric[] =
    campRes.data && !campRes.error
      ? campRes.data.length > 0 || !useSeedFallback
        ? campRes.data.map(mapCampaignRow)
        : seed.campaigns
      : seed.campaigns;

  const caseStudies: CaseStudyItem[] =
    csRes.data && !csRes.error
      ? csRes.data.length > 0 || !useSeedFallback
        ? csRes.data.map(mapCaseStudyRow)
        : seed.caseStudies
      : seed.caseStudies;

  const achievements: AchievementStat[] =
    achRes.data && !achRes.error
      ? achRes.data.length > 0 || !useSeedFallback
        ? achRes.data.map(mapAchievementRow)
        : seed.achievements
      : seed.achievements;

  const posts: BlogPost[] =
    postsRes.data && !postsRes.error
      ? postsRes.data.length > 0 || !useSeedFallback
        ? postsRes.data.map(mapPostRow)
        : seed.posts
      : seed.posts;

  const inquiries: ContactInquiry[] =
    inqRes.data ? inqRes.data.map(mapInquiryRow) : [];

  return {
    profile,
    experiences,
    skills,
    projects,
    campaigns,
    caseStudies,
    achievements,
    posts,
    inquiries,
  };
}

// ============================================================================
// PROFILE
// ============================================================================
export async function getProfile(): Promise<ProfileData> {
  if (!isSupabaseConfigured()) {
    const db = await ensureLocalDb();
    return db.profile;
  }
  const supabase = await getReadSupabase();
  if (!supabase) return DEFAULT_SEED_DATA.profile;
  const { data } = await supabase
    .from("profile")
    .select("data")
    .eq("id", "main")
    .maybeSingle();
  return (data?.data as ProfileData | undefined) ?? DEFAULT_SEED_DATA.profile;
}

export async function updateProfile(
  patch: Partial<ProfileData>
): Promise<ProfileData> {
  if (!isSupabaseConfigured()) {
    return mutateLocalDb((db) => {
      db.profile = {
        ...db.profile,
        ...patch,
        socialLinks: {
          ...db.profile.socialLinks,
          ...(patch.socialLinks ?? {}),
        },
        updatedAt: new Date().toISOString(),
      };
      return db.profile;
    });
  }

  const supabase = await getWriteSupabase();
  if (!supabase) throw new Error("Supabase write client unavailable");
  const current = await getProfile();
  const next: ProfileData = {
    ...current,
    ...patch,
    socialLinks: {
      ...current.socialLinks,
      ...(patch.socialLinks ?? {}),
    },
    updatedAt: new Date().toISOString(),
  };
  const { error } = await supabase
    .from("profile")
    .upsert({ id: "main", data: next, updated_at: next.updatedAt });
  if (error) throw new Error(error.message);
  return next;
}

// ============================================================================
// EXPERIENCES
// ============================================================================
export async function listExperiences(): Promise<ExperienceItem[]> {
  if (!isSupabaseConfigured()) {
    const db = await ensureLocalDb();
    return [...db.experiences].sort((a, b) => a.sortOrder - b.sortOrder);
  }
  const seeded = await ensureSupabaseSeeded();
  const supabase = await getReadSupabase();
  if (!supabase) return DEFAULT_SEED_DATA.experiences;
  const { data, error } = await supabase
    .from("experiences")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error || (!seeded && (!data || data.length === 0))) {
    return DEFAULT_SEED_DATA.experiences;
  }
  return (data ?? []).map(mapExperienceRow);
}

export async function createExperience(
  input: Omit<ExperienceItem, "id">
): Promise<ExperienceItem> {
  const item: ExperienceItem = { ...input, id: crypto.randomUUID() };
  if (!isSupabaseConfigured()) {
    return mutateLocalDb((db) => {
      db.experiences.push(item);
      return item;
    });
  }
  const supabase = await getWriteSupabase();
  if (!supabase) throw new Error("Supabase write client unavailable");
  const { data, error } = await supabase
    .from("experiences")
    .insert({
      company_name: item.companyName,
      job_title: item.jobTitle,
      duration: item.duration,
      location: item.location,
      responsibilities: item.responsibilities,
      platforms_managed: item.platformsManaged,
      key_achievements: item.keyAchievements,
      performance_metrics: item.performanceMetrics,
      company_logo_url: item.companyLogoUrl,
      sort_order: item.sortOrder,
      is_demo: item.isDemo,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapExperienceRow(data);
}

export async function updateExperience(
  id: string,
  patch: Partial<ExperienceItem>
): Promise<ExperienceItem> {
  if (!isSupabaseConfigured()) {
    return mutateLocalDb((db) => {
      const idx = db.experiences.findIndex((e) => e.id === id);
      if (idx === -1) throw new Error("NOT_FOUND");
      db.experiences[idx] = { ...db.experiences[idx], ...patch, id };
      return db.experiences[idx];
    });
  }
  const supabase = await getWriteSupabase();
  if (!supabase) throw new Error("Supabase write client unavailable");
  const payload: Record<string, unknown> = {};
  if (patch.companyName !== undefined) payload.company_name = patch.companyName;
  if (patch.jobTitle !== undefined) payload.job_title = patch.jobTitle;
  if (patch.duration !== undefined) payload.duration = patch.duration;
  if (patch.location !== undefined) payload.location = patch.location;
  if (patch.responsibilities !== undefined) payload.responsibilities = patch.responsibilities;
  if (patch.platformsManaged !== undefined) payload.platforms_managed = patch.platformsManaged;
  if (patch.keyAchievements !== undefined) payload.key_achievements = patch.keyAchievements;
  if (patch.performanceMetrics !== undefined) payload.performance_metrics = patch.performanceMetrics;
  if (patch.companyLogoUrl !== undefined) payload.company_logo_url = patch.companyLogoUrl;
  if (patch.sortOrder !== undefined) payload.sort_order = patch.sortOrder;
  if (patch.isDemo !== undefined) payload.is_demo = patch.isDemo;

  const { data, error } = await supabase
    .from("experiences")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapExperienceRow(data);
}

export async function deleteExperience(id: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    return mutateLocalDb((db) => {
      const before = db.experiences.length;
      db.experiences = db.experiences.filter((e) => e.id !== id);
      if (db.experiences.length === before) throw new Error("NOT_FOUND");
    });
  }
  const supabase = await getWriteSupabase();
  if (!supabase) throw new Error("Supabase write client unavailable");
  const { error } = await supabase.from("experiences").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ============================================================================
// SKILLS
// ============================================================================
export async function listSkills(): Promise<SkillItem[]> {
  if (!isSupabaseConfigured()) {
    const db = await ensureLocalDb();
    return [...db.skills].sort((a, b) => a.sortOrder - b.sortOrder);
  }
  const seeded = await ensureSupabaseSeeded();
  const supabase = await getReadSupabase();
  if (!supabase) return DEFAULT_SEED_DATA.skills;
  const { data, error } = await supabase
    .from("skills")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error || (!seeded && (!data || data.length === 0))) {
    return DEFAULT_SEED_DATA.skills;
  }
  return (data ?? []).map(mapSkillRow);
}

export async function createSkill(input: Omit<SkillItem, "id">): Promise<SkillItem> {
  const item: SkillItem = { ...input, id: crypto.randomUUID() };
  if (!isSupabaseConfigured()) {
    return mutateLocalDb((db) => {
      db.skills.push(item);
      return item;
    });
  }
  const supabase = await getWriteSupabase();
  if (!supabase) throw new Error("Supabase write client unavailable");
  const { data, error } = await supabase
    .from("skills")
    .insert({
      name: item.name,
      category: item.category,
      proficiency: item.proficiency,
      description: item.description,
      sort_order: item.sortOrder,
      is_demo: item.isDemo,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapSkillRow(data);
}

export async function updateSkill(
  id: string,
  patch: Partial<SkillItem>
): Promise<SkillItem> {
  if (!isSupabaseConfigured()) {
    return mutateLocalDb((db) => {
      const idx = db.skills.findIndex((s) => s.id === id);
      if (idx === -1) throw new Error("NOT_FOUND");
      db.skills[idx] = { ...db.skills[idx], ...patch, id };
      return db.skills[idx];
    });
  }
  const supabase = await getWriteSupabase();
  if (!supabase) throw new Error("Supabase write client unavailable");
  const payload: Record<string, unknown> = {};
  if (patch.name !== undefined) payload.name = patch.name;
  if (patch.category !== undefined) payload.category = patch.category;
  if (patch.proficiency !== undefined) payload.proficiency = patch.proficiency;
  if (patch.description !== undefined) payload.description = patch.description;
  if (patch.sortOrder !== undefined) payload.sort_order = patch.sortOrder;
  if (patch.isDemo !== undefined) payload.is_demo = patch.isDemo;
  const { data, error } = await supabase
    .from("skills")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapSkillRow(data);
}

export async function deleteSkill(id: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    return mutateLocalDb((db) => {
      const before = db.skills.length;
      db.skills = db.skills.filter((s) => s.id !== id);
      if (db.skills.length === before) throw new Error("NOT_FOUND");
    });
  }
  const supabase = await getWriteSupabase();
  if (!supabase) throw new Error("Supabase write client unavailable");
  const { error } = await supabase.from("skills").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ============================================================================
// PROJECTS
// ============================================================================
export async function listProjects(): Promise<ProjectItem[]> {
  if (!isSupabaseConfigured()) {
    const db = await ensureLocalDb();
    return [...db.projects].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const seeded = await ensureSupabaseSeeded();
  const supabase = await getReadSupabase();
  if (!supabase) return DEFAULT_SEED_DATA.projects;
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("created_at", { ascending: false });
  if (error || (!seeded && (!data || data.length === 0))) {
    return DEFAULT_SEED_DATA.projects;
  }
  return (data ?? []).map(mapProjectRow);
}

export async function createProject(
  input: Omit<ProjectItem, "id" | "createdAt" | "updatedAt" | "slug"> & { slug?: string }
): Promise<ProjectItem> {
  const now = new Date().toISOString();
  const item: ProjectItem = {
    ...input,
    id: crypto.randomUUID(),
    slug: input.slug?.trim() || `${slugify(input.title)}-${Date.now().toString(36)}`,
    createdAt: now,
    updatedAt: now,
  };
  if (!isSupabaseConfigured()) {
    return mutateLocalDb((db) => {
      db.projects.unshift(item);
      return item;
    });
  }
  const supabase = await getWriteSupabase();
  if (!supabase) throw new Error("Supabase write client unavailable");
  const { data, error } = await supabase
    .from("projects")
    .insert({
      slug: item.slug,
      title: item.title,
      category: item.category,
      description: item.description,
      cover_image: item.coverImage,
      objective: item.objective,
      strategy: item.strategy,
      execution: item.execution,
      tools_used: item.toolsUsed,
      results: item.results,
      key_learnings: item.keyLearnings,
      supporting_media: item.supportingMedia,
      featured: item.featured,
      is_demo: item.isDemo,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapProjectRow(data);
}

export async function updateProject(
  id: string,
  patch: Partial<ProjectItem>
): Promise<ProjectItem> {
  const now = new Date().toISOString();
  if (!isSupabaseConfigured()) {
    return mutateLocalDb((db) => {
      const idx = db.projects.findIndex((p) => p.id === id);
      if (idx === -1) throw new Error("NOT_FOUND");
      db.projects[idx] = { ...db.projects[idx], ...patch, id, updatedAt: now };
      return db.projects[idx];
    });
  }
  const supabase = await getWriteSupabase();
  if (!supabase) throw new Error("Supabase write client unavailable");
  const payload: Record<string, unknown> = { updated_at: now };
  if (patch.title !== undefined) payload.title = patch.title;
  if (patch.slug !== undefined) payload.slug = patch.slug;
  if (patch.category !== undefined) payload.category = patch.category;
  if (patch.description !== undefined) payload.description = patch.description;
  if (patch.coverImage !== undefined) payload.cover_image = patch.coverImage;
  if (patch.objective !== undefined) payload.objective = patch.objective;
  if (patch.strategy !== undefined) payload.strategy = patch.strategy;
  if (patch.execution !== undefined) payload.execution = patch.execution;
  if (patch.toolsUsed !== undefined) payload.tools_used = patch.toolsUsed;
  if (patch.results !== undefined) payload.results = patch.results;
  if (patch.keyLearnings !== undefined) payload.key_learnings = patch.keyLearnings;
  if (patch.supportingMedia !== undefined) payload.supporting_media = patch.supportingMedia;
  if (patch.featured !== undefined) payload.featured = patch.featured;
  if (patch.isDemo !== undefined) payload.is_demo = patch.isDemo;

  const { data, error } = await supabase
    .from("projects")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapProjectRow(data);
}

export async function deleteProject(id: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    return mutateLocalDb((db) => {
      const before = db.projects.length;
      db.projects = db.projects.filter((p) => p.id !== id);
      if (db.projects.length === before) throw new Error("NOT_FOUND");
    });
  }
  const supabase = await getWriteSupabase();
  if (!supabase) throw new Error("Supabase write client unavailable");
  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ============================================================================
// CAMPAIGNS
// ============================================================================
export async function listCampaigns(): Promise<CampaignMetric[]> {
  if (!isSupabaseConfigured()) {
    const db = await ensureLocalDb();
    return [...db.campaigns].sort((a, b) => a.month.localeCompare(b.month));
  }
  const seeded = await ensureSupabaseSeeded();
  const supabase = await getReadSupabase();
  if (!supabase) return DEFAULT_SEED_DATA.campaigns;
  const { data, error } = await supabase
    .from("campaigns")
    .select("*")
    .order("month", { ascending: true });
  if (error || (!seeded && (!data || data.length === 0))) {
    return DEFAULT_SEED_DATA.campaigns;
  }
  return (data ?? []).map(mapCampaignRow);
}

function normalizeCampaignDerivedFields(
  input: Partial<CampaignMetric> & {
    adSpend: number;
    revenue: number;
    impressions: number;
    clicks: number;
    orders: number;
  }
) {
  const roas =
    input.roas && input.roas > 0
      ? Number(input.roas.toFixed(2))
      : input.adSpend > 0
      ? Number((input.revenue / input.adSpend).toFixed(2))
      : 0;
  const acos =
    input.acos && input.acos > 0
      ? Number(input.acos.toFixed(2))
      : input.revenue > 0
      ? Number(((input.adSpend / input.revenue) * 100).toFixed(2))
      : 0;
  const ctr =
    input.ctr && input.ctr > 0
      ? Number(input.ctr.toFixed(2))
      : input.impressions > 0
      ? Number(((input.clicks / input.impressions) * 100).toFixed(2))
      : 0;
  const cpc =
    input.cpc && input.cpc > 0
      ? Number(input.cpc.toFixed(2))
      : input.clicks > 0
      ? Number((input.adSpend / input.clicks).toFixed(2))
      : 0;
  const conversionRate =
    input.conversionRate && input.conversionRate > 0
      ? Number(input.conversionRate.toFixed(2))
      : input.clicks > 0
      ? Number(((input.orders / input.clicks) * 100).toFixed(2))
      : 0;

  return { roas, acos, ctr, cpc, conversionRate };
}

export async function createCampaign(
  input: Omit<CampaignMetric, "id" | "createdAt">
): Promise<CampaignMetric> {
  const derived = normalizeCampaignDerivedFields(input);
  const item: CampaignMetric = {
    ...input,
    ...derived,
    id: crypto.randomUUID(),
    createdAt: new Date().toISOString(),
  };
  if (!isSupabaseConfigured()) {
    return mutateLocalDb((db) => {
      db.campaigns.push(item);
      return item;
    });
  }
  const supabase = await getWriteSupabase();
  if (!supabase) throw new Error("Supabase write client unavailable");
  const { data, error } = await supabase
    .from("campaigns")
    .insert({
      campaign_name: item.campaignName,
      platform: item.platform,
      duration: item.duration,
      month: item.month,
      ad_spend: item.adSpend,
      revenue: item.revenue,
      roas: item.roas,
      acos: item.acos,
      tacos: item.tacos,
      impressions: item.impressions,
      clicks: item.clicks,
      ctr: item.ctr,
      cpc: item.cpc,
      orders: item.orders,
      conversion_rate: item.conversionRate,
      currency: item.currency,
      notes: item.notes,
      is_demo: item.isDemo,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapCampaignRow(data);
}

export async function updateCampaign(
  id: string,
  patch: Partial<CampaignMetric>
): Promise<CampaignMetric> {
  if (!isSupabaseConfigured()) {
    return mutateLocalDb((db) => {
      const idx = db.campaigns.findIndex((c) => c.id === id);
      if (idx === -1) throw new Error("NOT_FOUND");
      const merged = { ...db.campaigns[idx], ...patch, id };
      const derived = normalizeCampaignDerivedFields(merged);
      db.campaigns[idx] = { ...merged, ...derived };
      return db.campaigns[idx];
    });
  }
  const supabase = await getWriteSupabase();
  if (!supabase) throw new Error("Supabase write client unavailable");
  const payload: Record<string, unknown> = {};
  if (patch.campaignName !== undefined) payload.campaign_name = patch.campaignName;
  if (patch.platform !== undefined) payload.platform = patch.platform;
  if (patch.duration !== undefined) payload.duration = patch.duration;
  if (patch.month !== undefined) payload.month = patch.month;
  if (patch.adSpend !== undefined) payload.ad_spend = patch.adSpend;
  if (patch.revenue !== undefined) payload.revenue = patch.revenue;
  if (patch.roas !== undefined) payload.roas = patch.roas;
  if (patch.acos !== undefined) payload.acos = patch.acos;
  if (patch.tacos !== undefined) payload.tacos = patch.tacos;
  if (patch.impressions !== undefined) payload.impressions = patch.impressions;
  if (patch.clicks !== undefined) payload.clicks = patch.clicks;
  if (patch.ctr !== undefined) payload.ctr = patch.ctr;
  if (patch.cpc !== undefined) payload.cpc = patch.cpc;
  if (patch.orders !== undefined) payload.orders = patch.orders;
  if (patch.conversionRate !== undefined) payload.conversion_rate = patch.conversionRate;
  if (patch.currency !== undefined) payload.currency = patch.currency;
  if (patch.notes !== undefined) payload.notes = patch.notes;
  if (patch.isDemo !== undefined) payload.is_demo = patch.isDemo;

  const { data, error } = await supabase
    .from("campaigns")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapCampaignRow(data);
}

export async function deleteCampaign(id: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    return mutateLocalDb((db) => {
      const before = db.campaigns.length;
      db.campaigns = db.campaigns.filter((c) => c.id !== id);
      if (db.campaigns.length === before) throw new Error("NOT_FOUND");
    });
  }
  const supabase = await getWriteSupabase();
  if (!supabase) throw new Error("Supabase write client unavailable");
  const { error } = await supabase.from("campaigns").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ============================================================================
// CASE STUDIES
// ============================================================================
export async function listCaseStudies(): Promise<CaseStudyItem[]> {
  if (!isSupabaseConfigured()) {
    const db = await ensureLocalDb();
    return [...db.caseStudies].sort((a, b) =>
      b.publishedAt.localeCompare(a.publishedAt)
    );
  }
  const seeded = await ensureSupabaseSeeded();
  const supabase = await getReadSupabase();
  if (!supabase) return DEFAULT_SEED_DATA.caseStudies;
  const { data, error } = await supabase
    .from("case_studies")
    .select("*")
    .order("published_at", { ascending: false });
  if (error || (!seeded && (!data || data.length === 0))) {
    return DEFAULT_SEED_DATA.caseStudies;
  }
  return (data ?? []).map(mapCaseStudyRow);
}

export async function getCaseStudyBySlug(slug: string): Promise<CaseStudyItem | null> {
  const all = await listCaseStudies();
  return all.find((cs) => cs.slug === slug || cs.id === slug) ?? null;
}

export async function createCaseStudy(
  input: Omit<CaseStudyItem, "id" | "publishedAt" | "slug"> & { slug?: string }
): Promise<CaseStudyItem> {
  const item: CaseStudyItem = {
    ...input,
    id: crypto.randomUUID(),
    slug: input.slug?.trim() || `${slugify(input.title)}-${Date.now().toString(36)}`,
    publishedAt: new Date().toISOString(),
  };
  if (!isSupabaseConfigured()) {
    return mutateLocalDb((db) => {
      db.caseStudies.unshift(item);
      return item;
    });
  }
  const supabase = await getWriteSupabase();
  if (!supabase) throw new Error("Supabase write client unavailable");
  const { data, error } = await supabase
    .from("case_studies")
    .insert({
      slug: item.slug,
      title: item.title,
      subtitle: item.subtitle,
      client_or_brand: item.clientOrBrand,
      platform: item.platform,
      duration: item.duration,
      cover_image: item.coverImage,
      business_challenge: item.businessChallenge,
      initial_situation: item.initialSituation,
      marketing_objective: item.marketingObjective,
      strategy_developed: item.strategyDeveloped,
      execution_process: item.executionProcess,
      campaign_optimization: item.campaignOptimization,
      performance_results: item.performanceResults,
      key_learnings: item.keyLearnings,
      metrics_highlight: item.metricsHighlight,
      supporting_assets: item.supportingAssets,
      is_demo: item.isDemo,
      published_at: item.publishedAt,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapCaseStudyRow(data);
}

export async function updateCaseStudy(
  id: string,
  patch: Partial<CaseStudyItem>
): Promise<CaseStudyItem> {
  if (!isSupabaseConfigured()) {
    return mutateLocalDb((db) => {
      const idx = db.caseStudies.findIndex((c) => c.id === id);
      if (idx === -1) throw new Error("NOT_FOUND");
      db.caseStudies[idx] = { ...db.caseStudies[idx], ...patch, id };
      return db.caseStudies[idx];
    });
  }
  const supabase = await getWriteSupabase();
  if (!supabase) throw new Error("Supabase write client unavailable");
  const payload: Record<string, unknown> = {};
  if (patch.title !== undefined) payload.title = patch.title;
  if (patch.slug !== undefined) payload.slug = patch.slug;
  if (patch.subtitle !== undefined) payload.subtitle = patch.subtitle;
  if (patch.clientOrBrand !== undefined) payload.client_or_brand = patch.clientOrBrand;
  if (patch.platform !== undefined) payload.platform = patch.platform;
  if (patch.duration !== undefined) payload.duration = patch.duration;
  if (patch.coverImage !== undefined) payload.cover_image = patch.coverImage;
  if (patch.businessChallenge !== undefined) payload.business_challenge = patch.businessChallenge;
  if (patch.initialSituation !== undefined) payload.initial_situation = patch.initialSituation;
  if (patch.marketingObjective !== undefined) payload.marketing_objective = patch.marketingObjective;
  if (patch.strategyDeveloped !== undefined) payload.strategy_developed = patch.strategyDeveloped;
  if (patch.executionProcess !== undefined) payload.execution_process = patch.executionProcess;
  if (patch.campaignOptimization !== undefined) payload.campaign_optimization = patch.campaignOptimization;
  if (patch.performanceResults !== undefined) payload.performance_results = patch.performanceResults;
  if (patch.keyLearnings !== undefined) payload.key_learnings = patch.keyLearnings;
  if (patch.metricsHighlight !== undefined) payload.metrics_highlight = patch.metricsHighlight;
  if (patch.supportingAssets !== undefined) payload.supporting_assets = patch.supportingAssets;
  if (patch.isDemo !== undefined) payload.is_demo = patch.isDemo;

  const { data, error } = await supabase
    .from("case_studies")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapCaseStudyRow(data);
}

export async function deleteCaseStudy(id: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    return mutateLocalDb((db) => {
      const before = db.caseStudies.length;
      db.caseStudies = db.caseStudies.filter((c) => c.id !== id);
      if (db.caseStudies.length === before) throw new Error("NOT_FOUND");
    });
  }
  const supabase = await getWriteSupabase();
  if (!supabase) throw new Error("Supabase write client unavailable");
  const { error } = await supabase.from("case_studies").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ============================================================================
// ACHIEVEMENTS
// ============================================================================
export async function listAchievements(): Promise<AchievementStat[]> {
  if (!isSupabaseConfigured()) {
    const db = await ensureLocalDb();
    return [...db.achievements].sort((a, b) => a.sortOrder - b.sortOrder);
  }
  const seeded = await ensureSupabaseSeeded();
  const supabase = await getReadSupabase();
  if (!supabase) return DEFAULT_SEED_DATA.achievements;
  const { data, error } = await supabase
    .from("achievements")
    .select("*")
    .order("sort_order", { ascending: true });
  if (error || (!seeded && (!data || data.length === 0))) {
    return DEFAULT_SEED_DATA.achievements;
  }
  return (data ?? []).map(mapAchievementRow);
}

export async function createAchievement(
  input: Omit<AchievementStat, "id">
): Promise<AchievementStat> {
  const item: AchievementStat = { ...input, id: crypto.randomUUID() };
  if (!isSupabaseConfigured()) {
    return mutateLocalDb((db) => {
      db.achievements.push(item);
      return item;
    });
  }
  const supabase = await getWriteSupabase();
  if (!supabase) throw new Error("Supabase write client unavailable");
  const { data, error } = await supabase
    .from("achievements")
    .insert({
      label: item.label,
      numeric_value: item.numericValue,
      prefix: item.prefix,
      suffix: item.suffix,
      subtitle: item.subtitle,
      icon: item.icon,
      verified: item.verified,
      is_demo: item.isDemo,
      sort_order: item.sortOrder,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapAchievementRow(data);
}

export async function updateAchievement(
  id: string,
  patch: Partial<AchievementStat>
): Promise<AchievementStat> {
  if (!isSupabaseConfigured()) {
    return mutateLocalDb((db) => {
      const idx = db.achievements.findIndex((a) => a.id === id);
      if (idx === -1) throw new Error("NOT_FOUND");
      db.achievements[idx] = { ...db.achievements[idx], ...patch, id };
      return db.achievements[idx];
    });
  }
  const supabase = await getWriteSupabase();
  if (!supabase) throw new Error("Supabase write client unavailable");
  const payload: Record<string, unknown> = {};
  if (patch.label !== undefined) payload.label = patch.label;
  if (patch.numericValue !== undefined) payload.numeric_value = patch.numericValue;
  if (patch.prefix !== undefined) payload.prefix = patch.prefix;
  if (patch.suffix !== undefined) payload.suffix = patch.suffix;
  if (patch.subtitle !== undefined) payload.subtitle = patch.subtitle;
  if (patch.icon !== undefined) payload.icon = patch.icon;
  if (patch.verified !== undefined) payload.verified = patch.verified;
  if (patch.isDemo !== undefined) payload.is_demo = patch.isDemo;
  if (patch.sortOrder !== undefined) payload.sort_order = patch.sortOrder;

  const { data, error } = await supabase
    .from("achievements")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapAchievementRow(data);
}

export async function deleteAchievement(id: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    return mutateLocalDb((db) => {
      const before = db.achievements.length;
      db.achievements = db.achievements.filter((a) => a.id !== id);
      if (db.achievements.length === before) throw new Error("NOT_FOUND");
    });
  }
  const supabase = await getWriteSupabase();
  if (!supabase) throw new Error("Supabase write client unavailable");
  const { error } = await supabase.from("achievements").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ============================================================================
// BLOG POSTS
// ============================================================================
export async function listPosts(includeDrafts = false): Promise<BlogPost[]> {
  if (!isSupabaseConfigured()) {
    const db = await ensureLocalDb();
    const filtered = includeDrafts
      ? db.posts
      : db.posts.filter((p) => p.status === "published");
    return [...filtered].sort((a, b) =>
      b.publishedAt.localeCompare(a.publishedAt)
    );
  }
  const seeded = await ensureSupabaseSeeded();
  const supabase = await getReadSupabase();
  if (!supabase) return DEFAULT_SEED_DATA.posts;
  const query = supabase
    .from("posts")
    .select("*")
    .order("published_at", { ascending: false });
  const { data, error } = includeDrafts
    ? await query
    : await query.eq("status", "published");
  if (error || (!seeded && (!data || data.length === 0))) {
    return DEFAULT_SEED_DATA.posts;
  }
  return (data ?? []).map(mapPostRow);
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const posts = await listPosts(true);
  return posts.find((p) => p.slug === slug || p.id === slug) ?? null;
}

export async function createPost(
  input: Omit<BlogPost, "id" | "slug" | "publishedAt"> & {
    slug?: string;
    publishedAt?: string;
  }
): Promise<BlogPost> {
  const item: BlogPost = {
    ...input,
    id: crypto.randomUUID(),
    slug: input.slug?.trim() || `${slugify(input.title)}-${Date.now().toString(36)}`,
    publishedAt: input.publishedAt || new Date().toISOString(),
  };
  if (!isSupabaseConfigured()) {
    return mutateLocalDb((db) => {
      db.posts.unshift(item);
      return item;
    });
  }
  const supabase = await getWriteSupabase();
  if (!supabase) throw new Error("Supabase write client unavailable");
  const { data, error } = await supabase
    .from("posts")
    .insert({
      slug: item.slug,
      title: item.title,
      excerpt: item.excerpt,
      content: item.content,
      featured_image: item.featuredImage,
      category: item.category,
      tags: item.tags,
      seo_title: item.seoTitle,
      seo_description: item.seoDescription,
      published_at: item.publishedAt,
      status: item.status,
      reading_time: item.readingTime,
      is_demo: item.isDemo,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapPostRow(data);
}

export async function updatePost(
  id: string,
  patch: Partial<BlogPost>
): Promise<BlogPost> {
  if (!isSupabaseConfigured()) {
    return mutateLocalDb((db) => {
      const idx = db.posts.findIndex((p) => p.id === id);
      if (idx === -1) throw new Error("NOT_FOUND");
      db.posts[idx] = { ...db.posts[idx], ...patch, id };
      return db.posts[idx];
    });
  }
  const supabase = await getWriteSupabase();
  if (!supabase) throw new Error("Supabase write client unavailable");
  const payload: Record<string, unknown> = {};
  if (patch.title !== undefined) payload.title = patch.title;
  if (patch.slug !== undefined) payload.slug = patch.slug;
  if (patch.excerpt !== undefined) payload.excerpt = patch.excerpt;
  if (patch.content !== undefined) payload.content = patch.content;
  if (patch.featuredImage !== undefined) payload.featured_image = patch.featuredImage;
  if (patch.category !== undefined) payload.category = patch.category;
  if (patch.tags !== undefined) payload.tags = patch.tags;
  if (patch.seoTitle !== undefined) payload.seo_title = patch.seoTitle;
  if (patch.seoDescription !== undefined) payload.seo_description = patch.seoDescription;
  if (patch.publishedAt !== undefined) payload.published_at = patch.publishedAt;
  if (patch.status !== undefined) payload.status = patch.status;
  if (patch.readingTime !== undefined) payload.reading_time = patch.readingTime;
  if (patch.isDemo !== undefined) payload.is_demo = patch.isDemo;

  const { data, error } = await supabase
    .from("posts")
    .update(payload)
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapPostRow(data);
}

export async function deletePost(id: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    return mutateLocalDb((db) => {
      const before = db.posts.length;
      db.posts = db.posts.filter((p) => p.id !== id);
      if (db.posts.length === before) throw new Error("NOT_FOUND");
    });
  }
  const supabase = await getWriteSupabase();
  if (!supabase) throw new Error("Supabase write client unavailable");
  const { error } = await supabase.from("posts").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ============================================================================
// CONTACT INQUIRIES
// ============================================================================
export async function listInquiries(): Promise<ContactInquiry[]> {
  if (!isSupabaseConfigured()) {
    const db = await ensureLocalDb();
    return [...db.inquiries].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
  const supabase = await getWriteSupabase();
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("inquiries")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw new Error(error.message);
  return (data ?? []).map(mapInquiryRow);
}

export async function createInquiry(
  input: Omit<ContactInquiry, "id" | "status" | "createdAt">
): Promise<ContactInquiry> {
  const item: ContactInquiry = {
    ...input,
    id: crypto.randomUUID(),
    status: "new",
    createdAt: new Date().toISOString(),
  };
  if (!isSupabaseConfigured()) {
    return mutateLocalDb((db) => {
      db.inquiries.unshift(item);
      return item;
    });
  }
  const supabase = createPublicSupabaseClient();
  if (!supabase) throw new Error("Supabase client unavailable");
  const { data, error } = await supabase
    .from("inquiries")
    .insert({
      name: item.name,
      email: item.email,
      company: item.company,
      inquiry_type: item.inquiryType,
      message: item.message,
      status: item.status,
    })
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapInquiryRow(data);
}

export async function updateInquiryStatus(
  id: string,
  status: ContactInquiry["status"]
): Promise<ContactInquiry> {
  if (!isSupabaseConfigured()) {
    return mutateLocalDb((db) => {
      const idx = db.inquiries.findIndex((i) => i.id === id);
      if (idx === -1) throw new Error("NOT_FOUND");
      db.inquiries[idx].status = status;
      return db.inquiries[idx];
    });
  }
  const supabase = await getWriteSupabase();
  if (!supabase) throw new Error("Supabase write client unavailable");
  const { data, error } = await supabase
    .from("inquiries")
    .update({ status })
    .eq("id", id)
    .select("*")
    .single();
  if (error) throw new Error(error.message);
  return mapInquiryRow(data);
}

export async function deleteInquiry(id: string): Promise<void> {
  if (!isSupabaseConfigured()) {
    return mutateLocalDb((db) => {
      const before = db.inquiries.length;
      db.inquiries = db.inquiries.filter((i) => i.id !== id);
      if (db.inquiries.length === before) throw new Error("NOT_FOUND");
    });
  }
  const supabase = await getWriteSupabase();
  if (!supabase) throw new Error("Supabase write client unavailable");
  const { error } = await supabase.from("inquiries").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

// ============================================================================
// CLEAR DEMO DATA UTILITY (Admin Convenience)
// ============================================================================
export async function clearDemoRecords(): Promise<{ cleared: boolean }> {
  if (!isSupabaseConfigured()) {
    await mutateLocalDb((db) => {
      db.experiences = db.experiences.filter((e) => !e.isDemo);
      db.projects = db.projects.filter((p) => !p.isDemo);
      db.campaigns = db.campaigns.filter((c) => !c.isDemo);
      db.caseStudies = db.caseStudies.filter((c) => !c.isDemo);
      db.achievements = db.achievements.filter((a) => !a.isDemo);
      db.posts = db.posts.filter((p) => !p.isDemo);
    });
    return { cleared: true };
  }
  await ensureSupabaseSeeded();
  const supabase = await getWriteSupabase();
  if (!supabase) throw new Error("Supabase write client unavailable");
  await Promise.all([
    supabase.from("experiences").delete().eq("is_demo", true),
    supabase.from("projects").delete().eq("is_demo", true),
    supabase.from("campaigns").delete().eq("is_demo", true),
    supabase.from("case_studies").delete().eq("is_demo", true),
    supabase.from("achievements").delete().eq("is_demo", true),
    supabase.from("posts").delete().eq("is_demo", true),
  ]);
  return { cleared: true };
}

// ============================================================================
// ROW MAPPERS (SUPABASE SNAKE_CASE -> APP CAMELCASE)
// ============================================================================
/* eslint-disable @typescript-eslint/no-explicit-any */
function mapExperienceRow(row: any): ExperienceItem {
  return {
    id: row.id,
    companyName: row.company_name,
    jobTitle: row.job_title,
    duration: row.duration,
    location: row.location ?? "",
    responsibilities: row.responsibilities ?? [],
    platformsManaged: row.platforms_managed ?? [],
    keyAchievements: row.key_achievements ?? [],
    performanceMetrics: row.performance_metrics ?? [],
    companyLogoUrl: row.company_logo_url ?? "",
    sortOrder: Number(row.sort_order ?? 0),
    isDemo: Boolean(row.is_demo),
  };
}

function mapSkillRow(row: any): SkillItem {
  return {
    id: row.id,
    name: row.name,
    category: row.category,
    proficiency: Number(row.proficiency ?? 85),
    description: row.description ?? "",
    sortOrder: Number(row.sort_order ?? 0),
    isDemo: Boolean(row.is_demo),
  };
}

function mapProjectRow(row: any): ProjectItem {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    category: row.category,
    description: row.description,
    coverImage: row.cover_image ?? "",
    objective: row.objective ?? "",
    strategy: row.strategy ?? "",
    execution: row.execution ?? "",
    toolsUsed: row.tools_used ?? [],
    results: row.results ?? "",
    keyLearnings: row.key_learnings ?? "",
    supportingMedia: row.supporting_media ?? [],
    featured: Boolean(row.featured),
    isDemo: Boolean(row.is_demo),
    createdAt: row.created_at ?? new Date().toISOString(),
    updatedAt: row.updated_at ?? new Date().toISOString(),
  };
}

function mapCampaignRow(row: any): CampaignMetric {
  return {
    id: row.id,
    campaignName: row.campaign_name,
    platform: row.platform,
    duration: row.duration,
    month: row.month,
    adSpend: Number(row.ad_spend ?? 0),
    revenue: Number(row.revenue ?? 0),
    roas: Number(row.roas ?? 0),
    acos: Number(row.acos ?? 0),
    tacos: Number(row.tacos ?? 0),
    impressions: Number(row.impressions ?? 0),
    clicks: Number(row.clicks ?? 0),
    ctr: Number(row.ctr ?? 0),
    cpc: Number(row.cpc ?? 0),
    orders: Number(row.orders ?? 0),
    conversionRate: Number(row.conversion_rate ?? 0),
    currency: (row.currency as "INR" | "USD") ?? "INR",
    notes: row.notes ?? "",
    isDemo: Boolean(row.is_demo),
    createdAt: row.created_at ?? new Date().toISOString(),
  };
}

function mapCaseStudyRow(row: any): CaseStudyItem {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    subtitle: row.subtitle ?? "",
    clientOrBrand: row.client_or_brand ?? "",
    platform: row.platform ?? "",
    duration: row.duration ?? "",
    coverImage: row.cover_image ?? "",
    businessChallenge: row.business_challenge ?? "",
    initialSituation: row.initial_situation ?? "",
    marketingObjective: row.marketing_objective ?? "",
    strategyDeveloped: row.strategy_developed ?? "",
    executionProcess: row.execution_process ?? "",
    campaignOptimization: row.campaign_optimization ?? "",
    performanceResults: row.performance_results ?? "",
    keyLearnings: row.key_learnings ?? "",
    metricsHighlight: row.metrics_highlight ?? [],
    supportingAssets: row.supporting_assets ?? [],
    isDemo: Boolean(row.is_demo),
    publishedAt: row.published_at ?? new Date().toISOString(),
  };
}

function mapAchievementRow(row: any): AchievementStat {
  return {
    id: row.id,
    label: row.label,
    numericValue: Number(row.numeric_value ?? 0),
    prefix: row.prefix ?? "",
    suffix: row.suffix ?? "",
    subtitle: row.subtitle ?? "",
    icon: row.icon ?? "TrendingUp",
    verified: Boolean(row.verified),
    isDemo: Boolean(row.is_demo),
    sortOrder: Number(row.sort_order ?? 0),
  };
}

function mapPostRow(row: any): BlogPost {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt ?? "",
    content: row.content ?? "",
    featuredImage: row.featured_image ?? "",
    category: row.category,
    tags: row.tags ?? [],
    seoTitle: row.seo_title ?? "",
    seoDescription: row.seo_description ?? "",
    publishedAt: row.published_at ?? new Date().toISOString(),
    status: row.status ?? "published",
    readingTime: row.reading_time ?? "5 min read",
    isDemo: Boolean(row.is_demo),
  };
}

function mapInquiryRow(row: any): ContactInquiry {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    company: row.company ?? "",
    inquiryType: row.inquiry_type ?? "General",
    message: row.message,
    status: row.status ?? "new",
    createdAt: row.created_at ?? new Date().toISOString(),
  };
}
/* eslint-enable @typescript-eslint/no-explicit-any */
