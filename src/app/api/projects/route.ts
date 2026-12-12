import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { createProject, listProjects } from "@/lib/data-store";
import { handleApiError, revalidatePortfolioPaths } from "@/lib/api-utils";

export async function GET() {
  try {
    return NextResponse.json(await listProjects());
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdminSession();
    const body = await request.json();
    if (!body.title || !body.category || !body.description) {
      return NextResponse.json(
        { error: "Title, category, and description are required" },
        { status: 400 }
      );
    }
    const created = await createProject({
      title: String(body.title),
      slug: body.slug ? String(body.slug) : undefined,
      category: body.category,
      description: String(body.description),
      coverImage: String(body.coverImage ?? ""),
      objective: String(body.objective ?? ""),
      strategy: String(body.strategy ?? ""),
      execution: String(body.execution ?? ""),
      toolsUsed: Array.isArray(body.toolsUsed) ? body.toolsUsed : [],
      results: String(body.results ?? ""),
      keyLearnings: String(body.keyLearnings ?? ""),
      supportingMedia: Array.isArray(body.supportingMedia) ? body.supportingMedia : [],
      featured: Boolean(body.featured),
      isDemo: Boolean(body.isDemo),
    });
    revalidatePortfolioPaths();
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
