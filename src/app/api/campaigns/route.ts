import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { createCampaign, listCampaigns } from "@/lib/data-store";
import { handleApiError, revalidatePortfolioPaths } from "@/lib/api-utils";

export async function GET() {
  try {
    return NextResponse.json(await listCampaigns());
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    await requireAdminSession();
    const body = await request.json();
    if (!body.campaignName || !body.platform) {
      return NextResponse.json(
        { error: "Campaign name and platform are required" },
        { status: 400 }
      );
    }
    const created = await createCampaign({
      campaignName: String(body.campaignName),
      platform: body.platform,
      duration: String(body.duration ?? "30 Days"),
      month: String(body.month ?? new Date().toISOString().slice(0, 7)),
      adSpend: Number(body.adSpend ?? 0),
      revenue: Number(body.revenue ?? 0),
      roas: Number(body.roas ?? 0),
      acos: Number(body.acos ?? 0),
      tacos: Number(body.tacos ?? 0),
      impressions: Number(body.impressions ?? 0),
      clicks: Number(body.clicks ?? 0),
      ctr: Number(body.ctr ?? 0),
      cpc: Number(body.cpc ?? 0),
      orders: Number(body.orders ?? 0),
      conversionRate: Number(body.conversionRate ?? 0),
      currency: body.currency === "USD" ? "USD" : "INR",
      notes: String(body.notes ?? ""),
      isDemo: Boolean(body.isDemo),
    });
    revalidatePortfolioPaths();
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
