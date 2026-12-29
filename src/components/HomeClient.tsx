"use client";

import { useEffect, useMemo, useState } from "react";

type LodgeItem = {
  id: number;
  lodgeName: string;
  state: string;
  district: string;
  city: string;
  place: string;
  rooms: number;
  mobile: string;
  mapsLink: string | null;
  latitude: string | null;
  longitude: string | null;
  photos: string[] | null;
  ratingSum: number;
  ratingCount: number;
};

const RATING_LABELS: Record<number, string> = {
  1: "Very Bad",
  2: "Bad",
  3: "Average",
  4: "Good",
  5: "Very Good",
};

const LOCATION_MAP: Record<string, Record<string, string[]>> = {
  Kerala: {
    Kozhikode: ["Kozhikode City", "Koyilandy", "Moodadi", "Payyoli", "Vatakara"],
    Kannur: ["Kannur City", "Thalassery", "Payyannur"],
    Ernakulam: ["Kochi", "Aluva", "Angamaly"],
    Thiruvananthapuram: ["Thiruvananthapuram City", "Kovalam", "Varkala"],
    Kollam: ["Kollam City", "Punalur", "Karunagappally"],
  },
  Karnataka: {
    Bengaluru: ["Bengaluru City", "Whitefield", "Yelahanka"],
    Dakshina_Kannada: ["Mangaluru", "Udupi"],
  },
  "Tamil Nadu": {
    Chennai: ["Chennai City", "Tambaram"],
    Coimbatore: ["Coimbatore City", "Pollachi"],
  },
};

async function fileToCompressedDataUrl(file: File, maxWidth = 900, quality = 0.72): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxWidth / bitmap.width);
  const w = Math.max(1, Math.round(bitmap.width * scale));
  const h = Math.max(1, Math.round(bitmap.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas unavailable");
  ctx.drawImage(bitmap, 0, 0, w, h);
  return canvas.toDataURL("image/jpeg", quality);
}

function getMapHref(lodge: LodgeItem): string | null {
  if (lodge.mapsLink) return lodge.mapsLink;
  if (lodge.latitude && lodge.longitude) {
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      `${lodge.latitude},${lodge.longitude}`
    )}`;
  }
  return null;
}

export default function HomeClient() {
  const [lodges, setLodges] = useState<LodgeItem[]>([]);
  const [loadingLodges, setLoadingLodges] = useState(false);

  const [selectedState, setSelectedState] = useState("");
  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [selectedCity, setSelectedCity] = useState("");

  const [showSubmitForm, setShowSubmitForm] = useState(false);
  const [lodgeName, setLodgeName] = useState("");
  const [formState, setFormState] = useState("Kerala");
  const [formDistrict, setFormDistrict] = useState("");
  const [formCity, setFormCity] = useState("");
  const [rooms, setRooms] = useState("10");
  const [mobile, setMobile] = useState("");
  const [mapsLink, setMapsLink] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitMsg, setSubmitMsg] = useState("");

  const [photoModal, setPhotoModal] = useState<LodgeItem | null>(null);
  const [ratingModal, setRatingModal] = useState<LodgeItem | null>(null);
  const [selectedStar, setSelectedStar] = useState<number>(5);
  const [ratingBusy, setRatingBusy] = useState(false);

  async function fetchApprovedLodges(stateVal: string, districtVal: string, cityVal: string) {
    setLoadingLodges(true);
    try {
      const params = new URLSearchParams();
      if (stateVal) params.set("state", stateVal);
      if (districtVal) params.set("district", districtVal);
      if (cityVal) params.set("city", cityVal);
      const res = await fetch(`/api/lodges?${params.toString()}`, { cache: "no-store" });
      const data = await res.json();
      setLodges(Array.isArray(data.lodges) ? data.lodges : []);
    } finally {
      setLoadingLodges(false);
    }
  }

  useEffect(() => {
    fetchApprovedLodges(selectedState, selectedDistrict, selectedCity);
  }, [selectedState, selectedDistrict, selectedCity]);

  const states = useMemo(() => Object.keys(LOCATION_MAP), []);
  const districts = useMemo(() => {
    const dbDistricts = lodges.map((l) => l.district).filter(Boolean);
    const preset = selectedState ? Object.keys(LOCATION_MAP[selectedState] || {}) : [];
    return Array.from(new Set([...preset, ...dbDistricts])).sort();
  }, [selectedState, lodges]);

  const cities = useMemo(() => {
    const dbCities = lodges
      .filter((l) => (!selectedDistrict ? true : l.district === selectedDistrict))
      .map((l) => l.city)
      .filter(Boolean);
    const preset =
      selectedState && selectedDistrict
        ? LOCATION_MAP[selectedState]?.[selectedDistrict] || []
        : [];
    return Array.from(new Set([...preset, ...dbCities])).sort();
  }, [selectedState, selectedDistrict, lodges]);

  async function handlePhotoFiles(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []).slice(0, 3);
    if (!files.length) return;
    const converted: string[] = [];
    for (const f of files) {
      if (!f.type.startsWith("image/")) continue;
      converted.push(await fileToCompressedDataUrl(f));
    }
    setPhotos(converted.slice(0, 3));
  }

  async function handleSubmitLodge(e: React.FormEvent) {
    e.preventDefault();
    setSubmitMsg("");
    setSubmitting(true);
    try {
      const place = [formCity, formDistrict, formState].filter(Boolean).join(", ");
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lodgeName,
          state: formState,
          district: formDistrict,
          city: formCity,
          place,
          rooms: Number(rooms),
          mobile,
          mapsLink,
          photos,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setSubmitMsg(data.error || "Please check all fields.");
        return;
      }
      setSubmitMsg("Submitted for admin verification. It will appear once approved.");
      setLodgeName("");
      setFormDistrict("");
      setFormCity("");
      setRooms("10");
      setMobile("");
      setMapsLink("");
      setPhotos([]);
    } finally {
      setSubmitting(false);
    }
  }

  async function submitRating() {
    if (!ratingModal) return;
    setRatingBusy(true);
    try {
      const res = await fetch(`/api/lodges/${ratingModal.id}/rating`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating: selectedStar }),
      });
      if (res.ok) {
        const data = await res.json();
        setLodges((prev) =>
          prev.map((l) =>
            l.id === ratingModal.id
              ? {
                  ...l,
                  ratingSum: data.lodge.ratingSum,
                  ratingCount: data.lodge.ratingCount,
                }
              : l
          )
        );
        setRatingModal(null);
      }
    } finally {
      setRatingBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-cream/10 px-4 py-3">
        <div className="mx-auto max-w-4xl flex items-center justify-between gap-3">
          <a href="/" className="text-lg font-semibold tracking-tight text-cream">
            lodgebooking.in
          </a>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowSubmitForm((v) => !v)}
              className="rounded-lg bg-cream text-coffee px-3 py-1.5 text-xs sm:text-sm font-medium"
            >
              {showSubmitForm ? "Close Form" : "List Your Lodge"}
            </button>
            <a
              href="/admin"
              className="rounded-lg border border-cream/20 px-3 py-1.5 text-xs sm:text-sm text-cream/90 hover:bg-cream/10"
            >
              Admin
            </a>
          </div>
        </div>
      </header>

      <main className="flex-1 px-3 py-6">
        <div className="mx-auto w-full max-w-4xl space-y-6">
          <section className="text-center space-y-2">
            <h1 className="text-2xl sm:text-3xl font-semibold">Find Lodges by Location</h1>
            <p className="text-sm text-cream/75">
              Select State, District, and City to view verified lodges, call directly, check route maps, photos, and ratings.
            </p>
          </section>

          {/* 3-Column Location Filter: State, District, City */}
          <section className="rounded-2xl border border-cream/15 bg-black/25 p-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs text-cream/75 mb-1">State</label>
                <select
                  value={selectedState}
                  onChange={(e) => {
                    setSelectedState(e.target.value);
                    setSelectedDistrict("");
                    setSelectedCity("");
                  }}
                  className="w-full rounded-xl border border-cream/20 bg-coffee px-3 py-2.5 text-sm text-cream"
                >
                  <option value="">All States</option>
                  {states.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-cream/75 mb-1">District</label>
                <select
                  value={selectedDistrict}
                  onChange={(e) => {
                    setSelectedDistrict(e.target.value);
                    setSelectedCity("");
                  }}
                  className="w-full rounded-xl border border-cream/20 bg-coffee px-3 py-2.5 text-sm text-cream"
                >
                  <option value="">All Districts</option>
                  {districts.map((d) => (
                    <option key={d} value={d}>
                      {d.replace(/_/g, " ")}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs text-cream/75 mb-1">City</label>
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full rounded-xl border border-cream/20 bg-coffee px-3 py-2.5 text-sm text-cream"
                >
                  <option value="">All Cities</option>
                  {cities.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </section>

          {showSubmitForm && (
            <form
              onSubmit={handleSubmitLodge}
              className="rounded-2xl border border-cream/20 bg-black/30 p-5 space-y-4"
            >
              <h2 className="text-lg font-semibold">Submit Lodge for Approval</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="sm:col-span-2">
                  <label className="block text-xs mb-1">Lodge / Hotel Name *</label>
                  <input
                    value={lodgeName}
                    onChange={(e) => setLodgeName(e.target.value)}
                    className="w-full rounded-lg border border-cream/20 bg-black/30 px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1">State *</label>
                  <input
                    value={formState}
                    onChange={(e) => setFormState(e.target.value)}
                    className="w-full rounded-lg border border-cream/20 bg-black/30 px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1">District *</label>
                  <input
                    value={formDistrict}
                    onChange={(e) => setFormDistrict(e.target.value)}
                    className="w-full rounded-lg border border-cream/20 bg-black/30 px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1">City *</label>
                  <input
                    value={formCity}
                    onChange={(e) => setFormCity(e.target.value)}
                    className="w-full rounded-lg border border-cream/20 bg-black/30 px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1">Rooms *</label>
                  <input
                    type="number"
                    min={1}
                    max={1000}
                    value={rooms}
                    onChange={(e) => setRooms(e.target.value)}
                    className="w-full rounded-lg border border-cream/20 bg-black/30 px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1">Mobile Number *</label>
                  <input
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="9876543210"
                    className="w-full rounded-lg border border-cream/20 bg-black/30 px-3 py-2 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs mb-1">Google Maps Link</label>
                  <input
                    value={mapsLink}
                    onChange={(e) => setMapsLink(e.target.value)}
                    placeholder="https://maps.google.com/..."
                    className="w-full rounded-lg border border-cream/20 bg-black/30 px-3 py-2 text-sm"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block text-xs mb-1">
                    Attach Photos (1 exterior + 1–2 interior, max 3)
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handlePhotoFiles}
                    className="w-full text-xs text-cream/80"
                  />
                  {photos.length > 0 && (
                    <p className="text-xs text-emerald-300 mt-1">{photos.length} photo(s) attached</p>
                  )}
                </div>
              </div>
              {submitMsg && <p className="text-sm text-amber-200">{submitMsg}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="rounded-lg bg-cream text-coffee font-semibold px-5 py-2 text-sm disabled:opacity-60"
              >
                {submitting ? "Submitting..." : "Submit Lodge"}
              </button>
            </form>
          )}

          {/* Centered Mobile-Style Single-Row Directory Table */}
          <section className="mx-auto max-w-3xl rounded-2xl border border-cream/15 bg-black/25 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-cream/15 bg-black/35 text-cream/80">
                    <th className="py-3 px-3 min-w-[210px]">Hotel &amp; Location</th>
                    <th className="py-3 px-2.5 whitespace-nowrap">Mobile</th>
                    <th className="py-3 px-2.5 whitespace-nowrap">Route</th>
                    <th className="py-3 px-2.5 whitespace-nowrap">Photo</th>
                    <th className="py-3 px-2.5 whitespace-nowrap">Rating</th>
                  </tr>
                </thead>
                <tbody>
                  {loadingLodges ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-cream/65">
                        Loading lodges...
                      </td>
                    </tr>
                  ) : lodges.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-cream/65">
                        No approved lodges found for this selection.
                      </td>
                    </tr>
                  ) : (
                    lodges.map((lodge, idx) => {
                      const mapHref = getMapHref(lodge);
                      const photoCount = Array.isArray(lodge.photos) ? lodge.photos.length : 0;
                      const avg =
                        lodge.ratingCount > 0
                          ? (lodge.ratingSum / lodge.ratingCount).toFixed(1)
                          : "—";
                      return (
                        <tr
                          key={lodge.id}
                          className={`border-b border-cream/10 ${
                            idx % 2 === 1 ? "bg-white/[0.02]" : ""
                          }`}
                        >
                          <td className="py-3 px-3 align-middle min-w-[210px]">
                            <div className="font-medium text-cream line-clamp-2">
                              {lodge.lodgeName}
                            </div>
                            <div className="text-[11px] text-cream/65 line-clamp-1">
                              {[lodge.city, lodge.district, lodge.state].filter(Boolean).join(", ") ||
                                lodge.place}
                            </div>
                          </td>
                          <td className="py-3 px-2.5 align-middle whitespace-nowrap">
                            <a
                              href={`tel:${lodge.mobile}`}
                              className="underline text-emerald-300 hover:text-emerald-200"
                            >
                              {lodge.mobile}
                            </a>
                          </td>
                          <td className="py-3 px-2.5 align-middle whitespace-nowrap">
                            {mapHref ? (
                              <a
                                href={mapHref}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded border border-cream/25 px-2 py-1 text-xs hover:bg-cream/10"
                              >
                                Map
                              </a>
                            ) : (
                              <span className="text-cream/40">—</span>
                            )}
                          </td>
                          <td className="py-3 px-2.5 align-middle whitespace-nowrap">
                            {photoCount > 0 ? (
                              <button
                                type="button"
                                onClick={() => setPhotoModal(lodge)}
                                className="rounded border border-cream/25 px-2 py-1 text-xs hover:bg-cream/10"
                              >
                                View ({photoCount})
                              </button>
                            ) : (
                              <span className="text-cream/40">—</span>
                            )}
                          </td>
                          <td className="py-3 px-2.5 align-middle whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedStar(5);
                                setRatingModal(lodge);
                              }}
                              className="rounded border border-amber-300/35 bg-amber-400/10 px-2 py-1 text-xs text-amber-200 hover:bg-amber-400/20"
                              title="Rate this lodge"
                            >
                              ★ {avg} ({lodge.ratingCount})
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </main>

      {/* Photo Popup Modal */}
      {photoModal && (
        <div
          onClick={() => setPhotoModal(null)}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl rounded-2xl border border-cream/20 bg-coffee p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">{photoModal.lodgeName} — Photos</h3>
              <button
                onClick={() => setPhotoModal(null)}
                className="rounded-lg border border-cream/20 px-3 py-1 text-xs"
              >
                Close
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(photoModal.photos || []).map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt={`${photoModal.lodgeName} ${i + 1}`}
                  className="w-full h-48 object-cover rounded-xl border border-cream/15"
                />
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 5-Star Rating Popup Modal */}
      {ratingModal && (
        <div
          onClick={() => setRatingModal(null)}
          className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl border border-cream/20 bg-coffee p-5 space-y-4"
          >
            <div>
              <h3 className="text-lg font-semibold">Rate {ratingModal.lodgeName}</h3>
              <p className="text-xs text-cream/70">
                Total votes: {ratingModal.ratingCount}
              </p>
            </div>

            <div className="space-y-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setSelectedStar(star)}
                  className={`w-full flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-sm ${
                    selectedStar === star
                      ? "border-amber-300 bg-amber-400/20 text-amber-100 font-medium"
                      : "border-cream/15 bg-black/25 text-cream/85 hover:bg-cream/10"
                  }`}
                >
                  <span>{"★".repeat(star)}</span>
                  <span>{RATING_LABELS[star]}</span>
                </button>
              ))}
            </div>

            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRatingModal(null)}
                className="rounded-lg border border-cream/20 px-4 py-2 text-xs"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={ratingBusy}
                onClick={submitRating}
                className="rounded-lg bg-cream text-coffee font-semibold px-4 py-2 text-xs disabled:opacity-60"
              >
                {ratingBusy ? "Saving..." : "Submit Rating"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
