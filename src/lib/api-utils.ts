import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";

export function handleApiError(err: unknown) {
  const message = err instanceof Error ? err.message : "Unexpected server error";
  if (message === "UNAUTHORIZED") {
    return NextResponse.json({ error: "Admin authentication required" }, { status: 401 });
  }
  if (message === "NOT_FOUND") {
    return NextResponse.json({ error: "Record not found" }, { status: 404 });
  }
  return NextResponse.json({ error: message }, { status: 500 });
}

export function revalidatePortfolioPaths() {
  try {
    revalidatePath("/", "layout");
    revalidatePath("/");
    revalidatePath("/blog");
    revalidatePath("/case-studies");
  } catch {
    // Safe no-op outside Next request lifecycle
  }
}
