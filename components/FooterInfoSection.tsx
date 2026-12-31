"use client";

import React, { useState } from "react";

const PHONE_DISPLAY = "+91 9633974974";
const PHONE_TEL = "+919633974974";
const EMAIL_ADDRESS = "startechnandi@gmail.com";
const WA_LINK = "https://wa.me/919633974974?text=Hi%20STARTECH%2C%20I%20have%20an%20inquiry%20about%20lodgebooking.in";

export default function FooterInfoSection({ email = EMAIL_ADDRESS }: { email?: string }) {
  const [lang, setLang] = useState<"en" | "ml">("en");
  const isEn = lang === "en";

  const LogoBadge = () => (
    <div className="flex items-center gap-2.5 mb-3">
      <img
        src="/logo.png"
        alt="lodgebooking.in logo"
        className="h-8 w-8 rounded-lg object-contain bg-stone-950/60 p-0.5 border border-amber-400/30 shadow"
      />
      <span className="font-bold text-amber-200 tracking-wide text-sm">
        lodgebooking.in
      </span>
    </div>
  );

  return (
    <footer className="mt-10 border-t border-amber-500/20 pt-8 pb-10 px-4 max-w-5xl mx-auto">
      {/* Language Switch */}
      <div className="flex items-center justify-between mb-5 flex-wrap gap-2">
        <span className="text-xs text-amber-200/70 uppercase tracking-widest">
          {isEn ? "About & Support" : "വിവരങ്ങളും സഹായവും"}
        </span>
        <div className="inline-flex rounded-lg border border-amber-400/40 overflow-hidden text-xs font-semibold">
          <button
            type="button"
            onClick={() => setLang("en")}
            className={`px-3 py-1.5 transition ${
              isEn ? "bg-amber-400 text-stone-950" : "bg-stone-900 text-amber-100 hover:bg-stone-800"
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => setLang("ml")}
            className={`px-3 py-1.5 transition ${
              !isEn ? "bg-amber-400 text-stone-950" : "bg-stone-900 text-amber-100 hover:bg-stone-800"
            }`}
          >
            മല
          </button>
        </div>
      </div>

      {/* Bottom Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* About Card */}
        <section
          id="about"
          className="rounded-2xl border border-amber-400/25 bg-stone-900/70 p-5 text-amber-50 shadow-lg"
        >
          <LogoBadge />
          <h2 className="text-lg font-bold text-amber-300 mb-2">
            {isEn ? "About lodgebooking.in" : "lodgebooking.in-നെ കുറിച്ച്"}
          </h2>
          {isEn ? (
            <>
              <p className="text-sm text-amber-100/90 leading-relaxed">
                Discover verified lodges, hotel rooms, homestays, and dormitories across Kerala.
                View room details, photos, route maps, and ratings—or submit your property for fast approval.
              </p>
              <p className="text-xs text-amber-200/70 mt-2 leading-relaxed">
                കേരളത്തിലുടനീളമുള്ള പരിശോധിച്ച ലോഡ്ജുകൾ, ഹോട്ടൽ റൂമുകൾ, ഹോംസ്റ്റേകൾ, ഡോർമെട്രികൾ എന്നിവയുടെ വിവരങ്ങളും റൂട്ട് മാപ്പുകളും ഫോട്ടോകളും റേറ്റിംഗുകളും എളുപ്പത്തിൽ കണ്ടെത്താം.
              </p>
            </>
          ) : (
            <>
              <p className="text-sm text-amber-100/90 leading-relaxed">
                കേരളത്തിലുടനീളമുള്ള പരിശോധിച്ച ലോഡ്ജുകൾ, ഹോട്ടൽ റൂമുകൾ, ഹോംസ്റ്റേകൾ, ഡോർമെട്രികൾ എന്നിവയുടെ വിവരങ്ങളും ഫോട്ടോകളും റൂട്ട് മാപ്പുകളും റേറ്റിംഗുകളും എളുപ്പത്തിൽ കണ്ടെത്താം. നിങ്ങളുടെ സ്ഥാപനവും മിനിറ്റുകൾക്കുള്ളിൽ ലിസ്റ്റ് ചെയ്യാം.
              </p>
              <p className="text-xs text-amber-200/70 mt-2 leading-relaxed">
                Discover verified lodges, hotel rooms, homestays, and dormitories across Kerala.
              </p>
            </>
          )}
          <div className="mt-4 pt-3 border-t border-amber-400/15 text-xs text-amber-200/80 space-y-1">
            <div>
              {isEn
                ? "• Lodges • Hotels • Homestays • Dormitories"
                : "• ലോഡ്ജുകൾ • ഹോട്ടലുകൾ • ഹോംസ്റ്റേകൾ • ഡോർമെട്രികൾ"}
            </div>
            <div>
              {isEn
                ? "Operated by STARTECH (Nandi, Kozhikkode)"
                : "നടത്തിപ്പ്: STARTECH (നന്തി, കോഴിക്കോട്)"}
            </div>
            <div>
              Email:{" "}
              <a href={`mailto:${email}`} className="text-amber-300 underline">
                {email}
              </a>
            </div>
          </div>
        </section>

        {/* Contact Card */}
        <section
          id="contacts"
          className="rounded-2xl border border-amber-400/25 bg-stone-900/70 p-5 text-amber-50 shadow-lg"
        >
          <LogoBadge />
          <h2 className="text-lg font-bold text-amber-300 mb-2">
            {isEn ? "Contact & Support" : "ബന്ധപ്പെടാനും സഹായത്തിനും"}
          </h2>
          <p className="text-sm text-amber-100/90 leading-relaxed">
            {isEn
              ? "Need help listing your lodge, hotel, homestay, or dormitory? Reach out to our team directly."
              : "നിങ്ങളുടെ ലോഡ്ജ്, ഹോട്ടൽ, ഹോംസ്റ്റേ, അല്ലെങ്കിൽ ഡോർമെട്രി ലിസ്റ്റ് ചെയ്യുന്നതിനോ സഹായത്തിനോ ഞങ്ങളെ നേരിട്ട് ബന്ധപ്പെടുക."}
          </p>
          <div className="mt-4 space-y-2 text-sm text-amber-100/90">
            <div>
              <span className="text-amber-300 font-semibold">
                {isEn ? "Phone / WhatsApp: " : "ഫോൺ / വാട്സ്ആപ്പ്: "}
              </span>
              <a href={`tel:${PHONE_TEL}`} className="hover:underline">
                {PHONE_DISPLAY}
              </a>
            </div>
            <div>
              <span className="text-amber-300 font-semibold">
                {isEn ? "Email: " : "ഇമെയിൽ: "}
              </span>
              <a href={`mailto:${email}`} className="hover:underline">
                {email}
              </a>
            </div>
            <div className="text-xs text-amber-200/75">
              {isEn
                ? "STARTECH, Nandi, Moodadi, Koyilandy & Kozhikkode, Kerala"
                : "STARTECH, നന്തി, മൂടാടി, കൊയിലാണ്ടി, കോഴിക്കോട് (കേരളം)"}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2.5">
            <a
              href={`tel:${PHONE_TEL}`}
              className="inline-flex items-center justify-center rounded-xl bg-amber-400 px-4 py-2 text-xs font-bold text-stone-950 hover:bg-amber-300 transition"
            >
              {isEn ? "Call Now" : "വിളിക്കുക"}
            </a>
            <a
              href={WA_LINK}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center rounded-xl bg-emerald-500 px-4 py-2 text-xs font-bold text-white hover:bg-emerald-400 transition"
            >
              {isEn ? "WhatsApp" : "വാട്സ്ആപ്പ്"}
            </a>
          </div>
        </section>
      </div>
    </footer>
  );
}
