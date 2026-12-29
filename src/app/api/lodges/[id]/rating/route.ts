import { NextResponse } from "next/server";
import { and, eq, sql } from "drizzle-orm";
import { db } from "@/db";
import { lodgeSubmissions } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function POST(req: Request, ctx: RouteContext<"/api/lodges/[id]/rating">) {
  const id = Number((await ctx.params).id);
  if (!Number.isInteger(id)) return NextResponse.json({ error: "Invalid id" }, { status: 400 });

  const body = (await req.json().catch(() => ({}))) as Record<string, unknown>;
  const rating = Number(body.rating);
  if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
    return NextResponse.json({ error: "Rating must be 1 to 5" }, { status: 400 });
  }

  const [row] = await db
    .update(lodgeSubmissions)
    .set({
      ratingSum: sql`${lodgeSubmissions.ratingSum} + ${rating}`,
      ratingCount: sql`${lodgeSubmissions.ratingCount} + 1`,
      updatedAt: new Date(),
    })
    .where(and(eq(lodgeSubmissions.id, id), eq(lodgeSubmissions.status, "approved")))
    .returning({
      id: lodgeSubmissions.id,
      ratingSum: lodgeSubmissions.ratingSum,
      ratingCount: lodgeSubmissions.ratingCount,
    });

  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json({ ok: true, lodge: row });
}
