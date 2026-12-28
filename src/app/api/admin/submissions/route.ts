import { NextResponse } from "next/server";
import { desc } from "drizzle-orm";
import { db } from "@/db";
import { lodgeSubmissions } from "@/db/schema";
import { isAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  if (!(await isAuthenticated())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const rows = await db.select().from(lodgeSubmissions).orderBy(desc(lodgeSubmissions.createdAt));
  return NextResponse.json({ submissions: rows });
}
