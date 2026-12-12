import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { getPortfolioSnapshot } from "@/lib/data-store";
import { handleApiError } from "@/lib/api-utils";

export async function GET(request: NextRequest) {
  try {
    const wantAdmin = request.nextUrl.searchParams.get("admin") === "1";
    let includeDrafts = false;
    if (wantAdmin) {
      const session = await getAdminSession();
      includeDrafts = session.authenticated;
    }
    const data = await getPortfolioSnapshot(includeDrafts);
    return NextResponse.json(data);
  } catch (err) {
    return handleApiError(err);
  }
}
