import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { getSupabaseDiagnostics } from "@/lib/data-store";
import { handleApiError } from "@/lib/api-utils";

export async function GET() {
  try {
    await requireAdminSession();
    const status = await getSupabaseDiagnostics();
    return NextResponse.json(status);
  } catch (err) {
    return handleApiError(err);
  }
}
