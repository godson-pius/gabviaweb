import { NextRequest, NextResponse } from "next/server";
import { LANGUAGES, LANGUAGE_METADATA } from "@/lib/constants";

export const dynamic = "force-dynamic";

const GEMINI_API_KEY = process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
const GEMINI_MODEL = process.env.GEMINI_MODEL || process.env.NEXT_PUBLIC_GEMINI_MODEL || "gemini-2.5-flash";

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
  return { email };
}

export async function POST(request: NextRequest) {
  try {
    await authorizeAdmin(request);

    const body = (await request.json().catch(() => null)) as {
      query?: string;
      customValues?: string[];
    } | null;

    const query = (body?.query ?? "").trim();
    if (!query || query.length < 2) {
      return NextResponse.json(
        { ok: false, error: "Enter a language name, country, or region (e.g. 'Philippines', 'Filipino', 'Cebuano')." },
        { status: 400 }
      );
    }

    if (!GEMINI_API_KEY) {
      return NextResponse.json(
        { ok: false, error: "GEMINI_API_KEY is not configured on the server." },
        { status: 500 }
      );
    }

    const systemInstruction = `You are a linguistics and internationalization (i18n / ISO 639 / BCP-47) assistant for the Gabvia multilingual chat app.
Given an admin's query (a language name, dialect, country, or region), return 1 to 4 accurate, real-world language entries formatted to match Gabvia's catalog conventions.

Rules:
- "label": Clear human-friendly display label with common alternate name and primary country/region in parentheses when helpful, e.g. "Filipino / Tagalog (Philippines)", "Cebuano (Philippines)", "Javanese (Indonesia)", "Swahili (East Africa)". For major global languages without one primary country, just the name (e.g. "Portuguese").
- "value": Short canonical English language name used as the database key and translation target (e.g. "Filipino", "Cebuano", "Javanese"). No parentheses, no slashes, ASCII letters/spaces only.
- "code": Standard lowercase ISO 639-1 (2-letter) if it exists, otherwise ISO 639-3 (3-letter) code (e.g. "fil", "ceb", "jv", "tl").
- "speechCode": Standard BCP-47 locale for speech recognition & TTS (e.g. "fil-PH", "ceb-PH", "jv-ID"). Always include the primary region subtag.
- "flag": Single emoji flag of the primary country where the language is spoken (e.g. "🇵🇭", "🇮🇩").
- "region": Geographic region (e.g. "Southeast Asia", "West Africa", "East Africa", "South Asia", "Europe", "Middle East").
- "rtl": true only for right-to-left scripts (Arabic, Hebrew, Urdu, Persian, Pashto, etc.), otherwise false.
- "nativeName": The language's name in its own script (e.g. "Wikang Filipino").
- "summary": 1 concise sentence explaining the language (where it's spoken, official status, or dialect relationship) to help the admin confirm they are adding the right one.
- Put the most widely spoken / official primary language FIRST when the user searches by country (e.g., for "Philippines", put "Filipino / Tagalog (Philippines)" first, followed by Cebuano, Ilocano, Hiligaynon).

Return ONLY valid JSON matching this schema:
{
  "suggestions": [
    {
      "label": "string",
      "value": "string",
      "code": "string",
      "speechCode": "string",
      "flag": "string",
      "region": "string",
      "rtl": false,
      "nativeName": "string",
      "summary": "string"
    }
  ]
}`;

    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 18000);

    let rawText = "";
    try {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `Admin lookup query: "${query}"` }] }],
          systemInstruction: { parts: [{ text: systemInstruction }] },
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 1024,
            responseMimeType: "application/json",
          },
        }),
        signal: controller.signal,
        cache: "no-store",
      });

      const data = await response.json().catch(() => null);
      if (!response.ok) {
        throw new Error(data?.error?.message || `AI lookup failed (HTTP ${response.status}).`);
      }
      const parts = data?.candidates?.[0]?.content?.parts;
      rawText = Array.isArray(parts)
        ? parts.map((p: { text?: string }) => (typeof p?.text === "string" ? p.text : "")).join("").trim()
        : "";
    } finally {
      clearTimeout(timeoutId);
    }

    const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const parsed = JSON.parse(cleaned) as { suggestions?: LookupSuggestion[] };
    const suggestions = Array.isArray(parsed?.suggestions) ? parsed.suggestions : [];

    const existingBuiltInMap = new Map<string, string>();
    for (const lang of LANGUAGES) {
      existingBuiltInMap.set(lang.value.toLowerCase(), lang.label);
      const meta = LANGUAGE_METADATA[lang.value];
      if (meta?.code) {
        existingBuiltInMap.set(`code:${meta.code.toLowerCase()}`, lang.label);
      }
    }
    const customSet = new Set((body?.customValues ?? []).map((v) => v.trim().toLowerCase()));

    const enriched: LookupSuggestion[] = suggestions
      .filter((s) => s && typeof s.value === "string" && typeof s.label === "string")
      .slice(0, 4)
      .map((s) => {
        const valLower = s.value.trim().toLowerCase();
        const codeLower = (s.code || "").trim().toLowerCase();
        const matchedBuiltIn =
          existingBuiltInMap.get(valLower) ||
          (codeLower ? existingBuiltInMap.get(`code:${codeLower}`) : undefined) ||
          null;
        const alreadyCustom = customSet.has(valLower);

        return {
          label: s.label.trim(),
          value: s.value.trim(),
          code: codeLower || "en",
          speechCode: (s.speechCode || `${codeLower || "en"}-US`).trim(),
          flag: (s.flag || "🌐").trim(),
          region: (s.region || "").trim(),
          rtl: Boolean(s.rtl),
          nativeName: (s.nativeName || "").trim(),
          summary: (s.summary || "").trim(),
          alreadyExists: Boolean(matchedBuiltIn || alreadyCustom),
          matchedExisting: matchedBuiltIn || (alreadyCustom ? s.value.trim() : null),
        };
      });

    return NextResponse.json({ ok: true, suggestions: enriched });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not look up language.";
    return NextResponse.json({ ok: false, error: message }, { status: 400 });
  }
}
