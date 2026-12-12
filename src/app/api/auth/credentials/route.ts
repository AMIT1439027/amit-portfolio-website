import { NextResponse } from "next/server";
import { updateAdminCredentials } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";

export async function PUT(request: Request) {
  try {
    const body = (await request.json()) as {
      currentPassword?: string;
      newEmail?: string;
      newPassword?: string;
    };

    const result = await updateAdminCredentials({
      currentPassword: String(body.currentPassword ?? ""),
      newEmail: body.newEmail ? String(body.newEmail) : undefined,
      newPassword: body.newPassword ? String(body.newPassword) : undefined,
    });

    if (!result.ok) {
      return NextResponse.json(
        { error: result.error || "Failed to update credentials" },
        { status: 400 }
      );
    }

    return NextResponse.json({
      ok: true,
      email: result.email,
      mode: result.mode,
    });
  } catch (err) {
    return handleApiError(err);
  }
}
