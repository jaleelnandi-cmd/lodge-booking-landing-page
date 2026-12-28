import { NextResponse } from "next/server";
import { db } from "@/db";
import { adminSettings } from "@/db/schema";
import { createSession, getAdminSettings, hashPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const password = typeof body.password === "string" ? body.password : "";
  const confirm = typeof body.confirm === "string" ? body.confirm : "";
  const hint = typeof body.hint === "string" ? body.hint.trim().slice(0, 200) : "";

  if (await getAdminSettings()) {
    return NextResponse.json({ error: "Admin password already set." }, { status: 409 });
  }
  if (password.length < 6) {
    return NextResponse.json({ error: "Password must be at least 6 characters." }, { status: 400 });
  }
  if (password !== confirm) {
    return NextResponse.json({ error: "Passwords do not match." }, { status: 400 });
  }
  if (hint && hint.toLowerCase().includes(password.toLowerCase())) {
    return NextResponse.json({ error: "Hint must not contain the password." }, { status: 400 });
  }

  const inserted = await db
    .insert(adminSettings)
    .values({ id: 1, passwordHash: hashPassword(password), hint: hint || null })
    .onConflictDoNothing()
    .returning({ id: adminSettings.id });
  if (!inserted.length) {
    return NextResponse.json({ error: "Admin password already set." }, { status: 409 });
  }

  await createSession();
  return NextResponse.json({ ok: true });
}
