import { NextResponse } from "next/server";
import { db } from "@/db";
import { lodgeSubmissions } from "@/db/schema";

export const dynamic = "force-dynamic";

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

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  if (clean(body.website, 100)) return NextResponse.json({ ok: true });

  const lodgeName = clean(body.lodgeName, 200);
  const state = clean(body.state, 100) || "Kerala";
  const district = clean(body.district, 100);
  const city = clean(body.city, 120);
  const place = clean(body.place, 200) || [city, district, state].filter(Boolean).join(", ");
  const mobile = clean(body.mobile, 20).replace(/[^\d+]/g, "");
  const rooms = Number(body.rooms);
  const mapsLink = clean(body.mapsLink, 1000);
  const latitude = clean(body.latitude, 32);
  const longitude = clean(body.longitude, 32);
  const photos = cleanPhotos(body.photos);

  const errors: string[] = [];
  if (lodgeName.length < 2) errors.push("lodgeName");
  if (!district) errors.push("district");
  if (!city) errors.push("city");
  if (place.length < 2) errors.push("place");
  if (!Number.isInteger(rooms) || rooms < 1 || rooms > 1000) errors.push("rooms");
  if (!/^\+?\d{10,13}$/.test(mobile)) errors.push("mobile");
  if (mapsLink && !/^https?:\/\//i.test(mapsLink)) errors.push("mapsLink");
  if (errors.length) return NextResponse.json({ error: "Validation failed", fields: errors }, { status: 400 });

  const [row] = await db
    .insert(lodgeSubmissions)
    .values({
      lodgeName,
      state,
      district,
      city,
      place,
      rooms,
      mobile,
      mapsLink: mapsLink || null,
      latitude: latitude || null,
      longitude: longitude || null,
      photos,
    })
    .returning({ id: lodgeSubmissions.id });

  return NextResponse.json({ ok: true, id: row.id });
}
