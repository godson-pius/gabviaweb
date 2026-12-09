import { createSign } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

type VerifiedSource = "appinstalled" | "standalone_launch";
type Platform = "ios" | "android" | "desktop";

function encodeBase64Url(value: string | Buffer) {
  return Buffer.from(value).toString("base64url");
}

async function getGoogleAccessToken() {
  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (!clientEmail || !privateKey) {
    throw new Error("Firebase service account is not configured.");
  }

  const now = Math.floor(Date.now() / 1000);
  const unsignedToken = `${encodeBase64Url(
    JSON.stringify({ alg: "RS256", typ: "JWT" })
  )}.${encodeBase64Url(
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
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
    cache: "no-store",
  });

  const payload = (await response.json()) as { access_token?: string; error_description?: string };
  if (!response.ok || !payload.access_token) {
    throw new Error(payload.error_description ?? "Could not authenticate service account.");
  }
  return payload.access_token;
}

function sanitizeDeviceId(raw: unknown): string | null {
  if (typeof raw !== "string") return null;
  const cleaned = raw.trim().replace(/[^a-zA-Z0-9_-]/g, "");
  if (cleaned.length < 12 || cleaned.length > 64) return null;
  return cleaned;
}

export async function POST(request: NextRequest) {
  try {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    if (!projectId) {
      return NextResponse.json({ ok: false, error: "Firebase project not configured." }, { status: 503 });
    }

    const body = await request.json();
    const deviceId = sanitizeDeviceId(body?.deviceId);
    const source: VerifiedSource | null =
      body?.source === "appinstalled" || body?.source === "standalone_launch"
        ? body.source
        : null;
    const platform: Platform =
      body?.platform === "ios" || body?.platform === "android" || body?.platform === "desktop"
        ? body.platform
        : "desktop";

    // Strictly reject unverified or malformed install reports
    if (!deviceId || !source) {
      return NextResponse.json(
        { ok: false, error: "Invalid deviceId or unverified install source." },
        { status: 400 }
      );
    }

    const path = typeof body?.path === "string" ? body.path.slice(0, 120) : "/";
    const userAgent = (request.headers.get("user-agent") || "").slice(0, 260);
    const nowIso = new Date().toISOString();

    const accessToken = await getGoogleAccessToken();

    // Atomic create-only write using deviceId as document ID so one device is never double-counted
    const createUrl = `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/pwa_installs?documentId=${encodeURIComponent(
      deviceId
    )}`;

    const res = await fetch(createUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fields: {
          device_id: { stringValue: deviceId },
          platform: { stringValue: platform },
          verification_source: { stringValue: source },
          entry_path: { stringValue: path },
          user_agent: { stringValue: userAgent },
          created_at: { timestampValue: nowIso },
        },
      }),
      cache: "no-store",
    });

    if (res.status === 409) {
      // Already counted for this device
      return NextResponse.json({ ok: true, alreadyRecorded: true });
    }

    if (!res.ok) {
      const errText = await res.text().catch(() => "");
      console.warn("[PWA Track] Firestore write failed:", res.status, errText.slice(0, 200));
      return NextResponse.json({ ok: false, error: "Could not record install." }, { status: 502 });
    }

    return NextResponse.json({ ok: true, recorded: true });
  } catch (error) {
    console.error("[PWA Track] Error:", error);
    return NextResponse.json({ ok: false, error: "Internal tracking error." }, { status: 500 });
  }
}
