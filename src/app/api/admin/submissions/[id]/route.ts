import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { lodgeSubmissions } from "@/db/schema";
import { isAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

const STATUSES = ["pending", "approved", "rejected"] as const;

function clean(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

function cleanPhotos(v: unknown): string[] {
  if (!Array.isArray(v)) return [];
  const out: string[] = [];
  for (const item of v) {
    if (typeof item !== "string") continue;
    const s = item.trim();
    const isHttps = /^https?:\/\//i.test(s) && s.length <= 2000;
    const isDataImg = /^data:image\/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$/i.test(s) && s.length <= 1_200_000;
    if (isHttps || isDataImg) out.push(s);
    if (out.length >= 3) break;
  }
  return out;
}

export async function PATCH(req: Request, ctx: RouteContext<"/api/admin/submissions/[id]">) {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const updates: Partial<typeof lodgeSubmissions.$inferInsert> = { updatedAt: new Date() };

  if (body.status !== undefined) {
    const status = body.status as (typeof STATUSES)[number];
    if (!STATUSES.includes(status)) return NextResponse.json({ error: "Invalid status" }, { status: 400 });
    updates.status = status;
  }
  if (body.lodgeName !== undefined) {
    const v = clean(body.lodgeName, 200);
    if (v.length < 2) return NextResponse.json({ error: "Invalid lodgeName" }, { status: 400 });
    updates.lodgeName = v;
  }
  if (body.state !== undefined) updates.state = clean(body.state, 100) || "Kerala";
  if (body.district !== undefined) updates.district = clean(body.district, 100);
  if (body.city !== undefined) updates.city = clean(body.city, 120);
  if (body.place !== undefined) {
    const v = clean(body.place, 200);
    if (v.length < 2) return NextResponse.json({ error: "Invalid place" }, { status: 400 });
    updates.place = v;
  }
  if (body.rooms !== undefined) {
    const rooms = Number(body.rooms);
    if (!Number.isInteger(rooms) || rooms < 1 || rooms > 1000) {
      return NextResponse.json({ error: "Invalid rooms" }, { status: 400 });
    }
    updates.rooms = rooms;
  }
  if (body.mobile !== undefined) {
    const mobile = clean(body.mobile, 20).replace(/[^\d+]/g, "");
    if (!/^\+?\d{10,13}$/.test(mobile)) return NextResponse.json({ error: "Invalid mobile" }, { status: 400 });
    updates.mobile = mobile;
  }
  if (body.mapsLink !== undefined) {
    const mapsLink = clean(body.mapsLink, 1000);
    if (mapsLink && !/^https?:\/\//i.test(mapsLink)) return NextResponse.json({ error: "Invalid mapsLink" }, { status: 400 });
    updates.mapsLink = mapsLink || null;
  }
  if (body.latitude !== undefined) updates.latitude = clean(body.latitude, 32) || null;
  if (body.longitude !== undefined) updates.longitude = clean(body.longitude, 32) || null;
  if (body.photos !== undefined) updates.photos = cleanPhotos(body.photos);

  const [row] = await db
    .update(lodgeSubmissions)
    .set(updates)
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
