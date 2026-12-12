import fs from "fs/promises";
import os from "os";
import path from "path";

let cachedWritableDataDir: string | null = null;
let cachedIsReadOnly: boolean | null = null;

export async function isReadOnlyFilesystem(): Promise<boolean> {
  if (cachedIsReadOnly !== null) return cachedIsReadOnly;

  if (process.env.VERCEL === "1" || Boolean(process.env.AWS_LAMBDA_FUNCTION_NAME)) {
    cachedIsReadOnly = true;
    return true;
  }

  const probeDir = path.join(process.cwd(), "data");
  const probeFile = path.join(probeDir, `.write-test-${Date.now()}.tmp`);
  try {
    await fs.mkdir(probeDir, { recursive: true });
    await fs.writeFile(probeFile, "ok", "utf8");
    await fs.unlink(probeFile);
    cachedIsReadOnly = false;
  } catch {
    cachedIsReadOnly = true;
  }
  return cachedIsReadOnly;
}

export async function getWritableDataDir(): Promise<string> {
  if (cachedWritableDataDir) return cachedWritableDataDir;

  const readOnly = await isReadOnlyFilesystem();
  if (!readOnly) {
    cachedWritableDataDir = path.join(process.cwd(), "data");
  } else {
    cachedWritableDataDir = path.join(os.tmpdir(), "amit-portfolio-data");
  }
  await fs.mkdir(cachedWritableDataDir, { recursive: true });
  return cachedWritableDataDir;
}
