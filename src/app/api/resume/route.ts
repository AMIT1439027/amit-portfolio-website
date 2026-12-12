import { NextResponse } from "next/server";
import { getProfile } from "@/lib/data-store";

function escapePdfText(text: string): string {
  return text
    .replace(/\\/g, "\\\\")
    .replace(/\(/g, "\\(")
    .replace(/\)/g, "\\)")
    .replace(/[^\x20-\x7E]/g, " ");
}

function buildMinimalResumePdf(lines: string[]): Buffer {
  const textCommands = lines
    .map((line, idx) => {
      const y = 750 - idx * 18;
      if (y < 60) return "";
      const fontSize = idx === 0 ? 18 : idx === 1 ? 11 : 10;
      return `BT /F1 ${fontSize} Tf 50 ${y} Td (${escapePdfText(line)}) Tj ET`;
    })
    .filter(Boolean)
    .join("\n");

  const streamContent = `${textCommands}\n`;
  const objects = [
    "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n",
    "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n",
    "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n",
    `4 0 obj << /Length ${Buffer.byteLength(streamContent, "utf8")} >> stream\n${streamContent}endstream endobj\n`,
    "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n",
  ];

  let pdf = "%PDF-1.4\n";
  const offsets: number[] = [0];
  for (const obj of objects) {
    offsets.push(Buffer.byteLength(pdf, "utf8"));
    pdf += obj;
  }
  const xrefPos = Buffer.byteLength(pdf, "utf8");
  pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, "0")} 00000 n \n`;
  }
  pdf += `trailer << /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF`;
  return Buffer.from(pdf, "utf8");
}

export async function GET(request: Request) {
  const profile = await getProfile();
  if (
    profile.resumeUrl &&
    profile.resumeUrl !== "/api/resume" &&
    !profile.resumeUrl.endsWith("/api/resume")
  ) {
    const targetUrl = profile.resumeUrl.startsWith("http")
      ? profile.resumeUrl
      : new URL(profile.resumeUrl, request.url).toString();
    return NextResponse.redirect(targetUrl);
  }

  const lines = [
    profile.name,
    profile.title,
    `Tagline: ${profile.tagline}`,
    `Email: ${profile.email}  |  Location: ${profile.location}`,
    `LinkedIn: ${profile.socialLinks.linkedin}`,
    "----------------------------------------------------------------------",
    "PROFESSIONAL SUMMARY",
    ...profile.intro
      .split(/\n+/)
      .flatMap((para) => para.match(/.{1,82}(\s|$)/g) || [para])
      .map((s) => s.trim())
      .filter(Boolean),
    "----------------------------------------------------------------------",
    "CORE EXPERTISE",
    ...profile.coreExpertise.map((c) => `- ${c}`),
    "----------------------------------------------------------------------",
    "Generated from Amit Kumar Portfolio Profile.",
  ];

  const pdfBuffer = buildMinimalResumePdf(lines);
  return new NextResponse(new Uint8Array(pdfBuffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="Amit-Kumar-Resume.pdf"',
      "Cache-Control": "no-store",
    },
  });
}
