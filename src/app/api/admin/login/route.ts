import { NextResponse } from "next/server";
import { createSession, getAdminSettings, verifyPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const password = typeof body.password === "string" ? body.password : "";
  const settings = await getAdminSettings();
  if (!settings) return NextResponse.json({ error: "Admin not set up yet." }, { status: 400 });

  if (!verifyPassword(password, settings.passwordHash)) {
    await new Promise((r) => setTimeout(r, 600));
    return NextResponse.json({ error: "Incorrect password." }, { status: 401 });
  }
  await createSession();
  return NextResponse.json({ ok: true });
}
