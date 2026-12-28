"use client";

import { useEffect, useState, type FormEvent, type ReactNode } from "react";

type Lang = "ml" | "en";

const T = {
  ml: {
    badge: "ഉടൻ ആരംഭിക്കുന്നു",
    headline: "ചെറിയ ലോഡ്ജുകൾക്കായി ലളിതമായ റൂം ബുക്കിംഗ് & ഗസ്റ്റ് രജിസ്റ്റർ നെറ്റ്‌വർക്ക്",
    desc: "കമ്പ്യൂട്ടർ സംവിധാനങ്ങൾ ഉപയോഗിക്കാത്ത ചെറിയ ലോഡ്ജുകൾക്കും ഇനി ഓൺലൈനായി റൂം ബുക്കിംഗ് സ്വീകരിക്കാം. ഒരു മൊബൈൽ ഫോൺ മാത്രം മതി — മുറികളുടെ ലഭ്യത, അതിഥി രജിസ്റ്റർ, ബുക്കിംഗുകൾ എല്ലാം ഒരിടത്ത്.",
    features: ["മൊബൈലിൽ എളുപ്പം", "ഡിജിറ്റൽ ഗസ്റ്റ് രജിസ്റ്റർ", "കമ്മീഷൻ ഇല്ലാത്ത നേരിട്ടുള്ള ബുക്കിംഗ്"],
    cta: "നിങ്ങളുടെ ലോഡ്ജ് രജിസ്റ്റർ ചെയ്യൂ",
    contactTitle: "ബന്ധപ്പെടുക & വിലാസം",
    address: "നന്ദി, കേരളം",
    phone: "ഫോൺ",
    email: "ഇമെയിൽ",
    whatsapp: "WhatsApp-ൽ സന്ദേശം അയക്കുക",
    formTitle: "ലോഡ്ജ് ഉടമകൾക്ക് — ആദ്യം ചേരൂ",
    formDesc: "നിങ്ങളുടെ ലോഡ്ജിന്റെ വിവരങ്ങൾ നൽകുക. ലോഞ്ചിന് മുമ്പ് ഞങ്ങൾ നിങ്ങളെ വിളിക്കും — സജ്ജീകരണം സൗജന്യം.",
    lodgeName: "ലോഡ്ജിന്റെ പേര്",
    place: "സ്ഥലം / ടൗൺ",
    rooms: "മുറികളുടെ എണ്ണം",
    mobile: "മൊബൈൽ നമ്പർ",
    maps: "ഗൂഗിൾ മാപ്സ് ലൊക്കേഷൻ ലിങ്ക്",
    optional: "(ഐച്ഛികം)",
    gps: "നിലവിലെ GPS ഉപയോഗിക്കുക",
    gpsBusy: "ലൊക്കേഷൻ എടുക്കുന്നു…",
    gpsOk: "ലൊക്കേഷൻ ചേർത്തു",
    gpsErr: "ലൊക്കേഷൻ ലഭിച്ചില്ല. ദയവായി അനുമതി നൽകുക അല്ലെങ്കിൽ ലിങ്ക് പേസ്റ്റ് ചെയ്യുക.",
    submit: "സമർപ്പിക്കുക",
    submitting: "അയക്കുന്നു…",
    successTitle: "നന്ദി! വിവരങ്ങൾ ലഭിച്ചു.",
    successDesc: "ഞങ്ങളുടെ ടീം ഉടൻ നിങ്ങളെ ഫോണിൽ ബന്ധപ്പെടും.",
    another: "മറ്റൊരു ലോഡ്ജ് ചേർക്കുക",
    error: "എന്തോ പിശക് സംഭവിച്ചു. വിവരങ്ങൾ പരിശോധിച്ച് വീണ്ടും ശ്രമിക്കുക.",
    invalid: "ദയവായി ഈ വിവരങ്ങൾ ശരിയാക്കുക:",
    footer: "ചെറിയ ലോഡ്ജുകൾക്കായി കേരളത്തിൽ നിർമ്മിച്ചത്",
  },
  en: {
    badge: "COMING SOON",
    headline: "Simple room booking & guest register network for small lodges",
    desc: "Small lodges that don't use computer systems can now accept room bookings online. Just a mobile phone is enough — room availability, guest register and bookings, all in one place.",
    features: ["Easy on mobile", "Digital guest register", "Direct bookings, no commission"],
    cta: "Register your lodge",
    contactTitle: "Contact Us & Address",
    address: "Nandi, Kerala",
    phone: "Phone",
    email: "Email",
    whatsapp: "Message us on WhatsApp",
    formTitle: "For lodge owners — join early",
    formDesc: "Share your lodge details. We'll call you before launch — setup is free.",
    lodgeName: "Lodge Name",
    place: "Place / Town",
    rooms: "Number of Rooms",
    mobile: "Mobile Number",
    maps: "Google Maps Location Link",
    optional: "(optional)",
    gps: "Use current GPS",
    gpsBusy: "Getting location…",
    gpsOk: "Location added",
    gpsErr: "Couldn't get location. Please allow permission or paste a Maps link.",
    submit: "Submit",
    submitting: "Submitting…",
    successTitle: "Thank you! Details received.",
    successDesc: "Our team will call you shortly.",
    another: "Add another lodge",
    error: "Something went wrong. Please check the details and try again.",
    invalid: "Please correct these fields:",
    footer: "Made in Kerala for small lodges",
  },
} as const;

const FIELD_LABEL: Record<string, "lodgeName" | "place" | "rooms" | "mobile" | "maps"> = {
  lodgeName: "lodgeName",
  place: "place",
  rooms: "rooms",
  mobile: "mobile",
  mapsLink: "maps",
};

const WHATSAPP_URL =
  "https://wa.me/919633974974?text=" +
  encodeURIComponent("Hello lodgebooking.in, I would like to know more about listing my lodge.");

const emptyForm = { lodgeName: "", place: "", rooms: "", mobile: "", mapsLink: "", latitude: "", longitude: "", website: "" };

export default function HomeClient() {
  const [lang, setLang] = useState<Lang>("ml");
  const t = T[lang];

  useEffect(() => {
    const saved = window.localStorage.getItem("lb_lang");
    if (saved === "en" || saved === "ml") setLang(saved);
  }, []);

  function switchLang(l: Lang) {
    setLang(l);
    window.localStorage.setItem("lb_lang", l);
    document.documentElement.lang = l;
  }

  const [form, setForm] = useState(emptyForm);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [badFields, setBadFields] = useState<string[]>([]);
  const [gps, setGps] = useState<"idle" | "busy" | "ok" | "err">("idle");

  const set = (k: keyof typeof emptyForm) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  function fillGps() {
    if (!("geolocation" in navigator)) {
      setGps("err");
      return;
    }
    setGps("busy");
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude.toFixed(6);
        const lng = pos.coords.longitude.toFixed(6);
        setForm((f) => ({
          ...f,
          latitude: lat,
          longitude: lng,
          mapsLink: `https://www.google.com/maps?q=${lat},${lng}`,
        }));
        setGps("ok");
      },
      () => setGps("err"),
      { enableHighAccuracy: true, timeout: 15000 },
    );
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setStatus("submitting");
    setBadFields([]);
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, rooms: Number(form.rooms) }),
      });
      const data = (await res.json().catch(() => ({}))) as { fields?: string[] };
      if (!res.ok) {
        setBadFields(data.fields ?? []);
        setStatus("error");
        return;
      }
      setStatus("success");
      setForm(emptyForm);
      setGps("idle");
    } catch {
      setStatus("error");
    }
  }

  const invalid = (k: string) => badFields.includes(k);

  return (
    <div className="relative min-h-svh overflow-x-hidden">
      {/* Background photo + dark gradient overlay */}
      <div
        aria-hidden
        className="fixed inset-0 -z-10 bg-cover bg-center"
        style={{ backgroundImage: "url(/images/lobby.jpg)", filter: "saturate(0.45) brightness(0.55)" }}
      />
      <div
        aria-hidden
        className="fixed inset-0 -z-10 bg-gradient-to-br from-coffee/95 via-coffee/80 to-maroon/90"
      />

      {/* Top bar */}
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5 sm:px-8">
        <a href="/" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-lg border border-gold/40 bg-maroon/60 text-gold">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8">
              <path d="M3 21V10l9-6 9 6v11" />
              <path d="M9 21v-6h6v6" />
            </svg>
          </span>
          <span className="text-lg font-semibold tracking-wide">
            lodgebooking<span className="text-gold">.in</span>
          </span>
        </a>
        <div
          role="group"
          aria-label="Language"
          className="flex rounded-full border border-cream/20 bg-coffee/60 p-1 text-sm"
        >
          {(["ml", "en"] as const).map((l) => (
            <button
              key={l}
              onClick={() => switchLang(l)}
              aria-pressed={lang === l}
              className={`rounded-full px-3 py-1 transition ${
                lang === l ? "bg-cream text-coffee" : "text-cream/70 hover:text-cream"
              }`}
            >
              {l === "ml" ? "മലയാളം" : "English"}
            </button>
          ))}
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto grid min-h-[calc(100svh-84px)] max-w-6xl items-center gap-10 px-5 pb-14 pt-4 sm:px-8 lg:grid-cols-[1.4fr_1fr]">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full border border-gold/40 bg-maroon/50 px-4 py-1.5 text-xs font-semibold tracking-[0.2em] text-gold">
            <span className="h-2 w-2 animate-pulse rounded-full bg-gold" />
            COMING SOON · ഉടൻ ആരംഭിക്കുന്നു
          </span>
          <h1 className="mt-6 text-3xl font-bold leading-snug sm:text-4xl lg:text-5xl lg:leading-tight">
            {t.headline}
          </h1>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-cream/80 sm:text-lg">{t.desc}</p>
          <ul className="mt-6 flex flex-wrap gap-2">
            {t.features.map((f) => (
              <li key={f} className="rounded-full border border-cream/15 bg-cream/5 px-3 py-1 text-sm text-cream/85">
                ✓ {f}
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#register"
              className="rounded-xl bg-cream px-6 py-3 font-semibold text-coffee shadow-lg shadow-black/30 transition hover:bg-white"
            >
              {t.cta} →
            </a>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-xl border border-cream/30 px-6 py-3 font-semibold text-cream transition hover:bg-cream/10"
            >
              WhatsApp
            </a>
          </div>
        </div>

        {/* Contact card */}
        <aside className="rounded-2xl border border-cream/15 bg-coffee/70 p-6 shadow-2xl shadow-black/40 backdrop-blur-md sm:p-7">
          <h2 className="text-lg font-semibold text-gold">{t.contactTitle}</h2>
          <dl className="mt-5 space-y-4 text-cream/90">
            <div className="flex gap-3">
              <Icon d="M12 21s-7-6.2-7-11a7 7 0 1 1 14 0c0 4.8-7 11-7 11Z M12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />
              <div>
                <dt className="sr-only">Address</dt>
                <dd className="font-medium">{t.address}</dd>
                <dd className="text-sm text-cream/60">Nandi / Kerala, India</dd>
              </div>
            </div>
            <div className="flex gap-3">
              <Icon d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z" />
              <div>
                <dt className="text-sm text-cream/60">{t.phone}</dt>
                <dd>
                  <a href="tel:+919633974974" className="font-medium hover:text-gold">
                    9633 974 974
                  </a>
                </dd>
                <dd>
                  <a href="tel:+919961895075" className="font-medium hover:text-gold">
                    9961 895 075
                  </a>
                </dd>
              </div>
            </div>
            <div className="flex gap-3">
              <Icon d="M3 6h18v12H3z M3 7l9 6 9-6" />
              <div className="min-w-0">
                <dt className="text-sm text-cream/60">{t.email}</dt>
                <dd>
                  <a href="mailto:startechnandi@gmail.com" className="break-all font-medium hover:text-gold">
                    startechnandi@gmail.com
                  </a>
                </dd>
              </div>
            </div>
          </dl>
          <a
            href={WHATSAPP_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-[#1f6f4a] px-4 py-3 font-semibold text-white transition hover:bg-[#23805a]"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="currentColor" aria-hidden>
              <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.8-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3Z" />
            </svg>
            {t.whatsapp}
          </a>
        </aside>
      </section>

      {/* Lodge owner submission */}
      <section id="register" className="mx-auto max-w-3xl scroll-mt-6 px-5 pb-20 sm:px-8">
        <div className="rounded-2xl border border-cream/15 bg-gradient-to-b from-maroon/80 to-coffee/90 p-6 shadow-2xl shadow-black/40 backdrop-blur-md sm:p-10">
          <h2 className="text-2xl font-bold sm:text-3xl">{t.formTitle}</h2>
          <p className="mt-2 text-cream/75">{t.formDesc}</p>

          {status === "success" ? (
            <div role="status" className="mt-8 rounded-xl border border-emerald-300/30 bg-emerald-900/30 p-6 text-center">
              <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-500/20 text-3xl">✓</div>
              <p className="mt-4 text-xl font-semibold">{t.successTitle}</p>
              <p className="mt-1 text-cream/75">{t.successDesc}</p>
              <button
                onClick={() => setStatus("idle")}
                className="mt-6 rounded-xl border border-cream/30 px-5 py-2.5 font-medium hover:bg-cream/10"
              >
                {t.another}
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="mt-8 grid gap-5 sm:grid-cols-2" noValidate={false}>
              {/* honeypot */}
              <input
                type="text"
                name="website"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(e) => set("website")(e.target.value)}
                className="hidden"
                aria-hidden
              />
              <Field label={t.lodgeName} invalid={invalid("lodgeName")} className="sm:col-span-2">
                <input
                  required
                  minLength={2}
                  maxLength={200}
                  className="field"
                  value={form.lodgeName}
                  onChange={(e) => set("lodgeName")(e.target.value)}
                  placeholder="Eg: Sree Lakshmi Lodge"
                />
              </Field>
              <Field label={t.place} invalid={invalid("place")}>
                <input
                  required
                  minLength={2}
                  maxLength={200}
                  className="field"
                  value={form.place}
                  onChange={(e) => set("place")(e.target.value)}
                  placeholder="Eg: Koyilandy"
                />
              </Field>
              <Field label={t.rooms} invalid={invalid("rooms")}>
                <input
                  required
                  type="number"
                  inputMode="numeric"
                  min={1}
                  max={1000}
                  className="field"
                  value={form.rooms}
                  onChange={(e) => set("rooms")(e.target.value)}
                  placeholder="Eg: 12"
                />
              </Field>
              <Field label={t.mobile} invalid={invalid("mobile")} className="sm:col-span-2">
                <input
                  required
                  type="tel"
                  inputMode="tel"
                  pattern="[+]?[0-9 ]{10,16}"
                  className="field"
                  value={form.mobile}
                  onChange={(e) => set("mobile")(e.target.value)}
                  placeholder="Eg: 98765 43210"
                />
              </Field>
              <Field
                label={`${t.maps} ${t.optional}`}
                invalid={invalid("mapsLink")}
                className="sm:col-span-2"
              >
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="url"
                    className="field"
                    value={form.mapsLink}
                    onChange={(e) => setForm((f) => ({ ...f, mapsLink: e.target.value, latitude: "", longitude: "" }))}
                    placeholder="https://maps.app.goo.gl/…"
                  />
                  <button
                    type="button"
                    onClick={fillGps}
                    disabled={gps === "busy"}
                    className="flex shrink-0 items-center justify-center gap-2 rounded-xl border border-gold/40 bg-coffee/60 px-4 py-3 text-sm font-medium text-gold transition hover:bg-coffee disabled:opacity-60"
                  >
                    <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="3" />
                      <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
                    </svg>
                    {gps === "busy" ? t.gpsBusy : t.gps}
                  </button>
                </div>
                {gps === "ok" && (
                  <p className="mt-2 text-sm text-emerald-300">
                    ✓ {t.gpsOk}: {form.latitude}, {form.longitude}
                  </p>
                )}
                {gps === "err" && <p className="mt-2 text-sm text-red-300">{t.gpsErr}</p>}
              </Field>

              {status === "error" && (
                <div role="alert" className="rounded-xl border border-red-300/30 bg-red-900/30 p-4 text-sm sm:col-span-2">
                  {badFields.length ? (
                    <>
                      {t.invalid} {badFields.map((f) => t[FIELD_LABEL[f] ?? "lodgeName"]).join(", ")}
                    </>
                  ) : (
                    t.error
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={status === "submitting"}
                className="rounded-xl bg-cream px-6 py-3.5 text-lg font-semibold text-coffee shadow-lg shadow-black/30 transition hover:bg-white disabled:opacity-60 sm:col-span-2"
              >
                {status === "submitting" ? t.submitting : t.submit}
              </button>
            </form>
          )}
        </div>
      </section>

      <footer className="border-t border-cream/10 bg-coffee/70 px-5 py-6 text-center text-sm text-cream/55">
        © {new Date().getFullYear()} lodgebooking.in · {t.footer} · Star Tech, Nandi
      </footer>
    </div>
  );
}

function Field({
  label,
  invalid,
  className = "",
  children,
}: {
  label: string;
  invalid?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <label className={`block ${className}`}>
      <span className={`mb-1.5 block text-sm font-medium ${invalid ? "text-red-300" : "text-cream/85"}`}>{label}</span>
      {children}
    </label>
  );
}

function Icon({ d }: { d: string }) {
  return (
    <span className="mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-maroon/70 text-gold">
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round">
        {d.split(" M").map((seg, i) => (
          <path key={i} d={i === 0 ? seg : `M${seg}`} />
        ))}
      </svg>
    </span>
  );
}
