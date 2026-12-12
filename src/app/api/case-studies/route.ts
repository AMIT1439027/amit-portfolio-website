import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { createCaseStudy, listCaseStudies } from "@/lib/data-store";
import { handleApiError, revalidatePortfolioPaths } from "@/lib/api-utils";

export async function GET() {
  try {
    return NextResponse.json(await listCaseStudies());
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdminSession();
    const body = await request.json();
    if (!body.title) {
      return NextResponse.json(
        { error: "Case study title is required" },
        { status: 400 }
      );
    }
    const created = await createCaseStudy({
      title: String(body.title),
      slug: body.slug ? String(body.slug) : undefined,
      subtitle: String(body.subtitle ?? ""),
      clientOrBrand: String(body.clientOrBrand ?? ""),
      platform: String(body.platform ?? ""),
      duration: String(body.duration ?? ""),
      coverImage: String(body.coverImage ?? ""),
      businessChallenge: String(body.businessChallenge ?? ""),
      initialSituation: String(body.initialSituation ?? ""),
      marketingObjective: String(body.marketingObjective ?? ""),
      strategyDeveloped: String(body.strategyDeveloped ?? ""),
      executionProcess: String(body.executionProcess ?? ""),
      campaignOptimization: String(body.campaignOptimization ?? ""),
      performanceResults: String(body.performanceResults ?? ""),
      keyLearnings: String(body.keyLearnings ?? ""),
      metricsHighlight: Array.isArray(body.metricsHighlight) ? body.metricsHighlight : [],
      supportingAssets: Array.isArray(body.supportingAssets) ? body.supportingAssets : [],
      isDemo: Boolean(body.isDemo),
    });
    revalidatePortfolioPaths();
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
