import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { createInquiry, listInquiries } from "@/lib/data-store";
import { handleApiError } from "@/lib/api-utils";

export async function GET() {
  try {
    await requireAdminSession();
    return NextResponse.json(await listInquiries());
  } catch (err) {
    return handleApiError(err);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim();
    const company = String(body.company ?? "").trim();
    const inquiryType = body.inquiryType || "General";
    const message = String(body.message ?? "").trim();

    if (name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (message.length < 10) {
      return NextResponse.json(
        { error: "Please provide at least 10 characters in your message." },
        { status: 400 }
      );
    }

    const created = await createInquiry({
      name,
      email,
      company,
      inquiryType,
      message,
    });
    return NextResponse.json(created, { status: 201 });
  } catch (err) {
    return handleApiError(err);
  }
}
