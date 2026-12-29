import { NextResponse } from "next/server";
import { and, desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { lodgeSubmissions } from "@/db/schema";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const state = (searchParams.get("state") || "").trim();
  const district = (searchParams.get("district") || "").trim();
  const city = (searchParams.get("city") || "").trim();

  const conditions = [eq(lodgeSubmissions.status, "approved")];
  if (state) conditions.push(eq(lodgeSubmissions.state, state));
  if (district) conditions.push(eq(lodgeSubmissions.district, district));
  if (city) conditions.push(eq(lodgeSubmissions.city, city));

  const rows = await db
    .select({
      id: lodgeSubmissions.id,
      lodgeName: lodgeSubmissions.lodgeName,
      state: lodgeSubmissions.state,
      district: lodgeSubmissions.district,
      city: lodgeSubmissions.city,
      place: lodgeSubmissions.place,
      rooms: lodgeSubmissions.rooms,
      mobile: lodgeSubmissions.mobile,
      mapsLink: lodgeSubmissions.mapsLink,
      latitude: lodgeSubmissions.latitude,
      longitude: lodgeSubmissions.longitude,
      photos: lodgeSubmissions.photos,
      ratingSum: lodgeSubmissions.ratingSum,
      ratingCount: lodgeSubmissions.ratingCount,
    })
    .from(lodgeSubmissions)
    .where(and(...conditions))
    .orderBy(desc(lodgeSubmissions.updatedAt));

  return NextResponse.json({ lodges: rows });
}
