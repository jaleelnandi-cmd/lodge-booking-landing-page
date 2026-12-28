"use client";

import { useCallback, useEffect, useMemo, useState, type FormEvent, type ReactNode } from "react";

/*
 * Admin console for lodgebooking.in
 *
 * Security note: the admin password is NOT stored in the browser. It is hashed (scrypt + salt)
 * on the server and stored in PostgreSQL; the browser only holds an httpOnly session cookie.
 * Submissions are also stored in PostgreSQL. The "Reset Demo Password" option is intended for
 * local/demo testing only — disable it before going live by setting ADMIN_DEMO_RESET=false.
 */

type Status = "pending" | "approved" | "rejected";
type Submission = {
  id: number;
  lodgeName: string;
  place: string;
  rooms: number;
  mobile: string;
  mapsLink: string | null;
  latitude: string | null;
  longitude: string | null;
  status: Status;
  createdAt: string;
  updatedAt: string;
};
type AdminStatus = { isSetup: boolean; hint: string | null; authenticated: boolean; demoReset: boolean };

async function api<T>(url: string, init?: RequestInit): Promise<{ ok: boolean; data: T & { error?: string } }> {
  const res = await fetch(url, {
    ...init,
    headers: { "Content-Type": "application/json", ...(init?.headers ?? {}) },
    cache: "no-store",
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  return { ok: res.ok, data };
}

export default function AdminClient() {
  const [status, setStatus] = useState<AdminStatus | null>(null);
  const [loadErr, setLoadErr] = useState("");

  const refresh = useCallback(async () => {
    try {
      const { ok, data } = await api<AdminStatus>("/api/admin/status");
      if (!ok) throw new Error();
      setStatus(data);
    } catch {
      setLoadErr("Could not reach the server. Please reload.");
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return (
    <div className="min-h-svh bg-gradient-to-br from-coffee via-coffee to-maroon">
      <header className="border-b border-cream/10 bg-coffee/70 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6">
          <a href="/" className="font-semibold tracking-wide">
            lodgebooking<span className="text-gold">.in</span>
            <span className="ml-2 rounded-md bg-maroon px-2 py-0.5 text-xs text-gold">Admin</span>
          </a>
          {status?.authenticated && (
            <button
              onClick={async () => {
                await api("/api/admin/logout", { method: "POST" });
                await refresh();
              }}
              className="rounded-lg border border-cream/20 px-3 py-1.5 text-sm hover:bg-cream/10"
            >
              Lock / Logout
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
        {loadErr && <p className="text-red-300">{loadErr}</p>}
        {!status && !loadErr && <p className="text-cream/60">Loading…</p>}
        {status && !status.isSetup && <SetupScreen onDone={refresh} />}
        {status && status.isSetup && !status.authenticated && (
          <LoginScreen hint={status.hint} demoReset={status.demoReset} onDone={refresh} />
        )}
        {status?.authenticated && <Dashboard onUnauthorized={refresh} />}
      </main>
    </div>
  );
}

/* ---------------------------- Setup ---------------------------- */

function Card({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-cream/15 bg-coffee/80 p-6 shadow-2xl shadow-black/40 sm:p-8">
      <h1 className="text-2xl font-bold">{title}</h1>
      {subtitle && <p className="mt-2 text-sm text-cream/70">{subtitle}</p>}
      <div className="mt-6">{children}</div>
    </div>
  );
}

function SetupScreen({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [hint, setHint] = useState("");
  const [show, setShow] = useState(false);
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setErr("");
    if (password.length < 6) return setErr("Password must be at least 6 characters.");
    if (password !== confirm) return setErr("Passwords do not match.");
    setBusy(true);
    const { ok, data } = await api("/api/admin/setup", {
      method: "POST",
      body: JSON.stringify({ password, confirm, hint }),
    });
    setBusy(false);
    if (!ok) return setErr(data.error ?? "Setup failed.");
    onDone();
  }

  return (
    <Card
      title="First-Time Admin Setup"
      subtitle="No admin password exists yet. Create your own password to protect the lodge submissions list."
    >
      <form onSubmit={submit} className="space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-sm text-cream/85">New password (min 6 characters)</span>
          <input
            type={show ? "text" : "password"}
            className="field"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="new-password"
            required
            minLength={6}
          />
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm text-cream/85">Confirm password</span>
          <input
            type={show ? "text" : "password"}
            className="field"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
            required
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-cream/70">
          <input type="checkbox" checked={show} onChange={(e) => setShow(e.target.checked)} /> Show passwords
        </label>
        <label className="block">
          <span className="mb-1.5 block text-sm text-cream/85">Password hint (optional, shown on login)</span>
          <input className="field" value={hint} onChange={(e) => setHint(e.target.value)} maxLength={200} />
        </label>
        {err && <p className="text-sm text-red-300">{err}</p>}
        <button
          disabled={busy}
          className="w-full rounded-xl bg-cream py-3 font-semibold text-coffee hover:bg-white disabled:opacity-60"
        >
          {busy ? "Saving…" : "Save password & open admin"}
        </button>
        <p className="rounded-lg border border-gold/20 bg-maroon/40 p-3 text-xs leading-relaxed text-cream/70">
          🔒 The password is hashed on the server (scrypt + salt) and stored in PostgreSQL — never in plain
          text and never in browser storage. Before collecting real public data at scale, deploy over HTTPS and
          disable the demo reset (<code>ADMIN_DEMO_RESET=false</code>).
        </p>
      </form>
    </Card>
  );
}

/* ---------------------------- Login ---------------------------- */

function LoginScreen({ hint, demoReset, onDone }: { hint: string | null; demoReset: boolean; onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [resetOpen, setResetOpen] = useState(false);
  const [resetText, setResetText] = useState("");
  const [resetErr, setResetErr] = useState("");

  async function submit(e: FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const { ok, data } = await api("/api/admin/login", { method: "POST", body: JSON.stringify({ password }) });
    setBusy(false);
    if (!ok) return setErr(data.error ?? "Login failed.");
    onDone();
  }

  async function reset() {
    setResetErr("");
    const { ok, data } = await api("/api/admin/reset", { method: "POST", body: JSON.stringify({ confirm: resetText }) });
    if (!ok) return setResetErr(data.error ?? "Reset failed.");
    onDone();
  }

  return (
    <div className="space-y-6">
      <Card title="Admin Login" subtitle="Enter the admin password to unlock the lodge submissions.">
        <form onSubmit={submit} className="space-y-4">
          <input
            type="password"
            className="field"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            autoFocus
            required
          />
          {err && <p className="text-sm text-red-300">{err}</p>}
          <button
            disabled={busy}
            className="w-full rounded-xl bg-cream py-3 font-semibold text-coffee hover:bg-white disabled:opacity-60"
          >
            {busy ? "Checking…" : "Unlock"}
          </button>
          {hint && (
            <div className="text-sm">
              <button type="button" onClick={() => setShowHint((s) => !s)} className="text-gold underline">
                {showHint ? "Hide hint" : "Show password hint"}
              </button>
              {showHint && <p className="mt-2 text-cream/75">Hint: {hint}</p>}
            </div>
          )}
        </form>
      </Card>

      {demoReset && (
        <div className="mx-auto w-full max-w-md rounded-2xl border border-amber-400/30 bg-amber-900/20 p-5 text-sm">
          <button
            onClick={() => setResetOpen((o) => !o)}
            className="flex w-full items-center justify-between font-semibold text-amber-200"
          >
            ⚠️ Reset Demo Password (local / demo testing only)
            <span>{resetOpen ? "−" : "+"}</span>
          </button>
          {resetOpen && (
            <div className="mt-3 space-y-3 text-cream/75">
              <p>
                This removes the admin password so the First-Time Setup screen appears again. Lodge submissions are
                kept. <strong>Only for local/demo testing</strong> — anyone who can open this page can use it, so
                disable it in production with <code>ADMIN_DEMO_RESET=false</code>.
              </p>
              <input
                className="field"
                placeholder="Type RESET to confirm"
                value={resetText}
                onChange={(e) => setResetText(e.target.value)}
              />
              {resetErr && <p className="text-red-300">{resetErr}</p>}
              <button
                onClick={reset}
                disabled={resetText !== "RESET"}
                className="w-full rounded-xl border border-amber-400/50 py-2.5 font-semibold text-amber-200 hover:bg-amber-400/10 disabled:opacity-40"
              >
                Reset demo password
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

/* ---------------------------- Dashboard ---------------------------- */

const STATUS_STYLE: Record<Status, string> = {
  pending: "bg-amber-500/15 text-amber-200 border-amber-400/30",
  approved: "bg-emerald-500/15 text-emerald-200 border-emerald-400/30",
  rejected: "bg-red-500/15 text-red-200 border-red-400/30",
};

function toCsv(rows: Submission[]): string {
  const cols: (keyof Submission)[] = [
    "id",
    "lodgeName",
    "place",
    "rooms",
    "mobile",
    "mapsLink",
    "latitude",
    "longitude",
    "status",
    "createdAt",
  ];
  const esc = (v: unknown) => {
    const s = v == null ? "" : String(v);
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return [cols.join(","), ...rows.map((r) => cols.map((c) => esc(r[c])).join(","))].join("\r\n");
}

function download(name: string, content: string, type: string) {
  const blob = new Blob([type.includes("csv") ? "\uFEFF" + content : content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function Dashboard({ onUnauthorized }: { onUnauthorized: () => void }) {
  const [rows, setRows] = useState<Submission[] | null>(null);
  const [filter, setFilter] = useState<"all" | Status>("all");
  const [q, setQ] = useState("");
  const [scope, setScope] = useState<"approved" | "filtered">("approved");
  const [toast, setToast] = useState("");

  const load = useCallback(async () => {
    const { ok, data } = await api<{ submissions: Submission[] }>("/api/admin/submissions");
    if (!ok) return onUnauthorized();
    setRows(data.submissions);
  }, [onUnauthorized]);

  useEffect(() => {
    void load();
  }, [load]);

  function flash(msg: string) {
    setToast(msg);
    setTimeout(() => setToast(""), 2200);
  }

  async function setStatus(id: number, status: Status) {
    const { ok, data } = await api<{ submission: Submission }>(`/api/admin/submissions/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    if (!ok) return flash(data.error ?? "Update failed");
    setRows((rs) => rs?.map((r) => (r.id === id ? data.submission : r)) ?? null);
  }

  async function remove(r: Submission) {
    if (!window.confirm(`Delete "${r.lodgeName}" permanently?`)) return;
    const { ok } = await api(`/api/admin/submissions/${r.id}`, { method: "DELETE" });
    if (!ok) return flash("Delete failed");
    setRows((rs) => rs?.filter((x) => x.id !== r.id) ?? null);
    flash("Deleted");
  }

  const counts = useMemo(() => {
    const c = { all: 0, pending: 0, approved: 0, rejected: 0 };
    rows?.forEach((r) => {
      c.all++;
      c[r.status]++;
    });
    return c;
  }, [rows]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return (rows ?? []).filter(
      (r) =>
        (filter === "all" || r.status === filter) &&
        (!term || [r.lodgeName, r.place, r.mobile].some((v) => v.toLowerCase().includes(term))),
    );
  }, [rows, filter, q]);

  const exportRows = scope === "approved" ? (rows ?? []).filter((r) => r.status === "approved") : filtered;
  const stamp = new Date().toISOString().slice(0, 10);

  async function copy(text: string, label: string) {
    try {
      await navigator.clipboard.writeText(text);
      flash(`${label} copied (${exportRows.length} rows)`);
    } catch {
      flash("Clipboard not available — use Download");
    }
  }

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Lodge submissions</h1>
          <p className="text-sm text-cream/60">Review, approve and export lodges for the full site.</p>
        </div>
        <button onClick={() => void load()} className="rounded-lg border border-cream/20 px-3 py-2 text-sm hover:bg-cream/10">
          ↻ Refresh
        </button>
      </div>

      {/* Filters */}
      <div className="mt-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-wrap gap-2">
          {(["all", "pending", "approved", "rejected"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full border px-3.5 py-1.5 text-sm capitalize transition ${
                filter === f ? "border-cream bg-cream text-coffee" : "border-cream/20 text-cream/80 hover:bg-cream/10"
              }`}
            >
              {f} <span className="opacity-70">({counts[f]})</span>
            </button>
          ))}
        </div>
        <input
          className="field md:max-w-xs"
          placeholder="Search name, place, mobile…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {/* Export */}
      <div className="mt-4 flex flex-col gap-3 rounded-xl border border-cream/10 bg-coffee/60 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-cream/70">Export:</span>
          <select
            value={scope}
            onChange={(e) => setScope(e.target.value as "approved" | "filtered")}
            className="rounded-lg border border-cream/20 bg-coffee px-2 py-1.5 text-cream"
          >
            <option value="approved">Approved only ({counts.approved})</option>
            <option value="filtered">Current view ({filtered.length})</option>
          </select>
        </div>
        <div className="grid grid-cols-2 gap-2 sm:flex">
          <ExportBtn onClick={() => copy(JSON.stringify(exportRows, null, 2), "JSON")}>Copy JSON</ExportBtn>
          <ExportBtn onClick={() => copy(toCsv(exportRows), "CSV")}>Copy CSV</ExportBtn>
          <ExportBtn onClick={() => download(`lodges-${scope}-${stamp}.json`, JSON.stringify(exportRows, null, 2), "application/json")}>
            ⬇ JSON
          </ExportBtn>
          <ExportBtn onClick={() => download(`lodges-${scope}-${stamp}.csv`, toCsv(exportRows), "text/csv;charset=utf-8")}>
            ⬇ CSV
          </ExportBtn>
        </div>
      </div>

      {/* List */}
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {rows === null && <p className="text-cream/60">Loading…</p>}
        {rows !== null && filtered.length === 0 && (
          <p className="rounded-xl border border-dashed border-cream/20 p-8 text-center text-cream/60 md:col-span-2">
            No submissions {filter !== "all" ? `with status “${filter}”` : "yet"}.
          </p>
        )}
        {filtered.map((r) => (
          <article key={r.id} className="rounded-2xl border border-cream/10 bg-coffee/70 p-5 shadow-lg shadow-black/20">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="truncate text-lg font-semibold">{r.lodgeName}</h3>
                <p className="text-sm text-cream/65">
                  {r.place} · {r.rooms} room{r.rooms === 1 ? "" : "s"}
                </p>
              </div>
              <span className={`shrink-0 rounded-full border px-2.5 py-0.5 text-xs capitalize ${STATUS_STYLE[r.status]}`}>
                {r.status}
              </span>
            </div>
            <div className="mt-3 space-y-1 text-sm">
              <p>
                📞{" "}
                <a href={`tel:${r.mobile}`} className="hover:text-gold">
                  {r.mobile}
                </a>
                {" · "}
                <a
                  href={`https://wa.me/${r.mobile.replace(/\D/g, "").replace(/^(\d{10})$/, "91$1")}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-300 hover:underline"
                >
                  WhatsApp
                </a>
              </p>
              {r.mapsLink && (
                <p className="truncate">
                  📍{" "}
                  <a href={r.mapsLink} target="_blank" rel="noopener noreferrer" className="text-gold hover:underline">
                    {r.latitude && r.longitude ? `${r.latitude}, ${r.longitude}` : "Open in Google Maps"}
                  </a>
                </p>
              )}
              <p className="text-xs text-cream/45">
                #{r.id} · Submitted {new Date(r.createdAt).toLocaleString("en-IN")}
              </p>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {(["pending", "approved", "rejected"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setStatus(r.id, s)}
                  disabled={r.status === s}
                  className={`rounded-lg border px-3 py-1.5 text-sm capitalize transition disabled:cursor-default ${
                    r.status === s ? STATUS_STYLE[s] : "border-cream/15 text-cream/75 hover:bg-cream/10"
                  }`}
                >
                  {s === "approved" ? "✓ " : s === "rejected" ? "✕ " : "• "}
                  {s}
                </button>
              ))}
              <button
                onClick={() => remove(r)}
                className="ml-auto rounded-lg border border-red-400/30 px-3 py-1.5 text-sm text-red-200 hover:bg-red-500/10"
              >
                Delete
              </button>
            </div>
          </article>
        ))}
      </div>

      {toast && (
        <div className="fixed inset-x-0 bottom-6 z-50 mx-auto w-fit rounded-full bg-cream px-5 py-2.5 text-sm font-medium text-coffee shadow-xl">
          {toast}
        </div>
      )}
    </div>
  );
}

function ExportBtn({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <button onClick={onClick} className="rounded-lg border border-gold/30 px-3 py-2 text-sm text-gold hover:bg-gold/10">
      {children}
    </button>
  );
}
