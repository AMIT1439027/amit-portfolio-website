import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { clearDemoRecords } from "@/lib/data-store";
import { handleApiError, revalidatePortfolioPaths } from "@/lib/api-utils";

export async function POST() {
  try {
    await requireAdminSession();
    const res = await clearDemoRecords();
    revalidatePortfolioPaths();
    return NextResponse.json(res);
  } catch (err) {
    return handleApiError(err);
  }
}
