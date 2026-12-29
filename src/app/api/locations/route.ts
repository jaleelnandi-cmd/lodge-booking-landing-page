import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { lodgeSubmissions } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await db
    .select({
      state: lodgeSubmissions.state,
      district: lodgeSubmissions.district,
      city: lodgeSubmissions.city,
    })
    .from(lodgeSubmissions)
    .where(eq(lodgeSubmissions.status, "approved"));

  return NextResponse.json({ locations: rows });
}
