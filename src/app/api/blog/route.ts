import { NextRequest, NextResponse } from "next/server";
import { getAdminSession, requireAdminSession } from "@/lib/auth";
import { createPost, listPosts } from "@/lib/data-store";
import { handleApiError, revalidatePortfolioPaths } from "@/lib/api-utils";

export async function GET(request: NextRequest) {
  try {
    const wantAll = request.nextUrl.searchParams.get("all") === "1";
    let includeDrafts = false;
    if (wantAll) {
      const session = await getAdminSession();
      includeDrafts = session.authenticated;
    }
    return NextResponse.json(await listPosts(includeDrafts));
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdminSession();
    const body = await request.json();
    if (!body.title || !body.content || !body.category) {
      return NextResponse.json(
        { error: "Title, category, and content are required" },
        { status: 400 }
      );
    }
    const created = await createPost({
      title: String(body.title),
      slug: body.slug ? String(body.slug) : undefined,
      excerpt: String(body.excerpt ?? ""),
      content: String(body.content),
      featuredImage: String(body.featuredImage ?? ""),
      category: body.category,
      tags: Array.isArray(body.tags) ? body.tags : [],
      seoTitle: String(body.seoTitle ?? body.title),
      seoDescription: String(body.seoDescription ?? body.excerpt ?? ""),
      publishedAt: body.publishedAt ? String(body.publishedAt) : undefined,
      status: body.status === "draft" ? "draft" : "published",
      readingTime: String(body.readingTime ?? "4 min read"),
      isDemo: Boolean(body.isDemo),
    });
    revalidatePortfolioPaths();
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
