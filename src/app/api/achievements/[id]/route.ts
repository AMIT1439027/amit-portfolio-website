import { NextRequest, NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { deleteAchievement, updateAchievement } from "@/lib/data-store";
import { handleApiError, revalidatePortfolioPaths } from "@/lib/api-utils";

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await params;
    const body = await request.json();
    const updated = await updateAchievement(id, body);
    revalidatePortfolioPaths();
    return NextResponse.json(updated);
  } catch (err) {
    return handleApiError(err);
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdminSession();
    const { id } = await params;
    await deleteAchievement(id);
    revalidatePortfolioPaths();
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleApiError(err);
  }
}
