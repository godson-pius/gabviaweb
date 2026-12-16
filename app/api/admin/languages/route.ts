import { createSign, randomUUID } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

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

function encodeBase64Url(value: string | Buffer) {
  return Buffer.from(value).toString("base64url");
}

async function authorizeAdmin(request: NextRequest) {
  const apiKey = process.env.FIREBASE_API_KEY;
  const token = request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  if (!apiKey || !token) throw new Error("Sign in is required.");
  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${apiKey}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken: token }),
    cache: "no-store",
  });
  const payload = (await response.json()) as { users?: Array<{ email?: string }> };
  const email = payload.users?.[0]?.email?.toLowerCase();
  const allowedEmails = (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map((value) => value.trim().toLowerCase())
    .filter(Boolean);
  if (!response.ok || !email) throw new Error("Your session is invalid or expired.");
  if (!allowedEmails.length || !allowedEmails.includes(email)) {
    throw new Error("This account is not on the Gabvia admin allowlist.");
  }
  const roleEntries = (process.env.ADMIN_ROLES ?? "").split(",").map((entry) => entry.trim()).filter(Boolean);
  const roleEntry = roleEntries.find(
    (entry) => entry.toLowerCase().startsWith(`${email}=`) || entry.toLowerCase().startsWith(`${email}:`)
  );
  return { email, role: roleEntry?.split(/[=:]/)[1]?.trim().toLowerCase() || "owner", idToken: token };
}

async function getGoogleAccessToken() {
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (!clientEmail || !privateKey) return null;
  const now = Math.floor(Date.now() / 1000);
  const unsignedToken = `${encodeBase64Url(JSON.stringify({ alg: "RS256", typ: "JWT" }))}.${encodeBase64Url(
    JSON.stringify({
      iss: clientEmail,
      scope: "https://www.googleapis.com/auth/cloud-platform",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    })
  )}`;
  const signer = createSign("RSA-SHA256");
  signer.update(unsignedToken);
  const assertion = `${unsignedToken}.${encodeBase64Url(signer.sign(privateKey))}`;
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion }),
    cache: "no-store",
  });
  const payload = (await response.json()) as { access_token?: string };
  if (!response.ok || !payload.access_token) return null;
  return payload.access_token;
}

function requestMetadata(request: NextRequest) {
  const userAgent = request.headers.get("user-agent") ?? "";
  const forwardedFor = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ipAddress = forwardedFor || request.headers.get("x-real-ip") || "Unknown";
  const country = request.headers.get("x-vercel-ip-country") || request.headers.get("cf-ipcountry") || "Unknown";
  const region = request.headers.get("x-vercel-ip-country-region") || "";
  const city = request.headers.get("x-vercel-ip-city") || "";
  const location = [city, region, country].filter(Boolean).join(", ") || "Unknown";
  const operatingSystem = /Windows/i.test(userAgent)
    ? "Windows"
    : /Android/i.test(userAgent)
    ? "Android"
    : /iPhone|iPad|iPod/i.test(userAgent)
    ? "iOS"
    : /Mac OS X|Macintosh/i.test(userAgent)
    ? "macOS"
    : /Linux/i.test(userAgent)
    ? "Linux"
    : "Unknown";
  const browser = /Edg\//i.test(userAgent)
    ? "Microsoft Edge"
    : /Chrome\//i.test(userAgent)
    ? "Google Chrome"
    : /Firefox\//i.test(userAgent)
    ? "Mozilla Firefox"
    : /Safari\//i.test(userAgent)
    ? "Safari"
    : "Unknown";
  return { ipAddress, location, operatingSystem, browser, userAgent };
}

async function writeAuditLog(
  projectId: string,
  accessToken: string,
  entry: {
    adminEmail: string;
    action: string;
    userId: string;
    metadata: ReturnType<typeof requestMetadata>;
    details?: string;
  }
) {
  const fields: Record<string, unknown> = {
    admin_email: { stringValue: entry.adminEmail },
    action: { stringValue: entry.action },
    user_id: { stringValue: entry.userId },
    ip_address: { stringValue: entry.metadata.ipAddress },
    location: { stringValue: entry.metadata.location },
    operating_system: { stringValue: entry.metadata.operatingSystem },
    browser: { stringValue: entry.metadata.browser },
    user_agent: { stringValue: entry.metadata.userAgent },
    created_at: { timestampValue: new Date().toISOString() },
  };
  if (entry.details) {
    fields.details = { stringValue: entry.details };
  }
  await fetch(
    `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/admin_audit_logs?documentId=${randomUUID()}`,
    {
      method: "POST",
      headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ fields }),
      cache: "no-store",
    }
  ).catch((err) => {
    console.warn("[Admin Languages] Failed to write audit log:", err);
  });
}

function slugifyLanguageId(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

function decodeFirestoreDoc(doc: { name?: string; fields?: Record<string, Record<string, unknown>> }): AdminLanguageRecord | null {
  const fields = doc.fields;
  if (!fields) return null;
  const id = doc.name?.split("/").pop() || "";
  const str = (key: string, fallback = "") =>
    typeof fields[key]?.stringValue === "string" ? (fields[key].stringValue as string) : fallback;
  const bool = (key: string, fallback = false) =>
    typeof fields[key]?.booleanValue === "boolean" ? (fields[key].booleanValue as boolean) : fallback;
  const ts = (key: string) =>
    typeof fields[key]?.timestampValue === "string"
      ? (fields[key].timestampValue as string)
      : typeof fields[key]?.stringValue === "string"
      ? (fields[key].stringValue as string)
      : null;

  const value = str("value");
  const label = str("label");
  if (!id || !value || !label) return null;

  return {
    id,
    value,
    label,
    code: str("code", "en"),
    speechCode: str("speechCode", "en-US"),
    flag: str("flag", "🌐"),
    region: str("region", ""),
    rtl: bool("rtl", false),
    popular: bool("popular", false),
    enabled: bool("enabled", true),
    notes: str("notes", ""),
    createdAt: ts("created_at"),
    updatedAt: ts("updated_at"),
    createdBy: str("created_by", ""),
  };
}

function validateLanguageInput(input: {
  value?: string;
  label?: string;
  code?: string;
  speechCode?: string;
  flag?: string;
}) {
  const value = (input.value ?? "").trim();
  const label = (input.label ?? "").trim();
  const code = (input.code ?? "").trim().toLowerCase();
  const speechCode = (input.speechCode ?? "").trim();
  const flag = (input.flag ?? "").trim() || "🌐";

  if (!value || value.length < 2 || value.length > 60) {
    return { error: "Canonical value must be 2–60 characters (e.g. Filipino)." };
  }
  if (!label || label.length < 2 || label.length > 100) {
    return { error: "Display label must be 2–100 characters (e.g. Filipino / Tagalog (Philippines))." };
  }
  if (!/^[a-z]{2,3}(-[a-z0-9]{2,8})?$/i.test(code)) {
    return { error: "ISO language code must be a valid 2–3 letter ISO 639 code (e.g. fil, tl, ceb, sw)." };
  }
  if (!/^[a-z]{2,3}(-[A-Za-z0-9]{2,8})+$/i.test(speechCode)) {
    return { error: "Speech/TTS code must be a valid BCP-47 locale (e.g. fil-PH, en-US, sw-KE)." };
  }
  const id = slugifyLanguageId(value);
  if (!id) {
    return { error: "Canonical value must contain at least one letter or number." };
  }
  return { id, value, label, code, speechCode, flag };
}

export async function GET(request: NextRequest) {
  try {
    const admin = await authorizeAdmin(request);
    const projectId = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    const apiKey = process.env.FIREBASE_API_KEY || process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    if (!projectId || !apiKey) {
      return NextResponse.json({ ok: false, error: "Firebase configuration is missing." }, { status: 500 });
    }

    const serverAccessToken = await getGoogleAccessToken();
    const tokenToUse = serverAccessToken || admin.idToken;

    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/app_languages?pageSize=500&key=${apiKey}`;
    const response = await fetch(url, {
      headers: { Authorization: `Bearer ${tokenToUse}` },
      cache: "no-store",
    });

    if (!response.ok) {
      const errPayload = await response.json().catch(() => null);
      throw new Error(errPayload?.error?.message ?? `Failed to load languages (HTTP ${response.status}).`);
    }

    const payload = (await response.json()) as {
      documents?: Array<{ name?: string; fields?: Record<string, Record<string, unknown>> }>;
    };

    const languages = (payload.documents ?? [])
      .map(decodeFirestoreDoc)
      .filter((item): item is AdminLanguageRecord => item !== null)
      .sort((a, b) => a.label.localeCompare(b.label));

    return NextResponse.json({ ok: true, languages });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not load languages.";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const admin = await authorizeAdmin(request);
    const body = (await request.json().catch(() => null)) as {
      id?: string;
      value?: string;
      label?: string;
      code?: string;
      speechCode?: string;
      flag?: string;
      region?: string;
      rtl?: boolean;
      popular?: boolean;
      enabled?: boolean;
      notes?: string;
    } | null;

    if (!body) {
      return NextResponse.json({ ok: false, error: "Request body is required." }, { status: 400 });
    }

    const validated = validateLanguageInput(body);
    if ("error" in validated) {
      return NextResponse.json({ ok: false, error: validated.error }, { status: 400 });
    }

    const projectId = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    const apiKey = process.env.FIREBASE_API_KEY || process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    if (!projectId || !apiKey) {
      return NextResponse.json({ ok: false, error: "Firebase configuration is missing." }, { status: 500 });
    }

    const serverAccessToken = await getGoogleAccessToken();
    if (!serverAccessToken) {
      return NextResponse.json(
        { ok: false, error: "Firebase Admin credentials (FIREBASE_ADMIN_CLIENT_EMAIL / FIREBASE_ADMIN_PRIVATE_KEY) are required to manage languages." },
        { status: 500 }
      );
    }

    const docId = body.id?.trim() ? slugifyLanguageId(body.id) : validated.id;
    const nowIso = new Date().toISOString();
    const region = (body.region ?? "").trim();
    const notes = (body.notes ?? "").trim();
    const rtl = Boolean(body.rtl);
    const popular = Boolean(body.popular);
    const enabled = body.enabled !== false;

    const fields: Record<string, unknown> = {
      value: { stringValue: validated.value },
      label: { stringValue: validated.label },
      code: { stringValue: validated.code },
      speechCode: { stringValue: validated.speechCode },
      flag: { stringValue: validated.flag },
      region: { stringValue: region },
      rtl: { booleanValue: rtl },
      popular: { booleanValue: popular },
      enabled: { booleanValue: enabled },
      notes: { stringValue: notes },
      updated_at: { timestampValue: nowIso },
      created_at: { timestampValue: nowIso },
      created_by: { stringValue: admin.email },
    };

    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/app_languages/${encodeURIComponent(
      docId
    )}?key=${apiKey}`;

    const writeResponse = await fetch(url, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${serverAccessToken}`, "Content-Type": "application/json" },
      body: JSON.stringify({ fields }),
      cache: "no-store",
    });

    if (!writeResponse.ok) {
      const errPayload = await writeResponse.json().catch(() => null);
      throw new Error(errPayload?.error?.message ?? `Failed to save language (HTTP ${writeResponse.status}).`);
    }

    await writeAuditLog(projectId, serverAccessToken, {
      adminEmail: admin.email,
      action: "upsert_language",
      userId: docId,
      metadata: requestMetadata(request),
      details: `${validated.flag} ${validated.label} (${validated.value} / ${validated.code} / ${validated.speechCode})`,
    });

    const language: AdminLanguageRecord = {
      id: docId,
      value: validated.value,
      label: validated.label,
      code: validated.code,
      speechCode: validated.speechCode,
      flag: validated.flag,
      region,
      rtl,
      popular,
      enabled,
      notes,
      createdAt: nowIso,
      updatedAt: nowIso,
      createdBy: admin.email,
    };

    return NextResponse.json({ ok: true, language });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not save language.";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const admin = await authorizeAdmin(request);
    const body = (await request.json().catch(() => null)) as { id?: string; value?: string } | null;
    const docId = body?.id?.trim() ? slugifyLanguageId(body.id) : body?.value ? slugifyLanguageId(body.value) : "";

    if (!docId) {
      return NextResponse.json({ ok: false, error: "Language ID is required." }, { status: 400 });
    }

    const projectId = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    const apiKey = process.env.FIREBASE_API_KEY || process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
    if (!projectId || !apiKey) {
      return NextResponse.json({ ok: false, error: "Firebase configuration is missing." }, { status: 500 });
    }

    const serverAccessToken = await getGoogleAccessToken();
    if (!serverAccessToken) {
      return NextResponse.json(
        { ok: false, error: "Firebase Admin credentials are required to delete languages." },
        { status: 500 }
      );
    }

    const url = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/app_languages/${encodeURIComponent(
      docId
    )}?key=${apiKey}`;

    const delResponse = await fetch(url, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${serverAccessToken}` },
      cache: "no-store",
    });

    if (!delResponse.ok) {
      const errPayload = await delResponse.json().catch(() => null);
      throw new Error(errPayload?.error?.message ?? `Failed to delete language (HTTP ${delResponse.status}).`);
    }

    await writeAuditLog(projectId, serverAccessToken, {
      adminEmail: admin.email,
      action: "delete_language",
      userId: docId,
      metadata: requestMetadata(request),
    });

    return NextResponse.json({ ok: true, id: docId });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not delete language.";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}
