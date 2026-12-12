import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { cookies } from "next/headers";
import {
  createAdminSupabaseClient,
  createServerSupabaseClient,
  isSupabaseConfigured,
} from "./supabase";
import { getWritableDataDir } from "./runtime-paths";

const SESSION_COOKIE_NAME = "amit_portfolio_admin";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

async function getLocalAuthFile(): Promise<string> {
  const dir = await getWritableDataDir();
  return path.join(dir, "admin-auth.json");
}

interface StoredLocalAdminAuth {
  email: string;
  salt: string;
  passwordHash: string;
  updatedAt: string;
}

function getSessionSecret(): string {
  return (
    process.env.AUTH_SESSION_SECRET ||
    "amit-kumar-portfolio-local-dev-secret-change-in-prod"
  );
}

export function getLocalAdminCredentials() {
  return {
    email: process.env.ADMIN_EMAIL || "admin@amitkumar.growth",
    password: process.env.ADMIN_PASSWORD || "AmitGrowth@2026",
  };
}

function hashPassword(password: string, salt: string): string {
  return crypto.scryptSync(password, salt, 64).toString("hex");
}

function verifyPasswordHash(
  password: string,
  salt: string,
  expectedHash: string
): boolean {
  const actual = Buffer.from(hashPassword(password, salt), "hex");
  const expected = Buffer.from(expectedHash, "hex");
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

async function readStoredLocalAuth(): Promise<StoredLocalAdminAuth | null> {
  try {
    const authFile = await getLocalAuthFile();
    const raw = await fs.readFile(authFile, "utf8");
    const parsed = JSON.parse(raw) as StoredLocalAdminAuth;
    if (parsed.email && parsed.salt && parsed.passwordHash) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

async function writeStoredLocalAuth(record: StoredLocalAdminAuth): Promise<void> {
  const authFile = await getLocalAuthFile();
  await fs.mkdir(path.dirname(authFile), { recursive: true });
  const tmpFile = `${authFile}.${crypto.randomBytes(4).toString("hex")}.tmp`;
  await fs.writeFile(tmpFile, JSON.stringify(record, null, 2), "utf8");
  await fs.rename(tmpFile, authFile);
}

function signToken(payload: { email: string; exp: number }): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = crypto
    .createHmac("sha256", getSessionSecret())
    .update(encoded)
    .digest("base64url");
  return `${encoded}.${sig}`;
}

function verifyToken(token: string): { email: string; exp: number } | null {
  try {
    const [encoded, sig] = token.split(".");
    if (!encoded || !sig) return null;
    const expectedSig = crypto
      .createHmac("sha256", getSessionSecret())
      .update(encoded)
      .digest("base64url");
    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length) return null;
    if (!crypto.timingSafeEqual(sigBuf, expBuf)) return null;
    const payload = JSON.parse(
      Buffer.from(encoded, "base64url").toString("utf8")
    ) as { email: string; exp: number };
    if (!payload.email || typeof payload.exp !== "number") return null;
    if (Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

async function setLocalSessionCookie(email: string): Promise<void> {
  const token = signToken({
    email,
    exp: Date.now() + SESSION_TTL_SECONDS * 1000,
  });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  });
}

export interface AdminSession {
  authenticated: boolean;
  email: string | null;
  mode: "supabase" | "local";
}

export async function getAdminSession(): Promise<AdminSession> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return { authenticated: false, email: null, mode: "supabase" };
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();
    if (error || !user) {
      return { authenticated: false, email: null, mode: "supabase" };
    }
    const allowedEmail = process.env.ADMIN_EMAIL;
    if (allowedEmail && user.email?.toLowerCase() !== allowedEmail.toLowerCase()) {
      return { authenticated: false, email: null, mode: "supabase" };
    }
    return { authenticated: true, email: user.email ?? null, mode: "supabase" };
  }

  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    return { authenticated: false, email: null, mode: "local" };
  }
  const verified = verifyToken(token);
  if (!verified) {
    return { authenticated: false, email: null, mode: "local" };
  }
  return { authenticated: true, email: verified.email, mode: "local" };
}

export async function loginAdmin(
  email: string,
  password: string
): Promise<{ ok: boolean; error?: string; mode: "supabase" | "local" }> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (!supabase) {
      return { ok: false, error: "Supabase client unavailable", mode: "supabase" };
    }
    const allowedEmail = process.env.ADMIN_EMAIL;
    if (allowedEmail && email.trim().toLowerCase() !== allowedEmail.toLowerCase()) {
      return { ok: false, error: "Unauthorized admin email", mode: "supabase" };
    }
    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      return { ok: false, error: error.message, mode: "supabase" };
    }
    return { ok: true, mode: "supabase" };
  }

  const stored = await readStoredLocalAuth();
  if (stored) {
    const emailMatch =
      email.trim().toLowerCase() === stored.email.toLowerCase();
    const passMatch = verifyPasswordHash(
      password,
      stored.salt,
      stored.passwordHash
    );
    if (!emailMatch || !passMatch) {
      return { ok: false, error: "Invalid email or password", mode: "local" };
    }
    await setLocalSessionCookie(stored.email);
    return { ok: true, mode: "local" };
  }

  const creds = getLocalAdminCredentials();
  if (
    email.trim().toLowerCase() !== creds.email.toLowerCase() ||
    password !== creds.password
  ) {
    return { ok: false, error: "Invalid email or password", mode: "local" };
  }

  await setLocalSessionCookie(creds.email);
  return { ok: true, mode: "local" };
}

export async function updateAdminCredentials(input: {
  currentPassword: string;
  newEmail?: string;
  newPassword?: string;
}): Promise<{ ok: boolean; email?: string; error?: string; mode: "supabase" | "local" }> {
  const session = await requireAdminSession();
  const currentPassword = input.currentPassword;
  const trimmedEmail = input.newEmail?.trim();
  const newPassword = input.newPassword ?? "";

  if (!currentPassword) {
    return { ok: false, error: "Current password is required", mode: session.mode };
  }
  if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    return { ok: false, error: "Please enter a valid email address", mode: session.mode };
  }
  if (newPassword && newPassword.length < 8) {
    return {
      ok: false,
      error: "New password must be at least 8 characters long",
      mode: session.mode,
    };
  }
  if (!trimmedEmail && !newPassword) {
    return {
      ok: false,
      error: "Provide a new email or new password to update",
      mode: session.mode,
    };
  }

  if (session.mode === "supabase") {
    const supabase = await createServerSupabaseClient();
    if (!supabase || !session.email) {
      return { ok: false, error: "Supabase session unavailable", mode: "supabase" };
    }
    const { data: userData, error: verifyErr } = await supabase.auth.signInWithPassword({
      email: session.email,
      password: currentPassword,
    });
    if (verifyErr || !userData.user) {
      return { ok: false, error: "Current password is incorrect", mode: "supabase" };
    }
    const updatePayload: { email?: string; password?: string } = {};
    if (trimmedEmail && trimmedEmail.toLowerCase() !== session.email.toLowerCase()) {
      updatePayload.email = trimmedEmail;
    }
    if (newPassword) {
      updatePayload.password = newPassword;
    }
    if (Object.keys(updatePayload).length === 0) {
      return { ok: true, email: session.email, mode: "supabase" };
    }
    const adminClient = createAdminSupabaseClient();
    let updatedEmail = trimmedEmail || session.email;
    if (adminClient) {
      const { data, error: adminErr } = await adminClient.auth.admin.updateUserById(
        userData.user.id,
        {
          ...updatePayload,
          ...(updatePayload.email ? { email_confirm: true } : {}),
        }
      );
      if (adminErr) {
        return { ok: false, error: adminErr.message, mode: "supabase" };
      }
      updatedEmail = data.user?.email || updatedEmail;
      await supabase.auth.signInWithPassword({
        email: updatedEmail,
        password: newPassword || currentPassword,
      });
    } else {
      const { data, error: updateErr } = await supabase.auth.updateUser(updatePayload);
      if (updateErr) {
        return { ok: false, error: updateErr.message, mode: "supabase" };
      }
      updatedEmail = data.user?.email || updatedEmail;
    }
    return {
      ok: true,
      email: updatedEmail,
      mode: "supabase",
    };
  }

  const stored = await readStoredLocalAuth();
  const defaults = getLocalAdminCredentials();
  const activeEmail = stored ? stored.email : defaults.email;

  const currentValid = stored
    ? verifyPasswordHash(currentPassword, stored.salt, stored.passwordHash)
    : currentPassword === defaults.password;

  if (!currentValid) {
    return { ok: false, error: "Current password is incorrect", mode: "local" };
  }

  const nextEmail = trimmedEmail || activeEmail;
  const passwordToSave = newPassword || currentPassword;
  const salt = crypto.randomBytes(16).toString("hex");
  const passwordHash = hashPassword(passwordToSave, salt);

  await writeStoredLocalAuth({
    email: nextEmail,
    salt,
    passwordHash,
    updatedAt: new Date().toISOString(),
  });

  await setLocalSessionCookie(nextEmail);
  return { ok: true, email: nextEmail, mode: "local" };
}

export async function logoutAdmin(): Promise<void> {
  if (isSupabaseConfigured()) {
    const supabase = await createServerSupabaseClient();
    if (supabase) {
      await supabase.auth.signOut();
    }
    return;
  }

  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function requireAdminSession(): Promise<AdminSession> {
  const session = await getAdminSession();
  if (!session.authenticated) {
    throw new Error("UNAUTHORIZED");
  }
  return session;
}
