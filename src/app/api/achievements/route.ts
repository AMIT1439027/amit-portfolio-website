import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { createAchievement, listAchievements } from "@/lib/data-store";
import { handleApiError, revalidatePortfolioPaths } from "@/lib/api-utils";

export async function GET() {
  try {
    return NextResponse.json(await listAchievements());
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdminSession();
    const body = await request.json();
    if (!body.label) {
      return NextResponse.json(
        { error: "Achievement label is required" },
        { status: 400 }
      );
    }
    const created = await createAchievement({
      label: String(body.label),
      numericValue: Number(body.numericValue ?? 0),
      prefix: String(body.prefix ?? ""),
      suffix: String(body.suffix ?? ""),
      subtitle: String(body.subtitle ?? ""),
      icon: String(body.icon ?? "TrendingUp"),
      verified: Boolean(body.verified),
      isDemo: Boolean(body.isDemo),
      sortOrder: Number(body.sortOrder ?? 10),
    });
    revalidatePortfolioPaths();
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
