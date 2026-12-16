"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { LANGUAGES, LANGUAGE_METADATA, POPULAR_LANGUAGES } from "@/lib/constants";

export interface AdminLanguageRecord {
  id: string;
  value: string;
  label: string;
  code: string;
  speechCode: string;
  flag: string;
  region: string;
  rtl: boolean;
  popular: boolean;
  enabled: boolean;
  notes: string;
  createdAt: string | null;
  updatedAt: string | null;
  createdBy: string;
}

interface LookupSuggestion {
  label: string;
  value: string;
  code: string;
  speechCode: string;
  flag: string;
  region: string;
  rtl: boolean;
  nativeName: string;
  summary: string;
  alreadyExists?: boolean;
  matchedExisting?: string | null;
}

interface MergedCatalogItem {
  id: string;
  value: string;
  label: string;
  code: string;
  speechCode: string;
  flag: string;
  region: string;
  rtl: boolean;
  popular: boolean;
  enabled: boolean;
  notes: string;
  source: "custom" | "built-in" | "override";
  users: number;
  updatedAt: string | null;
  createdBy: string;
}

function slugify(value: string) {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

const EMPTY_FORM = {
  id: "",
  label: "",
  value: "",
  code: "",
  speechCode: "",
  flag: "",
  region: "",
  rtl: false,
  popular: false,
  enabled: true,
  notes: "",
};

export default function LanguagesManager({
  token,
  languageBreakdown,
}: {
  token: string;
  languageBreakdown: Array<{ name: string; users: number }>;
}) {
  const [customLanguages, setCustomLanguages] = useState<AdminLanguageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // AI Lookup Assistant state
  const [lookupQuery, setLookupQuery] = useState("");
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState("");
  const [suggestions, setSuggestions] = useState<LookupSuggestion[]>([]);

  // Form state
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showGuide, setShowGuide] = useState(false);

  // Catalog filter state
  const [catalogSearch, setCatalogSearch] = useState("");
  const [catalogFilter, setCatalogFilter] = useState<"all" | "custom" | "built-in" | "popular" | "hidden">("all");
  const [busyRowId, setBusyRowId] = useState<string | null>(null);

  const fetchCustomLanguages = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/admin/languages", {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      });
      const payload = (await res.json()) as {
        ok?: boolean;
        languages?: AdminLanguageRecord[];
        error?: string;
      };
      if (!res.ok || !payload.ok) {
        throw new Error(payload.error || "Could not load custom languages.");
      }
      setCustomLanguages(payload.languages ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load custom languages.");
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    void fetchCustomLanguages();
  }, [fetchCustomLanguages]);

  const userCountMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of languageBreakdown) {
      map.set(item.name.trim().toLowerCase(), item.users);
    }
    return map;
  }, [languageBreakdown]);

  const mergedCatalog = useMemo<MergedCatalogItem[]>(() => {
    const byValue = new Map<string, MergedCatalogItem>();
    const popularSet = new Set(POPULAR_LANGUAGES.map((l) => l.toLowerCase()));

    for (const lang of LANGUAGES) {
      const meta = LANGUAGE_METADATA[lang.value];
      const key = lang.value.toLowerCase();
      byValue.set(key, {
        id: slugify(lang.value),
        value: lang.value,
        label: lang.label,
        code: meta?.code || "en",
        speechCode: meta?.speechCode || "en-US",
        flag: meta?.flag || "🌐",
        region: "",
        rtl: Boolean(meta?.rtl),
        popular: popularSet.has(key),
        enabled: true,
        notes: "",
        source: "built-in",
        users: userCountMap.get(key) ?? 0,
        updatedAt: null,
        createdBy: "Built-in",
      });
    }

    for (const custom of customLanguages) {
      const key = custom.value.toLowerCase();
      const existsBuiltIn = byValue.has(key);
      byValue.set(key, {
        id: custom.id,
        value: custom.value,
        label: custom.label,
        code: custom.code,
        speechCode: custom.speechCode,
        flag: custom.flag || "🌐",
        region: custom.region || "",
        rtl: custom.rtl,
        popular: custom.popular,
        enabled: custom.enabled,
        notes: custom.notes || "",
        source: existsBuiltIn ? "override" : "custom",
        users: userCountMap.get(key) ?? 0,
        updatedAt: custom.updatedAt,
        createdBy: custom.createdBy || "Admin",
      });
    }

    return Array.from(byValue.values()).sort((a, b) => a.label.localeCompare(b.label));
  }, [customLanguages, userCountMap]);

  const stats = useMemo(() => {
    const active = mergedCatalog.filter((l) => l.enabled).length;
    const customOnly = mergedCatalog.filter((l) => l.source === "custom").length;
    const hidden = mergedCatalog.filter((l) => !l.enabled).length;
    const popular = mergedCatalog.filter((l) => l.popular && l.enabled).length;
    return { total: mergedCatalog.length, active, customOnly, hidden, popular };
  }, [mergedCatalog]);

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    return mergedCatalog.filter((item) => {
      if (catalogFilter === "custom" && item.source === "built-in") return false;
      if (catalogFilter === "built-in" && item.source !== "built-in") return false;
      if (catalogFilter === "popular" && !item.popular) return false;
      if (catalogFilter === "hidden" && item.enabled) return false;
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.value.toLowerCase().includes(q) ||
        item.code.toLowerCase().includes(q) ||
        item.speechCode.toLowerCase().includes(q) ||
        item.region.toLowerCase().includes(q)
      );
    });
  }, [mergedCatalog, catalogSearch, catalogFilter]);

  // Live form validation
  const formValidation = useMemo(() => {
    const warnings: string[] = [];
    const errors: string[] = [];
    const val = form.value.trim();
    const code = form.code.trim().toLowerCase();
    const speech = form.speechCode.trim();

    if (val) {
      const existing = mergedCatalog.find((l) => l.value.toLowerCase() === val.toLowerCase());
      if (existing && editingId !== existing.id) {
        warnings.push(
          `"${existing.label}" already exists (${existing.source === "built-in" ? "built-in" : "custom"}). Saving will update/override it.`
        );
      }
    }
    if (code && !/^[a-z]{2,3}(-[a-z0-9]{2,8})?$/i.test(code)) {
      errors.push("ISO code should be 2–3 lowercase letters (e.g. fil, ceb, tl, sw).");
    }
    if (speech && !/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})+$/i.test(speech)) {
      errors.push("Speech/TTS code should follow BCP-47 format like fil-PH or en-US.");
    }
    return { warnings, errors };
  }, [form.value, form.code, form.speechCode, mergedCatalog, editingId]);

  const handleLookup = async (overrideQuery?: string) => {
    const q = (overrideQuery ?? lookupQuery).trim();
    if (!q) return;
    if (overrideQuery) setLookupQuery(overrideQuery);
    setLookupLoading(true);
    setLookupError("");
    setSuggestions([]);
    try {
      const res = await fetch("/api/admin/languages/lookup", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: q,
          customValues: customLanguages.map((l) => l.value),
        }),
      });
      const payload = (await res.json()) as {
        ok?: boolean;
        suggestions?: LookupSuggestion[];
        error?: string;
      };
      if (!res.ok || !payload.ok) {
        throw new Error(payload.error || "Could not look up language.");
      }
      setSuggestions(payload.suggestions ?? []);
      if (!payload.suggestions?.length) {
        setLookupError("No matching languages found. Try a country or language name like 'Philippines' or 'Tagalog'.");
      }
    } catch (err) {
      setLookupError(err instanceof Error ? err.message : "Could not look up language.");
    } finally {
      setLookupLoading(false);
    }
  };

  const applySuggestion = (s: LookupSuggestion) => {
    setEditingId(null);
    setForm({
      id: "",
      label: s.label,
      value: s.value,
      code: s.code,
      speechCode: s.speechCode,
      flag: s.flag,
      region: s.region,
      rtl: s.rtl,
      popular: false,
      enabled: true,
      notes: s.nativeName ? `Native: ${s.nativeName}` : "",
    });
    setSuccess(`Auto-filled "${s.label}". Review the fields below and click Save Language.`);
    setError("");
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    if (formValidation.errors.length > 0) {
      setError(formValidation.errors[0]);
      return;
    }
    setSaving(true);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/admin/languages", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: editingId || undefined,
          value: form.value.trim(),
          label: form.label.trim(),
          code: form.code.trim().toLowerCase(),
          speechCode: form.speechCode.trim(),
          flag: form.flag.trim() || "🌐",
          region: form.region.trim(),
          rtl: form.rtl,
          popular: form.popular,
          enabled: form.enabled,
          notes: form.notes.trim(),
        }),
      });
      const payload = (await res.json()) as {
        ok?: boolean;
        language?: AdminLanguageRecord;
        error?: string;
      };
      if (!res.ok || !payload.ok) {
        throw new Error(payload.error || "Failed to save language.");
      }
      await fetchCustomLanguages();
      setSuccess(
        `${form.flag || "🌐"} ${form.label.trim()} saved! It is now live on both Gabvia Web and Mobile.`
      );
      setForm(EMPTY_FORM);
      setEditingId(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save language.");
    } finally {
      setSaving(false);
    }
  };

  const handleEditRow = (item: MergedCatalogItem) => {
    setEditingId(item.id);
    setForm({
      id: item.id,
      label: item.label,
      value: item.value,
      code: item.code,
      speechCode: item.speechCode,
      flag: item.flag,
      region: item.region,
      rtl: item.rtl,
      popular: item.popular,
      enabled: item.enabled,
      notes: item.notes,
    });
    setError("");
    setSuccess("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleToggleField = async (item: MergedCatalogItem, field: "enabled" | "popular") => {
    setBusyRowId(item.id);
    setError("");
    setSuccess("");
    try {
      const nextVal = !item[field];
      const res = await fetch("/api/admin/languages", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id: item.id,
          value: item.value,
          label: item.label,
          code: item.code,
          speechCode: item.speechCode,
          flag: item.flag,
          region: item.region,
          rtl: item.rtl,
          popular: field === "popular" ? nextVal : item.popular,
          enabled: field === "enabled" ? nextVal : item.enabled,
          notes: item.notes,
        }),
      });
      const payload = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !payload.ok) {
        throw new Error(payload.error || "Could not update language.");
      }
      await fetchCustomLanguages();
      setSuccess(
        field === "enabled"
          ? `${item.label} is now ${nextVal ? "visible" : "hidden"} on Web & Mobile.`
          : `${item.label} ${nextVal ? "pinned to" : "removed from"} Popular languages.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not update language.");
    } finally {
      setBusyRowId(null);
    }
  };

  const handleDeleteRow = async (item: MergedCatalogItem) => {
    const isOverride = item.source === "override";
    const confirmed = window.confirm(
      isOverride
        ? `Reset "${item.label}" back to its built-in default settings?`
        : `Permanently delete "${item.label}" from Gabvia? Existing user profiles with this language will still keep their text value, but it will no longer appear in language pickers.`
    );
    if (!confirmed) return;

    setBusyRowId(item.id);
    setError("");
    setSuccess("");
    try {
      const res = await fetch("/api/admin/languages", {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ id: item.id, value: item.value }),
      });
      const payload = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !payload.ok) {
        throw new Error(payload.error || "Could not delete language.");
      }
      await fetchCustomLanguages();
      setSuccess(
        isOverride
          ? `Reset "${item.label}" to built-in defaults.`
          : `Deleted "${item.label}" from Gabvia.`
      );
      if (editingId === item.id) {
        setEditingId(null);
        setForm(EMPTY_FORM);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not delete language.");
    } finally {
      setBusyRowId(null);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {/* Summary KPIs */}
      <div className="stat-grid">
        <article className="stat-card tone-blue">
          <div className="stat-top">
            <span>Active languages</span>
          </div>
          <strong>{stats.active}</strong>
          <p>{stats.total} total in catalog</p>
        </article>
        <article className="stat-card tone-green">
          <div className="stat-top">
            <span>Added via admin</span>
          </div>
          <strong>{stats.customOnly}</strong>
          <p>Synced live to Web & Mobile</p>
        </article>
        <article className="stat-card tone-violet">
          <div className="stat-top">
            <span>Popular quick-picks</span>
          </div>
          <strong>{stats.popular}</strong>
          <p>Shown at top of pickers</p>
        </article>
        <article className="stat-card tone-yellow">
          <div className="stat-top">
            <span>Hidden / disabled</span>
          </div>
          <strong>{stats.hidden}</strong>
          <p>Excluded from new signups</p>
        </article>
      </div>

      {/* Global feedback banners */}
      {error && <div className="qx-alert error"><span>{error}</span></div>}
      {success && <div className="qx-alert success"><span>{success}</span></div>}

      {/* Two-column: AI Lookup Helper + Add/Edit Form */}
      <div className="qx-two-col">
        {/* Left: AI Smart Language Assistant */}
        <section className="qx-card">
          <div className="qx-card-header">
            <div>
              <h2>Find &amp; verify a language</h2>
              <p>AI Language Assistant · ISO 639 &amp; BCP-47 verified</p>
            </div>
          </div>

          <p style={{ fontSize: "13px", color: "#64748b", margin: 0, lineHeight: 1.55 }}>
            Type a <strong>country, region, or language name</strong> and AI will return the official display label, ISO code, speech/TTS locale, flag, and duplicate check.
          </p>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              void handleLookup();
            }}
            style={{ display: "flex", gap: "8px" }}
          >
            <input
              type="text"
              value={lookupQuery}
              onChange={(e) => setLookupQuery(e.target.value)}
              placeholder="e.g. Philippines, Filipino, Cebuano, Javanese..."
              style={{ flex: 1 }}
            />
            <button
              type="submit"
              className="qx-pill-btn primary"
              disabled={lookupLoading || !lookupQuery.trim()}
            >
              {lookupLoading ? "Looking up…" : "✨ Auto-fill"}
            </button>
          </form>

          {/* Quick example chips */}
          <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" }}>
            <span style={{ fontSize: "11.5px", color: "#8a94a6", fontWeight: 600 }}>Try:</span>
            {["Philippines", "Indonesia regional", "Malay", "Khmer", "Burmese"].map((example) => (
              <button
                key={example}
                type="button"
                onClick={() => void handleLookup(example)}
                disabled={lookupLoading}
                className="qx-pill-btn soft"
                style={{ padding: "5px 12px", fontSize: "12px" }}
              >
                {example}
              </button>
            ))}
          </div>

          {lookupError && <div className="qx-alert error"><span>{lookupError}</span></div>}

          {/* Suggestions list */}
          {suggestions.length > 0 && (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px", marginTop: "4px" }}>
              <span style={{ fontSize: "11px", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: "#8a94a6" }}>
                Verified matches ({suggestions.length}) — click to auto-fill form
              </span>
              {suggestions.map((s) => (
                <div
                  key={`${s.value}-${s.code}`}
                  style={{
                    padding: "14px 16px",
                    borderRadius: "16px",
                    border: s.alreadyExists ? "1px solid rgba(217, 119, 6, 0.35)" : "1px solid rgba(15, 23, 42, 0.06)",
                    background: s.alreadyExists ? "#fffbeb" : "#f7f9fa",
                    display: "flex",
                    flexDirection: "column",
                    gap: "7px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "10px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px", flexWrap: "wrap" }}>
                      <span style={{ fontSize: "20px" }}>{s.flag}</span>
                      <strong style={{ fontSize: "14px", color: "#111827" }}>{s.label}</strong>
                      {s.nativeName && (
                        <span style={{ fontSize: "12px", color: "#8a94a6" }}>({s.nativeName})</span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => applySuggestion(s)}
                      className={`qx-pill-btn ${s.alreadyExists ? "" : "primary"}`}
                      style={{ padding: "6px 14px", fontSize: "12px" }}
                    >
                      {s.alreadyExists ? "Load anyway" : "Use this"}
                    </button>
                  </div>

                  <p style={{ margin: 0, fontSize: "12.5px", color: "#4b5563", lineHeight: 1.45 }}>
                    {s.summary}
                  </p>

                  <div style={{ display: "flex", flexWrap: "wrap", gap: "6px", fontSize: "11px" }}>
                    <code style={{ padding: "3px 8px", borderRadius: "999px", background: "#edf1f4", color: "#111827" }}>
                      value: {s.value}
                    </code>
                    <code style={{ padding: "3px 8px", borderRadius: "999px", background: "#edf1f4", color: "#111827" }}>
                      ISO: {s.code}
                    </code>
                    <code style={{ padding: "3px 8px", borderRadius: "999px", background: "#edf1f4", color: "#111827" }}>
                      TTS: {s.speechCode}
                    </code>
                    {s.region && (
                      <span className="qx-delta-pill soft" style={{ padding: "3px 9px", fontSize: "11px" }}>
                        {s.region}
                      </span>
                    )}
                    {s.rtl && (
                      <span style={{ padding: "3px 9px", borderRadius: "999px", background: "#fce7f3", color: "#be185d", fontWeight: 600 }}>
                        RTL
                      </span>
                    )}
                    {s.alreadyExists && (
                      <span style={{ padding: "3px 9px", borderRadius: "999px", background: "#fef3c7", color: "#92400e", fontWeight: 600 }}>
                        ⚠ Already in catalog{s.matchedExisting ? `: ${s.matchedExisting}` : ""}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Collapsible Field Guide */}
          <div style={{ marginTop: "auto", paddingTop: "10px", borderTop: "1px solid rgba(15, 23, 42, 0.06)" }}>
            <button
              type="button"
              onClick={() => setShowGuide((v) => !v)}
              style={{
                background: "none",
                border: "none",
                padding: 0,
                color: "#247bff",
                fontSize: "12.5px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              {showGuide ? "▾ Hide language formatting guide" : "▸ Show language formatting guide"}
            </button>
            {showGuide && (
              <ul style={{ margin: "10px 0 0", paddingLeft: "18px", fontSize: "12px", color: "#4b5563", lineHeight: 1.65 }}>
                <li>
                  <strong>Display Label:</strong> Shown in pickers. Include alternate name &amp; country if helpful, e.g.{" "}
                  <code>Filipino / Tagalog (Philippines)</code>.
                </li>
                <li>
                  <strong>Canonical Value:</strong> Saved to user profiles &amp; sent to Gemini for translation. Keep it short and clean, e.g.{" "}
                  <code>Filipino</code>.
                </li>
                <li>
                  <strong>ISO Code:</strong> 2-letter ISO 639-1 (<code>tl</code>, <code>jv</code>) or 3-letter ISO 639-3 (<code>fil</code>, <code>ceb</code>).
                </li>
                <li>
                  <strong>Speech / TTS Code:</strong> BCP-47 locale used for voice input &amp; text-to-speech, e.g.{" "}
                  <code>fil-PH</code>, <code>jv-ID</code>.
                </li>
                <li>
                  <strong>Instant Sync:</strong> Once saved, the language appears automatically on both Gabvia Web and Mobile without an app update.
                </li>
              </ul>
            )}
          </div>
        </section>

        {/* Right: Add / Edit Language Form */}
        <section className="qx-card">
          <div className="qx-card-header">
            <div>
              <h2>{editingId ? `Updating ${form.value || editingId}` : "Language details"}</h2>
              <p>{editingId ? "Edit language metadata & visibility" : "Add a new language to Web & Mobile"}</p>
            </div>
            {editingId && (
              <button
                type="button"
                className="qx-pill-btn soft"
                style={{ padding: "6px 12px", fontSize: "12px" }}
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_FORM);
                }}
              >
                Cancel edit
              </button>
            )}
          </div>

          {/* Live picker preview */}
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "11px 16px",
              borderRadius: "14px",
              background: "#f4f6f8",
              border: "1px dashed rgba(15, 23, 42, 0.14)",
              fontSize: "13px",
            }}
          >
            <span style={{ color: "#8a94a6", fontSize: "12px" }}>Picker preview</span>
            <span style={{ display: "flex", alignItems: "center", gap: "8px", fontWeight: 600, color: "#111827" }}>
              <span style={{ fontSize: "18px" }}>{form.flag || "🌐"}</span>
              <span>{form.label.trim() || "Filipino / Tagalog (Philippines)"}</span>
            </span>
          </div>

          <form onSubmit={handleSave} style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <label style={{ display: "flex", flexDirection: "column", gap: "5px", fontSize: "12px", fontWeight: 600, color: "#4b5563" }}>
                Display Label *
                <input
                  type="text"
                  required
                  value={form.label}
                  onChange={(e) => setForm((f) => ({ ...f, label: e.target.value }))}
                  placeholder="Filipino / Tagalog (Philippines)"
                />
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: "5px", fontSize: "12px", fontWeight: 600, color: "#4b5563" }}>
                Canonical Value *
                <input
                  type="text"
                  required
                  value={form.value}
                  onChange={(e) => setForm((f) => ({ ...f, value: e.target.value }))}
                  placeholder="Filipino"
                  disabled={Boolean(editingId)}
                />
              </label>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 88px", gap: "10px" }}>
              <label style={{ display: "flex", flexDirection: "column", gap: "5px", fontSize: "12px", fontWeight: 600, color: "#4b5563" }}>
                ISO Code *
                <input
                  type="text"
                  required
                  value={form.code}
                  onChange={(e) => setForm((f) => ({ ...f, code: e.target.value }))}
                  placeholder="fil"
                />
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: "5px", fontSize: "12px", fontWeight: 600, color: "#4b5563" }}>
                Speech / TTS Code *
                <input
                  type="text"
                  required
                  value={form.speechCode}
                  onChange={(e) => setForm((f) => ({ ...f, speechCode: e.target.value }))}
                  placeholder="fil-PH"
                />
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: "5px", fontSize: "12px", fontWeight: 600, color: "#4b5563" }}>
                Flag *
                <input
                  type="text"
                  required
                  value={form.flag}
                  onChange={(e) => setForm((f) => ({ ...f, flag: e.target.value }))}
                  placeholder="🇵🇭"
                  style={{ fontSize: "16px", textAlign: "center" }}
                />
              </label>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "10px" }}>
              <label style={{ display: "flex", flexDirection: "column", gap: "5px", fontSize: "12px", fontWeight: 600, color: "#4b5563" }}>
                Region (optional)
                <input
                  type="text"
                  value={form.region}
                  onChange={(e) => setForm((f) => ({ ...f, region: e.target.value }))}
                  placeholder="Southeast Asia"
                />
              </label>

              <label style={{ display: "flex", flexDirection: "column", gap: "5px", fontSize: "12px", fontWeight: 600, color: "#4b5563" }}>
                Admin Note (optional)
                <input
                  type="text"
                  value={form.notes}
                  onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
                  placeholder="Native: Wikang Filipino"
                />
              </label>
            </div>

            <div style={{ display: "flex", flexWrap: "wrap", gap: "18px", paddingTop: "4px" }}>
              <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#374151", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={form.enabled}
                  onChange={(e) => setForm((f) => ({ ...f, enabled: e.target.checked }))}
                />
                Enabled (live on Web &amp; Mobile)
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#374151", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={form.popular}
                  onChange={(e) => setForm((f) => ({ ...f, popular: e.target.checked }))}
                />
                Pin to Popular
              </label>
              <label style={{ display: "flex", alignItems: "center", gap: "6px", fontSize: "13px", color: "#374151", cursor: "pointer" }}>
                <input
                  type="checkbox"
                  checked={form.rtl}
                  onChange={(e) => setForm((f) => ({ ...f, rtl: e.target.checked }))}
                />
                Right-to-Left (RTL)
              </label>
            </div>

            {formValidation.warnings.map((w) => (
              <div key={w} className="qx-alert warning"><span>⚠ {w}</span></div>
            ))}

            {formValidation.errors.map((errMsg) => (
              <div key={errMsg} className="qx-alert error"><span>✕ {errMsg}</span></div>
            ))}

            <button
              type="submit"
              className="qx-pill-btn primary"
              disabled={saving || formValidation.errors.length > 0}
              style={{ justifyContent: "center", padding: "12px 20px", marginTop: "4px" }}
            >
              {saving ? "Saving to Firestore…" : editingId ? "Save Changes" : "Add Language to Gabvia"}
            </button>
          </form>
        </section>
      </div>

      {/* Full Language Catalog Table */}
      <section className="qx-card">
        <div className="qx-card-header" style={{ flexWrap: "wrap" }}>
          <div>
            <h2>All Gabvia Languages</h2>
            <p>{filteredCatalog.length} shown · synced live across Web &amp; Mobile</p>
          </div>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", alignItems: "center" }}>
            <input
              type="text"
              value={catalogSearch}
              onChange={(e) => setCatalogSearch(e.target.value)}
              placeholder="Search languages, ISO, or region..."
              style={{ minWidth: "220px", borderRadius: "9999px", padding: "8px 14px" }}
            />
            <div className="qx-pill-switch">
              {(
                [
                  ["all", "All"],
                  ["custom", "Admin Added"],
                  ["popular", "Popular"],
                  ["hidden", "Hidden"],
                  ["built-in", "Built-in"],
                ] as const
              ).map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setCatalogFilter(key)}
                  className={catalogFilter === key ? "selected" : ""}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {loading ? (
          <p className="panel-note">Loading dynamic languages from Firestore…</p>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table className="qx-table">
              <thead>
                <tr>
                  <th>Language</th>
                  <th>Value</th>
                  <th>ISO / TTS</th>
                  <th>Source</th>
                  <th>Users</th>
                  <th>Status</th>
                  <th style={{ textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredCatalog.map((item) => {
                  const busy = busyRowId === item.id;
                  return (
                    <tr key={item.id} style={{ opacity: item.enabled ? 1 : 0.55 }}>
                      <td style={{ fontWeight: 600 }}>
                        <span style={{ marginRight: "8px", fontSize: "17px" }}>{item.flag}</span>
                        {item.label}
                        {item.popular && (
                          <span className="qx-delta-pill soft" style={{ marginLeft: "8px", padding: "2px 8px", fontSize: "10.5px" }}>
                            Popular
                          </span>
                        )}
                      </td>
                      <td style={{ color: "#4b5563" }}><code>{item.value}</code></td>
                      <td style={{ color: "#4b5563" }}>
                        <code>{item.code}</code> · <code>{item.speechCode}</code>
                        {item.rtl && <span style={{ marginLeft: "4px", fontSize: "10px", color: "#be185d" }}>RTL</span>}
                      </td>
                      <td>
                        <span
                          className="qx-delta-pill soft"
                          style={{
                            padding: "3px 9px",
                            fontSize: "11px",
                            background:
                              item.source === "custom"
                                ? "#eaf2ff"
                                : item.source === "override"
                                ? "#fffbeb"
                                : "#f4f6f8",
                            color:
                              item.source === "custom"
                                ? "#175cd3"
                                : item.source === "override"
                                ? "#b45309"
                                : "#64748b",
                          }}
                        >
                          {item.source === "custom" ? "Admin" : item.source === "override" ? "Modified" : "Built-in"}
                        </span>
                      </td>
                      <td style={{ fontWeight: 600, fontVariantNumeric: "tabular-nums" }}>
                        {item.users > 0 ? item.users.toLocaleString() : "—"}
                      </td>
                      <td>
                        <span className={`qx-status-dot ${item.enabled ? "" : "danger"}`}>
                          {item.enabled ? "Active" : "Hidden"}
                        </span>
                      </td>
                      <td style={{ textAlign: "right", whiteSpace: "nowrap" }}>
                        <div style={{ display: "inline-flex", gap: "6px" }}>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleEditRow(item)}
                            className="qx-pill-btn soft"
                            style={{ padding: "5px 10px", fontSize: "11.5px" }}
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleToggleField(item, "popular")}
                            className="qx-pill-btn soft"
                            style={{ padding: "5px 10px", fontSize: "11.5px", color: "#247bff" }}
                          >
                            {item.popular ? "Unpin" : "Pin"}
                          </button>
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => void handleToggleField(item, "enabled")}
                            className="qx-pill-btn soft"
                            style={{ padding: "5px 10px", fontSize: "11.5px", color: item.enabled ? "#b45309" : "#247bff" }}
                          >
                            {item.enabled ? "Hide" : "Show"}
                          </button>
                          {item.source !== "built-in" && (
                            <button
                              type="button"
                              disabled={busy}
                              onClick={() => void handleDeleteRow(item)}
                              className="qx-pill-btn soft"
                              style={{ padding: "5px 10px", fontSize: "11.5px", color: "#dc2626", background: "#fef2f2" }}
                            >
                              {item.source === "override" ? "Reset" : "Delete"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
