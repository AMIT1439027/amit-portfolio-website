import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { getProfile, updateProfile } from "@/lib/data-store";
import { handleApiError, revalidatePortfolioPaths } from "@/lib/api-utils";

export async function GET() {
  try {
    const profile = await getProfile();
    return NextResponse.json(profile);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function PUT(request: Request) {
  try {
    await requireAdminSession();
    const body = await request.json();
    const updated = await updateProfile(body);
    revalidatePortfolioPaths();
    return NextResponse.json(updated);
  } catch (err) {
    return handleApiError(err);
  }
}
