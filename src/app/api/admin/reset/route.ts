import { NextResponse } from "next/server";
import { db } from "@/db";
import { adminSessions, adminSettings } from "@/db/schema";
import { demoResetAllowed, destroySession } from "@/lib/auth";

export const dynamic = "force-dynamic";

/*
 * DEMO / LOCAL TESTING ONLY.
 * Clears the admin password so the "First-Time Admin Setup" screen appears again.
 * Lodge submissions are NOT deleted. Disable in production by setting ADMIN_DEMO_RESET=false.
 */
export async function POST(req: Request) {
  if (!demoResetAllowed()) {
    return NextResponse.json({ error: "Demo reset is disabled on this server." }, { status: 403 });
  }
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  if (body.confirm !== "RESET") {
    return NextResponse.json({ error: "Type RESET to confirm." }, { status: 400 });
  }
  await db.delete(adminSettings);
  await db.delete(adminSessions);
  await destroySession();
  return NextResponse.json({ ok: true });
}
