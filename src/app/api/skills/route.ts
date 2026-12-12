import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { createSkill, listSkills } from "@/lib/data-store";
import { handleApiError, revalidatePortfolioPaths } from "@/lib/api-utils";

export async function GET() {
  try {
    return NextResponse.json(await listSkills());
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdminSession();
    const body = await request.json();
    if (!body.name || !body.category) {
      return NextResponse.json(
        { error: "Skill name and category are required" },
        { status: 400 }
      );
    }
    const created = await createSkill({
      name: String(body.name),
      category: body.category,
      proficiency: Number(body.proficiency ?? 85),
      description: String(body.description ?? ""),
      sortOrder: Number(body.sortOrder ?? 10),
      isDemo: Boolean(body.isDemo),
    });
    revalidatePortfolioPaths();
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
