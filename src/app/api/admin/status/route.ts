import { NextResponse } from "next/server";
import { demoResetAllowed, getAdminSettings, isAuthenticated } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const settings = await getAdminSettings();
  return NextResponse.json({
    isSetup: !!settings,
    hint: settings?.hint ?? null,
    authenticated: settings ? await isAuthenticated() : false,
    demoReset: demoResetAllowed(),
  });
}
