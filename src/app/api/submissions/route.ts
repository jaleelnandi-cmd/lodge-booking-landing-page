import { NextResponse } from "next/server";
import { db } from "@/db";
import { lodgeSubmissions } from "@/db/schema";

export const dynamic = "force-dynamic";

function clean(v: unknown, max: number): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}

export async function POST(req: Request) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid request" }, { status: 400 });
  }

  // Honeypot field for simple bots
  if (clean(body.website, 100)) return NextResponse.json({ ok: true });

  const lodgeName = clean(body.lodgeName, 200);
  const place = clean(body.place, 200);
  const mobile = clean(body.mobile, 20).replace(/[^\d+]/g, "");
  const rooms = Number(body.rooms);
  const mapsLink = clean(body.mapsLink, 1000);
  const latitude = clean(body.latitude, 32);
  const longitude = clean(body.longitude, 32);

  const errors: string[] = [];
  if (lodgeName.length < 2) errors.push("lodgeName");
  if (place.length < 2) errors.push("place");
  if (!Number.isInteger(rooms) || rooms < 1 || rooms > 1000) errors.push("rooms");
  if (!/^\+?\d{10,13}$/.test(mobile)) errors.push("mobile");
  if (mapsLink && !/^https?:\/\//i.test(mapsLink)) errors.push("mapsLink");
  if (errors.length) return NextResponse.json({ error: "Validation failed", fields: errors }, { status: 400 });

  const [row] = await db
    .insert(lodgeSubmissions)
    .values({
      lodgeName,
      place,
      rooms,
      mobile,
      mapsLink: mapsLink || null,
      latitude: latitude || null,
      longitude: longitude || null,
    })
    .returning({ id: lodgeSubmissions.id });

  return NextResponse.json({ ok: true, id: row.id });
}
