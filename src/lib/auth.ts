import { randomBytes, scryptSync, timingSafeEqual } from "crypto";
import { cookies, headers } from "next/headers";
import { and, eq, gt, lt } from "drizzle-orm";
import { db } from "@/db";
import { adminSessions, adminSettings } from "@/db/schema";

/*
 * Authentication note:
 * The admin password is hashed with scrypt (random salt) and stored in PostgreSQL,
 * and sessions are random tokens stored server-side + an httpOnly cookie.
 * This is a solid starting point, but before collecting large amounts of real public
 * data you should also add HTTPS-only deployment, rate limiting and disable the
 * demo reset (set ADMIN_DEMO_RESET=false in the environment).
 */

export const SESSION_COOKIE = "lb_admin_session";
const SESSION_DAYS = 7;

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const candidate = scryptSync(password, salt, 64);
  const expected = Buffer.from(hash, "hex");
  return expected.length === candidate.length && timingSafeEqual(candidate, expected);
}

export function demoResetAllowed(): boolean {
  return process.env.ADMIN_DEMO_RESET !== "false";
}

export async function getAdminSettings() {
  const rows = await db.select().from(adminSettings).where(eq(adminSettings.id, 1)).limit(1);
  return rows[0] ?? null;
}

export async function createSession(): Promise<void> {
  const token = randomBytes(32).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400_000);
  await db.delete(adminSessions).where(lt(adminSessions.expiresAt, new Date()));
  await db.insert(adminSessions).values({ token, expiresAt });
  const store = await cookies();
  const h = await headers();
  const proto = h.get("x-forwarded-proto") ?? "";
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: proto.split(",")[0].trim() === "https",
    path: "/",
    expires: expiresAt,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await db.delete(adminSessions).where(eq(adminSessions.token, token));
  store.delete(SESSION_COOKIE);
}

export async function isAuthenticated(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return false;
  const rows = await db
    .select({ token: adminSessions.token })
    .from(adminSessions)
    .where(and(eq(adminSessions.token, token), gt(adminSessions.expiresAt, new Date())))
    .limit(1);
  return rows.length > 0;
}
