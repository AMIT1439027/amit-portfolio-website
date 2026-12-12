import crypto from "crypto";
import { cookies } from "next/headers";
import { createServerSupabaseClient, isSupabaseConfigured } from "./supabase";

const SESSION_COOKIE_NAME = "amit_portfolio_admin";
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7; // 7 days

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

  const creds = getLocalAdminCredentials();
  if (
    email.trim().toLowerCase() !== creds.email.toLowerCase() ||
    password !== creds.password
  ) {
    return { ok: false, error: "Invalid email or password", mode: "local" };
  }

  const token = signToken({
    email: creds.email,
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

  return { ok: true, mode: "local" };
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
