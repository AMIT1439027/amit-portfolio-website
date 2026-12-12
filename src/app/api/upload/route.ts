import fs from "fs/promises";
import path from "path";
import { NextResponse } from "next/server";
import { requireAdminSession } from "@/lib/auth";
import { handleApiError } from "@/lib/api-utils";
import { isReadOnlyFilesystem } from "@/lib/runtime-paths";
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
  getSupabaseBucket,
  isSupabaseConfigured,
} from "@/lib/supabase";

const ALLOWED_EXTS = new Set([
  "png",
  "jpg",
  "jpeg",
  "webp",
  "gif",
  "svg",
  "pdf",
  "mp4",
  "webm",
  "csv",
  "xlsx",
]);

const MIME_BY_EXT: Record<string, string> = {
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  webp: "image/webp",
  gif: "image/gif",
  svg: "image/svg+xml",
  pdf: "application/pdf",
  mp4: "video/mp4",
  webm: "video/webm",
  csv: "text/csv",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

const MAX_BYTES = 10 * 1024 * 1024; // 10MB
const MAX_INLINE_BYTES = 3.5 * 1024 * 1024; // 3.5MB for read-only fallback Data URLs

export async function POST(request: Request) {
  try {
    await requireAdminSession();
    const formData = await request.formData();
    const file = formData.get("file");
    const folderRaw = String(formData.get("folder") ?? "general");
    const folder = folderRaw.replace(/[^a-zA-Z0-9_-]/g, "") || "general";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }
    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "File exceeds 10MB limit" },
        { status: 400 }
      );
    }

    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    if (!ALLOWED_EXTS.has(ext)) {
      return NextResponse.json(
        { error: `Unsupported file type: .${ext}` },
        { status: 400 }
      );
    }

    const baseName = path
      .basename(file.name, `.${ext}`)
      .toLowerCase()
      .replace(/[^a-z0-9_-]/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 48);
    const fileName = `${Date.now()}-${baseName || "asset"}.${ext}`;
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const mimeType = file.type || MIME_BY_EXT[ext] || "application/octet-stream";

    if (isSupabaseConfigured()) {
      const supabase =
        createAdminSupabaseClient() ?? (await createServerSupabaseClient());
      if (!supabase) {
        return NextResponse.json(
          { error: "Supabase storage client unavailable" },
          { status: 500 }
        );
      }
      const bucket = getSupabaseBucket();
      const objectPath = `${folder}/${fileName}`;
      const { error } = await supabase.storage
        .from(bucket)
        .upload(objectPath, buffer, {
          contentType: mimeType,
          upsert: true,
        });
      if (error) {
        return NextResponse.json({ error: error.message }, { status: 500 });
      }
      const { data: pub } = supabase.storage.from(bucket).getPublicUrl(objectPath);
      return NextResponse.json({
        url: pub.publicUrl,
        fileName,
        size: file.size,
        storage: "supabase",
      });
    }

    const readOnly = await isReadOnlyFilesystem();
    if (!readOnly) {
      const uploadDir = path.join(process.cwd(), "public", "uploads", folder);
      await fs.mkdir(uploadDir, { recursive: true });
      await fs.writeFile(path.join(uploadDir, fileName), buffer);

      return NextResponse.json({
        url: `/uploads/${folder}/${fileName}`,
        fileName,
        size: file.size,
        storage: "local",
      });
    }

    // Serverless read-only fallback (e.g., Vercel without Supabase Storage configured)
    if (file.size > MAX_INLINE_BYTES) {
      return NextResponse.json(
        {
          error:
            "File exceeds 3.5MB limit for serverless inline upload. Configure Supabase Storage for files up to 10MB.",
        },
        { status: 400 }
      );
    }

    const dataUrl = `data:${mimeType};base64,${buffer.toString("base64")}`;
    return NextResponse.json({
      url: dataUrl,
      fileName,
      size: file.size,
      storage: "inline",
    });
  } catch (err) {
    return handleApiError(err);
  }
}
