import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { createExperience, listExperiences } from "@/lib/data-store";
import { handleApiError, revalidatePortfolioPaths } from "@/lib/api-utils";

export async function GET() {
  try {
    return NextResponse.json(await listExperiences());
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdminSession();
    const body = await request.json();
    if (!body.companyName || !body.jobTitle || !body.duration) {
      return NextResponse.json(
        { error: "Company name, job title, and duration are required" },
        { status: 400 }
      );
    }
    const created = await createExperience({
      companyName: String(body.companyName),
      jobTitle: String(body.jobTitle),
      duration: String(body.duration),
      location: String(body.location ?? ""),
      responsibilities: Array.isArray(body.responsibilities) ? body.responsibilities : [],
      platformsManaged: Array.isArray(body.platformsManaged) ? body.platformsManaged : [],
      keyAchievements: Array.isArray(body.keyAchievements) ? body.keyAchievements : [],
      performanceMetrics: Array.isArray(body.performanceMetrics) ? body.performanceMetrics : [],
      companyLogoUrl: String(body.companyLogoUrl ?? ""),
      sortOrder: Number(body.sortOrder ?? 1),
      isDemo: Boolean(body.isDemo),
    });
    revalidatePortfolioPaths();
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
