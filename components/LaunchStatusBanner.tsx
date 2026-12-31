"use client";

import React from "react";

export default function LaunchStatusBanner() {
  return (
    <div className="max-w-5xl mx-auto px-4 mt-5 mb-2">
      <div className="rounded-2xl border border-emerald-400/40 bg-emerald-950/45 px-4 py-3.5 shadow-lg backdrop-blur-sm">
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400 px-3 py-1 text-xs font-extrabold tracking-wide text-stone-950 shadow">
            <span className="h-2 w-2 rounded-full bg-stone-950 animate-pulse" />
            Launching Soon
          </span>
          <span className="text-xs font-semibold text-emerald-200">
            ഉടൻ ആരംഭിക്കുന്നു • STARTECH (Nandi, Kozhikkode)
          </span>
        </div>

        <p className="mt-2 text-sm text-amber-50/95 leading-relaxed">
          Fresh listings across Kerala are being verified and added. Full bookings open shortly—lodge, hotel, homestay, and dormitory owners can submit now.
        </p>
        <p className="mt-1 text-xs text-emerald-200/85 leading-relaxed">
          കേരളത്തിലുടനീളമുള്ള ലോഡ്ജുകൾ, ഹോട്ടലുകൾ, ഹോംസ്റ്റേകൾ, ഡോർമെട്രികൾ എന്നിവയുടെ വിവരങ്ങൾ ചേർക്കുകയാണ്. താമസിയാതെ പൂർണ്ണമായി പ്രവർത്തനമാരംഭിക്കും; സ്ഥാപനങ്ങൾ ഇപ്പോൾ തന്നെ സമർപ്പിക്കാം.
        </p>
      </div>
    </div>
  );
}
