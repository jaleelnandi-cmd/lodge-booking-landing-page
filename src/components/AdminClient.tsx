"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

type Submission = {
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
  status: "pending" | "approved" | "rejected" | string;
  createdAt: string;
  updatedAt: string;
};

type EditDraft = {
  id: number;
  lodgeName: string;
  state: string;
  district: string;
  city: string;
  place: string;
  rooms: string;
  mobile: string;
  mapsLink: string;
  photosText: string;
  status: string;
};

const STATUS_BADGE: Record<string, string> = {
  pending: "bg-amber-500/15 text-amber-300 border-amber-400/30",
  approved: "bg-emerald-500/15 text-emerald-300 border-emerald-400/30",
  rejected: "bg-rose-500/15 text-rose-300 border-rose-400/30",
};

export default function AdminClient() {
  const [authChecked, setAuthChecked] = useState(false);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [authenticated, setAuthenticated] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [newHint, setNewHint] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authBusy, setAuthBusy] = useState(false);

  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState("");

  const [editDraft, setEditDraft] = useState<EditDraft | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [previewPhotos, setPreviewPhotos] = useState<string[] | null>(null);

  const loadSubmissions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/submissions", { cache: "no-store" });
      if (res.status === 401) {
        setAuthenticated(false);
        return;
      }
      const data = await res.json();
      setSubmissions(Array.isArray(data.submissions) ? data.submissions : []);
    } finally {
      setLoading(false);
    }
  }, []);

  const checkStatus = useCallback(async () => {
    try {
      const res = await fetch("/api/admin/status", { cache: "no-store" });
      const data = await res.json();
      setNeedsSetup(Boolean(data.needsSetup));
      setAuthenticated(Boolean(data.authenticated));
      setHint(data.hint || null);
      if (data.authenticated) {
        await loadSubmissions();
      }
    } catch {
      setAuthError("Could not reach the server. Please reload.");
    } finally {
      setAuthChecked(true);
    }
  }, [loadSubmissions]);

  useEffect(() => {
    checkStatus();
  }, [checkStatus]);

  async function handleSetup(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    if (password.length < 6) {
      setAuthError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirmPassword) {
      setAuthError("Passwords do not match.");
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch("/api/admin/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password, hint: newHint }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Setup failed.");
        return;
      }
      setAuthenticated(true);
      setNeedsSetup(false);
      setPassword("");
      setConfirmPassword("");
      await loadSubmissions();
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthBusy(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || "Invalid password.");
        return;
      }
      setAuthenticated(true);
      setPassword("");
      await loadSubmissions();
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/admin/logout", { method: "POST" });
    setAuthenticated(false);
    setSubmissions([]);
  }

  async function setStatus(id: number, status: "pending" | "approved" | "rejected") {
    const res = await fetch(`/api/admin/submissions/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      const data = await res.json();
      setSubmissions((prev) => prev.map((s) => (s.id === id ? data.submission : s)));
      setToast(`Marked as ${status}`);
      setTimeout(() => setToast(""), 2500);
    }
  }

  async function handleDelete(id: number) {
    if (!confirm("Delete this lodge submission permanently?")) return;
    const res = await fetch(`/api/admin/submissions/${id}`, { method: "DELETE" });
    if (res.ok) {
      setSubmissions((prev) => prev.filter((s) => s.id !== id));
      setToast("Deleted");
      setTimeout(() => setToast(""), 2500);
    }
  }

  function openEdit(sub: Submission) {
    setEditDraft({
      id: sub.id,
      lodgeName: sub.lodgeName,
      state: sub.state || "Kerala",
      district: sub.district || "",
      city: sub.city || "",
      place: sub.place,
      rooms: String(sub.rooms),
      mobile: sub.mobile,
      mapsLink: sub.mapsLink || "",
      photosText: Array.isArray(sub.photos) ? sub.photos.join("\n") : "",
      status: sub.status,
    });
  }

  async function saveEdit(e: React.FormEvent) {
    e.preventDefault();
    if (!editDraft) return;
    setSavingEdit(true);
    try {
      const photos = editDraft.photosText
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter(Boolean)
        .slice(0, 3);

      const res = await fetch(`/api/admin/submissions/${editDraft.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lodgeName: editDraft.lodgeName,
          state: editDraft.state,
          district: editDraft.district,
          city: editDraft.city,
          place: editDraft.place,
          rooms: Number(editDraft.rooms),
          mobile: editDraft.mobile,
          mapsLink: editDraft.mapsLink,
          photos,
          status: editDraft.status,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Failed to save changes.");
        return;
      }
      setSubmissions((prev) => prev.map((s) => (s.id === editDraft.id ? data.submission : s)));
      setEditDraft(null);
      setToast("Lodge updated");
      setTimeout(() => setToast(""), 2500);
    } finally {
      setSavingEdit(false);
    }
  }

  const counts = useMemo(() => {
    const all = submissions.length;
    const pending = submissions.filter((s) => s.status === "pending").length;
    const approved = submissions.filter((s) => s.status === "approved").length;
    const rejected = submissions.filter((s) => s.status === "rejected").length;
    return { all, pending, approved, rejected };
  }, [submissions]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return submissions.filter((s) => {
      if (filter !== "all" && s.status !== filter) return false;
      if (!q) return true;
      return [s.lodgeName, s.state, s.district, s.city, s.place, s.mobile]
        .filter(Boolean)
        .some((v) => v.toLowerCase().includes(q));
    });
  }, [submissions, filter, search]);

  function exportData(format: "json" | "csv") {
    const rows = filtered;
    const content =
      format === "json"
        ? JSON.stringify(rows, null, 2)
        : [
            "id,lodgeName,state,district,city,place,rooms,mobile,mapsLink,status",
            ...rows.map((r) =>
              [
                r.id,
                r.lodgeName,
                r.state,
                r.district,
                r.city,
                r.place,
                r.rooms,
                r.mobile,
                r.mapsLink || "",
                r.status,
              ]
                .map((v) => `"${String(v).replace(/"/g, '""')}"`)
                .join(",")
            ),
          ].join("\n");

    const blob = new Blob([content], { type: format === "json" ? "application/json" : "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `lodges.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (!authChecked) {
    return (
      <div className="min-h-screen flex items-center justify-center text-cream/70 text-sm">
        Loading admin portal...
      </div>
    );
  }

  if (!authenticated) {
    return (
      <div className="min-h-screen flex flex-col">
        <header className="border-b border-cream/10 px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <a href="/" className="font-semibold text-cream">
              lodgebooking.in
            </a>
            <span className="rounded bg-cream/10 px-2 py-0.5 text-xs text-cream/80">Admin</span>
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center p-6">
          <div className="w-full max-w-md rounded-2xl border border-cream/15 bg-black/25 p-6">
            {needsSetup ? (
              <form onSubmit={handleSetup} className="space-y-4">
                <h1 className="text-2xl font-semibold">First-Time Admin Setup</h1>
                <p className="text-sm text-cream/70">
                  Create your own password to protect the lodge submissions list.
                </p>
                <div>
                  <label className="block text-sm mb-1">New password (min 6 characters)</label>
                  <input
                    type={showPasswords ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-cream/20 bg-black/30 px-3 py-2 text-cream"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm mb-1">Confirm password</label>
                  <input
                    type={showPasswords ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-lg border border-cream/20 bg-black/30 px-3 py-2 text-cream"
                    required
                  />
                </div>
                <label className="flex items-center gap-2 text-xs text-cream/80">
                  <input
                    type="checkbox"
                    checked={showPasswords}
                    onChange={(e) => setShowPasswords(e.target.checked)}
                  />
                  Show passwords
                </label>
                <div>
                  <label className="block text-sm mb-1">Password hint (optional)</label>
                  <input
                    type="text"
                    value={newHint}
                    onChange={(e) => setNewHint(e.target.value)}
                    className="w-full rounded-lg border border-cream/20 bg-black/30 px-3 py-2 text-cream"
                  />
                </div>
                {authError && <p className="text-sm text-rose-300">{authError}</p>}
                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full rounded-lg bg-cream text-coffee font-semibold py-2.5 disabled:opacity-60"
                >
                  {authBusy ? "Saving..." : "Save password & open admin"}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLogin} className="space-y-4">
                <h1 className="text-2xl font-semibold">Admin Login</h1>
                {hint && <p className="text-xs text-cream/60">Hint: {hint}</p>}
                <div>
                  <label className="block text-sm mb-1">Password</label>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-lg border border-cream/20 bg-black/30 px-3 py-2 text-cream"
                    required
                  />
                </div>
                {authError && <p className="text-sm text-rose-300">{authError}</p>}
                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full rounded-lg bg-cream text-coffee font-semibold py-2.5 disabled:opacity-60"
                >
                  {authBusy ? "Signing in..." : "Sign in"}
                </button>
              </form>
            )}
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <header className="border-b border-cream/10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <a href="/" className="font-semibold text-cream">
            lodgebooking.in
          </a>
          <span className="rounded bg-cream/10 px-2 py-0.5 text-xs text-cream/80">Admin</span>
          {toast && <span className="text-xs text-emerald-300">{toast}</span>}
        </div>
        <div className="flex items-center gap-2">
          <a
            href="/"
            className="rounded-lg border border-cream/20 px-3 py-1.5 text-sm text-cream/90 hover:bg-cream/10"
          >
            View Site
          </a>
          <button
            onClick={handleLogout}
            className="rounded-lg border border-cream/20 px-3 py-1.5 text-sm text-cream/90 hover:bg-cream/10"
          >
            Lock / Logout
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-6 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold">Lodge submissions</h1>
            <p className="text-sm text-cream/70">
              Verify, edit, approve, and publish lodges to the main directory.
            </p>
          </div>
          <button
            onClick={loadSubmissions}
            className="rounded-lg border border-cream/20 px-4 py-2 text-sm hover:bg-cream/10"
          >
            {loading ? "Refreshing..." : "Refresh"}
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-2">
            {(
              [
                ["all", `All (${counts.all})`],
                ["pending", `Pending (${counts.pending})`],
                ["approved", `Approved (${counts.approved})`],
                ["rejected", `Rejected (${counts.rejected})`],
              ] as const
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setFilter(key)}
                className={`rounded-full px-4 py-1.5 text-sm border ${
                  filter === key
                    ? "bg-cream text-coffee border-cream font-medium"
                    : "border-cream/20 text-cream/80 hover:bg-cream/10"
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, city, district, mobile..."
            className="w-full sm:w-72 rounded-xl border border-cream/20 bg-black/25 px-4 py-2 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2 rounded-xl border border-cream/15 bg-black/20 p-3">
          <button
            onClick={() => exportData("json")}
            className="rounded-lg border border-cream/20 px-3 py-1.5 text-xs hover:bg-cream/10"
          >
            ↓ JSON
          </button>
          <button
            onClick={() => exportData("csv")}
            className="rounded-lg border border-cream/20 px-3 py-1.5 text-xs hover:bg-cream/10"
          >
            ↓ CSV
          </button>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-2xl border border-cream/15 bg-black/20 p-10 text-center text-cream/70">
            No submissions yet.
          </div>
        ) : (
          <div className="space-y-4">
            {filtered.map((sub) => {
              const photos = Array.isArray(sub.photos) ? sub.photos : [];
              const avg =
                sub.ratingCount > 0 ? (sub.ratingSum / sub.ratingCount).toFixed(1) : "0.0";
              return (
                <div
                  key={sub.id}
                  className="rounded-2xl border border-cream/15 bg-black/25 p-5 space-y-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-semibold">{sub.lodgeName}</h2>
                      <p className="text-sm text-cream/75">
                        {[sub.city, sub.district, sub.state].filter(Boolean).join(", ") || sub.place}
                        {" · "}
                        {sub.rooms} rooms · ★ {avg} ({sub.ratingCount})
                      </p>
                      <p className="text-xs text-cream/65 mt-1">
                        Mobile: <span className="text-cream">{sub.mobile}</span>
                        {sub.mapsLink && (
                          <>
                            {" · "}
                            <a
                              href={sub.mapsLink}
                              target="_blank"
                              rel="noreferrer"
                              className="underline text-amber-300"
                            >
                              Maps link
                            </a>
                          </>
                        )}
                      </p>
                    </div>
                    <span
                      className={`rounded-full border px-3 py-1 text-xs capitalize ${
                        STATUS_BADGE[sub.status] || STATUS_BADGE.pending
                      }`}
                    >
                      {sub.status}
                    </span>
                  </div>

                  {photos.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2">
                      {photos.map((src, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => setPreviewPhotos(photos)}
                          className="overflow-hidden rounded-lg border border-cream/20"
                        >
                          <img
                            src={src}
                            alt={`${sub.lodgeName} ${idx + 1}`}
                            className="h-16 w-24 object-cover"
                          />
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-cream/10">
                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => setStatus(sub.id, "pending")}
                        className="rounded-lg border border-cream/20 px-3 py-1.5 text-xs hover:bg-cream/10"
                      >
                        Pending
                      </button>
                      <button
                        onClick={() => setStatus(sub.id, "approved")}
                        className="rounded-lg bg-emerald-500/20 border border-emerald-400/40 text-emerald-200 px-3 py-1.5 text-xs hover:bg-emerald-500/30"
                      >
                        ✓ Approve
                      </button>
                      <button
                        onClick={() => setStatus(sub.id, "rejected")}
                        className="rounded-lg bg-rose-500/20 border border-rose-400/40 text-rose-200 px-3 py-1.5 text-xs hover:bg-rose-500/30"
                      >
                        ✕ Reject
                      </button>
                      <button
                        onClick={() => openEdit(sub)}
                        className="rounded-lg bg-amber-400/20 border border-amber-300/40 text-amber-200 px-3 py-1.5 text-xs hover:bg-amber-400/30"
                      >
                        ✎ Edit
                      </button>
                    </div>
                    <button
                      onClick={() => handleDelete(sub.id)}
                      className="rounded-lg border border-rose-400/30 text-rose-300 px-3 py-1.5 text-xs hover:bg-rose-500/20"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {editDraft && (
        <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
          <form
            onSubmit={saveEdit}
            className="w-full max-w-lg rounded-2xl border border-cream/20 bg-coffee p-6 space-y-4 max-h-[90vh] overflow-y-auto"
          >
            <h2 className="text-xl font-semibold">Edit Lodge #{editDraft.id}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="sm:col-span-2">
                <label className="block text-xs mb-1">Lodge name</label>
                <input
                  value={editDraft.lodgeName}
                  onChange={(e) => setEditDraft({ ...editDraft, lodgeName: e.target.value })}
                  className="w-full rounded-lg border border-cream/20 bg-black/30 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs mb-1">State</label>
                <input
                  value={editDraft.state}
                  onChange={(e) => setEditDraft({ ...editDraft, state: e.target.value })}
                  className="w-full rounded-lg border border-cream/20 bg-black/30 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs mb-1">District</label>
                <input
                  value={editDraft.district}
                  onChange={(e) => setEditDraft({ ...editDraft, district: e.target.value })}
                  className="w-full rounded-lg border border-cream/20 bg-black/30 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs mb-1">City</label>
                <input
                  value={editDraft.city}
                  onChange={(e) => setEditDraft({ ...editDraft, city: e.target.value })}
                  className="w-full rounded-lg border border-cream/20 bg-black/30 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs mb-1">Rooms</label>
                <input
                  type="number"
                  min={1}
                  max={1000}
                  value={editDraft.rooms}
                  onChange={(e) => setEditDraft({ ...editDraft, rooms: e.target.value })}
                  className="w-full rounded-lg border border-cream/20 bg-black/30 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs mb-1">Mobile</label>
                <input
                  value={editDraft.mobile}
                  onChange={(e) => setEditDraft({ ...editDraft, mobile: e.target.value })}
                  className="w-full rounded-lg border border-cream/20 bg-black/30 px-3 py-2 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs mb-1">Status</label>
                <select
                  value={editDraft.status}
                  onChange={(e) => setEditDraft({ ...editDraft, status: e.target.value })}
                  className="w-full rounded-lg border border-cream/20 bg-black/30 px-3 py-2 text-sm"
                >
                  <option value="pending">pending</option>
                  <option value="approved">approved</option>
                  <option value="rejected">rejected</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs mb-1">Google Maps link</label>
                <input
                  value={editDraft.mapsLink}
                  onChange={(e) => setEditDraft({ ...editDraft, mapsLink: e.target.value })}
                  className="w-full rounded-lg border border-cream/20 bg-black/30 px-3 py-2 text-sm"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs mb-1">Photos (up to 3 URLs / data images, one per line)</label>
                <textarea
                  rows={3}
                  value={editDraft.photosText}
                  onChange={(e) => setEditDraft({ ...editDraft, photosText: e.target.value })}
                  className="w-full rounded-lg border border-cream/20 bg-black/30 px-3 py-2 text-xs"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setEditDraft(null)}
                className="rounded-lg border border-cream/20 px-4 py-2 text-sm"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingEdit}
                className="rounded-lg bg-cream text-coffee font-semibold px-4 py-2 text-sm disabled:opacity-60"
              >
                {savingEdit ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        </div>
      )}

      {previewPhotos && (
        <div
          onClick={() => setPreviewPhotos(null)}
          className="fixed inset-0 z-50 bg-black/85 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-3xl rounded-2xl border border-cream/20 bg-coffee p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="font-semibold">Lodge Photos ({previewPhotos.length})</h3>
              <button
                onClick={() => setPreviewPhotos(null)}
                className="rounded-lg border border-cream/20 px-3 py-1 text-xs"
              >
                Close
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {previewPhotos.map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt={`Preview ${i + 1}`}
                  className="w-full h-52 object-cover rounded-xl border border-cream/15"
                />
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
