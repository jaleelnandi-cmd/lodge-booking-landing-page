import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { lodgeSubmissions } from "@/db/schema";
import { isAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

const STATUSES = ["pending", "approved", "rejected"] as const;

export async function PATCH(req: Request, ctx: RouteContext<"/api/admin/submissions/[id]">) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = Number((await ctx.params).id);
  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const status = body.status as (typeof STATUSES)[number];
  if (!Number.isInteger(id) || !STATUSES.includes(status)) {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }
  const [row] = await db
    .update(lodgeSubmissions)
    .set({ status, updatedAt: new Date() })
    .where(eq(lodgeSubmissions.id, id))
    .returning();
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ submission: row });
}

export async function DELETE(_req: Request, ctx: RouteContext<"/api/admin/submissions/[id]">) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  await db.delete(lodgeSubmissions).where(eq(lodgeSubmissions.id, id));
  return NextResponse.json({ ok: true });
}
