import { createSign } from "node:crypto";
import type { BlogPost, BlogPostSection } from "./blog-data";

export type AutoNewsTopic =
  | "pain-relief"
  | "use-case"
  | "feature"
  | "security"
  | "language"
  | "tech";

interface GabviaContentBrief {
  id: string;
  topic: "pain-relief" | "use-case" | "feature" | "security";
  category: BlogPost["category"];
  categorySlug: BlogPost["categorySlug"];
  audience: string;
  goal: string;
  painPoint: string;
  gabviaSolution: string;
  keyFeatures: string[];
  seoKeywords: string[];
}

const GABVIA_PRODUCT_CONTEXT = `
GABVIA PRODUCT FACTS (use accurately, never invent fake features):
- Product: Gabvia (gabvia.app) — a real-time multilingual messaging and voice communication platform available on iOS, Android, and zero-install Gabvia Web.
- Core mission: Let people communicate naturally in their native language while the other person reads or hears it in theirs—fast, private, and affordable.
- Key real features:
  1. Real-time in-thread AI translation across 40+ languages (including major global and African languages) with context preservation—no copy-pasting between apps.
  2. Translated voice notes: record in your own language, with automatic transcription, translation, and natural audio playback so conversations stay warm and human.
  3. End-to-End Encryption (E2EE) + privacy-preserving hashed contact discovery so private family and business conversations stay protected.
  4. Zero-install Gabvia Web with instant multi-device sync so you can chat from your desktop browser or phone seamlessly.
  5. Call Assist & Interview Mode: real-time translation support for live calls, high-stakes conversations, and international interviews.
  6. Standalone Quick Translator tool for instant ad-hoc text translation inside the platform.
  7. Pay-as-you-go GAB Points pricing (500 free points on signup + milestone & daily challenge rewards, with affordable local top-ups via Monnify/Flutterwave and mobile IAP)—no expensive forced $10–$25/month subscriptions just to chat.
`.trim();

const GABVIA_CONTENT_BRIEFS: GabviaContentBrief[] = [
  {
    id: "cross-border-trade-suppliers",
    topic: "pain-relief",
    category: "Pain Relief & Solutions",
    categorySlug: "pain-relief",
    audience: "Importers, exporters, and small business owners negotiating with overseas suppliers",
    goal: "Close supplier orders faster, clarify pricing and shipping specs accurately, and build long-term trust across borders",
    painPoint: "Copy-pasting product specs and price quotes back and forth between Google Translate and WhatsApp leads to costly misunderstandings, delayed replies, and lost deals",
    gabviaSolution: "In-thread AI translation inside Gabvia lets buyers and suppliers message and send voice notes in their own native languages with full context preserved in one encrypted chat",
    keyFeatures: ["In-thread real-time translation", "Translated voice notes", "Gabvia Web desktop sync", "End-to-end encryption"],
    seoKeywords: ["cross-border business messaging", "supplier translation app", "Gabvia for business", "multilingual trade chat"],
  },
  {
    id: "diaspora-family-connection",
    topic: "pain-relief",
    category: "Customer Pains & Gains",
    categorySlug: "pains-gains",
    audience: "Diaspora families, parents, and relatives separated by geography and generational language gaps",
    goal: "Stay emotionally close to parents, grandparents, and extended family without language barriers turning warm conversations into short, awkward texts",
    painPoint: "Older relatives prefer speaking in their mother tongue via voice notes, while younger family members abroad struggle to follow or reply naturally—causing people to drift apart",
    gabviaSolution: "Gabvia translates both text messages and voice notes seamlessly so everyone can speak from the heart in the language they know best",
    keyFeatures: ["Translated voice notes", "Native-language text messaging", "Private hashed contact discovery", "End-to-end encryption"],
    seoKeywords: ["family multilingual chat app", "translate voice notes", "diaspora communication", "Gabvia voice notes"],
  },
  {
    id: "stop-copy-pasting-translators",
    topic: "pain-relief",
    category: "Pain Relief & Solutions",
    categorySlug: "pain-relief",
    audience: "Everyday international communicators tired of juggling a separate translation app alongside their messenger",
    goal: "Hold fast, natural, real-time conversations without breaking focus or losing momentum every sentence",
    painPoint: "Switching apps to copy, paste, translate, copy again, and paste back kills conversation flow, strips out tone, and makes simple 2-minute chats take 15 minutes",
    gabviaSolution: "Gabvia embeds neural translation directly inside every chat thread so messages arrive already translated in sub-second time",
    keyFeatures: ["In-thread neural translation", "Context-aware phrasing", "Standalone Quick Translator", "Mobile + Gabvia Web sync"],
    seoKeywords: ["stop copy pasting Google Translate", "in-thread translation chat", "best multilingual messenger", "Gabvia app"],
  },
  {
    id: "freelancers-winning-global-clients",
    topic: "use-case",
    category: "Customer Pains & Gains",
    categorySlug: "pains-gains",
    audience: "Freelancers, designers, developers, and consultants working with international clients",
    goal: "Win higher-paying global clients, understand project briefs clearly, and deliver work smoothly without language anxiety",
    painPoint: "Talented freelancers lose international gigs or misread client feedback because they hesitate to communicate in a second language",
    gabviaSolution: "Gabvia lets freelancers read client briefs in their preferred language, respond with clarity and confidence, and sync seamlessly between phone and Gabvia Web at their desk",
    keyFeatures: ["Gabvia Web desktop client", "Context-preserving AI translation", "Voice note transcription & translation", "Pay-as-you-go GAB Points"],
    seoKeywords: ["freelancer international client chat", "multilingual remote work", "Gabvia Web", "global freelancing communication"],
  },
  {
    id: "voice-notes-across-languages",
    topic: "feature",
    category: "Feature Deep Dive",
    categorySlug: "features",
    audience: "People who prefer speaking over typing—especially busy entrepreneurs, commuters, and family members",
    goal: "Send quick, expressive voice notes to anyone in the world and be understood immediately",
    painPoint: "Standard messaging apps leave foreign-language voice notes completely untranslated, forcing listeners to guess what was said or ask the sender to type it all out again",
    gabviaSolution: "Gabvia's multilingual voice notes transcribe, translate, and play back naturally so you can talk freely and still be understood across 40+ languages",
    keyFeatures: ["Multilingual voice notes", "Automatic speech-to-text transcription", "Translated audio playback", "One-tap mic workflow"],
    seoKeywords: ["translate voice notes automatically", "multilingual voice messaging", "Gabvia voice notes", "speech translation app"],
  },
  {
    id: "ace-international-job-interviews",
    topic: "use-case",
    category: "Pain Relief & Solutions",
    categorySlug: "pain-relief",
    audience: "Job seekers and professionals preparing for or participating in international interviews and calls",
    goal: "Communicate ideas clearly under pressure and land global roles without language barriers holding back their expertise",
    painPoint: "Skilled candidates get nervous during foreign-language calls or interviews, struggling to translate complex technical or professional answers in real time",
    gabviaSolution: "Gabvia's Interview Mode and Call Assist provide real-time multilingual support so candidates can focus on their skills and answers instead of panicking over vocabulary",
    keyFeatures: ["Interview Mode", "Call Assist", "Real-time speech translation", "Fast mobile experience"],
    seoKeywords: ["multilingual interview assistant", "Gabvia interview mode", "international job call translation", "Call Assist"],
  },
  {
    id: "why-pay-as-you-go-beats-subscriptions",
    topic: "pain-relief",
    category: "Customer Pains & Gains",
    categorySlug: "pains-gains",
    audience: "Cost-conscious users, students, and small businesses in emerging and global markets",
    goal: "Access reliable AI-powered multilingual communication without getting locked into expensive monthly USD subscriptions",
    painPoint: "Most AI communication suites demand $10 to $25+ every single month even if you only have a few cross-border conversations a week",
    gabviaSolution: "Gabvia starts every new user with 500 free GAB Points plus milestone rewards, and lets you top up affordably on a pay-as-you-go basis only when you actually need more",
    keyFeatures: ["500 free signup GAB Points", "Milestone & daily rewards", "Pay-as-you-go top-ups", "Local & global payment support"],
    seoKeywords: ["affordable translation chat app", "pay as you go AI translation", "GAB Points", "Gabvia pricing"],
  },
  {
    id: "private-encrypted-multilingual-chat",
    topic: "security",
    category: "Security & Trust",
    categorySlug: "security",
    audience: "Professionals, families, and privacy-conscious users sharing sensitive personal or business details",
    goal: "Translate sensitive contracts, medical updates, or personal chats without exposing private conversations to leaks or snooping",
    painPoint: "Pasting confidential business figures or private family messages into random public web translators creates huge privacy and security risks",
    gabviaSolution: "Gabvia combines End-to-End Encryption (E2EE) and privacy-preserving hashed contact discovery with built-in translation so your conversations stay yours",
    keyFeatures: ["End-to-End Encryption (E2EE)", "Hashed contact discovery", "Backup PIN key recovery", "Secure cross-device sync"],
    seoKeywords: ["encrypted multilingual chat", "private translation messenger", "Gabvia E2EE", "secure cross-language messaging"],
  },
  {
    id: "zero-install-web-chat-for-work",
    topic: "feature",
    category: "Feature Deep Dive",
    categorySlug: "features",
    audience: "Desktop workers, customer support reps, and remote collaborators who live in their browser all day",
    goal: "Respond to international contacts quickly from a laptop or desktop without constantly picking up your phone",
    painPoint: "Mobile-only translators slow down workdays when you're juggling spreadsheets, emails, and orders on a computer",
    gabviaSolution: "Gabvia Web opens directly in your browser with zero downloads, syncing your translated chats, voice notes, and notifications in real time",
    keyFeatures: ["Zero-install Gabvia Web", "Real-time multi-device sync", "Desktop notifications", "Standalone Quick Translator"],
    seoKeywords: ["web multilingual chat", "Gabvia Web browser", "desktop translation messenger", "cross-device chat sync"],
  },
  {
    id: "multilingual-customer-support-small-business",
    topic: "use-case",
    category: "Pain Relief & Solutions",
    categorySlug: "pain-relief",
    audience: "E-commerce sellers, travel agencies, hospitality hosts, and local businesses serving international buyers",
    goal: "Turn foreign-language inquiries into paying customers with fast, friendly replies—without hiring a multilingual support team",
    painPoint: "Small businesses leave money on the table every week because they ignore or slowly respond to buyers who message them in another language",
    gabviaSolution: "With Gabvia, a solo founder or small team can reply instantly to customers in 40+ languages right from their phone or browser",
    keyFeatures: ["40+ supported languages", "Instant in-thread translation", "Voice notes for personal touch", "Affordable GAB Points model"],
    seoKeywords: ["multilingual customer support small business", "sell to international customers", "Gabvia for merchants", "instant buyer translation"],
  },
  {
    id: "remote-teams-across-borders",
    topic: "use-case",
    category: "Customer Pains & Gains",
    categorySlug: "pains-gains",
    audience: "Distributed startups, creative teams, and cross-border collaborators",
    goal: "Collaborate daily with teammates in different countries without forcing everyone to write perfectly in one dominant language",
    painPoint: "Great teammates hold back ideas in group chats because they feel self-conscious writing in a non-native language, slowing down collaboration",
    gabviaSolution: "Gabvia group chats translate messages automatically for each member so everyone contributes freely in the language they think fastest in",
    keyFeatures: ["Multilingual group chats", "In-thread AI translation", "Voice notes for fast updates", "Mobile + Web sync"],
    seoKeywords: ["multilingual team group chat", "remote team language barrier", "Gabvia group chat", "cross-border collaboration"],
  },
  {
    id: "traveling-abroad-without-language-stress",
    topic: "pain-relief",
    category: "Pain Relief & Solutions",
    categorySlug: "pain-relief",
    audience: "Travelers, expats, and international students navigating life in a new country",
    goal: "Coordinate with drivers, landlords, tour guides, and new local friends effortlessly from day one",
    painPoint: "Arriving in a new country and struggling to message a landlord, host, or local service provider creates constant daily stress",
    gabviaSolution: "Gabvia's mobile messenger, Call Assist, and Quick Translator work right from your pocket so you can handle everyday conversations with confidence",
    keyFeatures: ["Mobile-first pocket messenger", "Standalone Quick Translator", "Call Assist", "Translated voice notes"],
    seoKeywords: ["expat messaging app", "travel translation chat", "international student communication", "Gabvia mobile app"],
  },
  {
    id: "african-and-global-languages-matter",
    topic: "pain-relief",
    category: "Customer Pains & Gains",
    categorySlug: "pains-gains",
    audience: "Speakers of African and global languages connecting locally and internationally",
    goal: "Do business, learn, and connect globally without having to abandon your native tongue",
    painPoint: "Legacy communication platforms treat non-Western languages as an afterthought, forcing millions of people into clunky workarounds",
    gabviaSolution: "Gabvia is built from the ground up for seamless cross-border and regional communication, combining native mobile performance with context-aware AI translation",
    keyFeatures: ["40+ languages supported", "Context-aware AI translation", "Voice-first communication", "Local payment accessibility"],
    seoKeywords: ["African language translation app", "multilingual communication Africa", "Gabvia languages", "break language barriers"],
  },
  {
    id: "live-call-assist-high-stakes-talks",
    topic: "feature",
    category: "Feature Deep Dive",
    categorySlug: "features",
    audience: "Professionals, entrepreneurs, and families who need clarity during live spoken conversations",
    goal: "Follow live cross-language calls without missing key numbers, commitments, or instructions",
    painPoint: "Text translation helps in chat, but the moment someone hops on a live call, language barriers rush back and critical details get missed",
    gabviaSolution: "Gabvia's Call Assist bridges live spoken conversations so you stay calm, accurate, and in control during every important call",
    keyFeatures: ["Call Assist", "Real-time speech translation", "Mobile-native audio clarity", "Seamless chat follow-up"],
    seoKeywords: ["live call translation assistant", "Gabvia Call Assist", "multilingual phone call help", "real-time speech translation"],
  },
];

// ============================================================================
// Firebase Service Account REST Helpers
// ============================================================================

let cachedAccessToken: { token: string; expiresAt: number } | null = null;

function encodeBase64Url(value: string | Buffer) {
  return Buffer.from(value).toString("base64url");
}

async function getGoogleAccessToken(): Promise<string | null> {
  if (cachedAccessToken && Date.now() < cachedAccessToken.expiresAt) {
    return cachedAccessToken.token;
  }

  const clientEmail = process.env.FIREBASE_ADMIN_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_ADMIN_PRIVATE_KEY?.replace(/\\n/g, "\n");
  if (!clientEmail || !privateKey) return null;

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

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }),
    cache: "no-store",
  });

  if (!res.ok) return null;
  const payload = (await res.json()) as { access_token?: string };
  if (!payload.access_token) return null;

  cachedAccessToken = {
    token: payload.access_token,
    expiresAt: Date.now() + 50 * 60 * 1000, // 50 minutes
  };
  return payload.access_token;
}

function normalizeBlogPost(raw: Partial<BlogPost>): BlogPost | null {
  if (!raw || !raw.slug || !raw.title) return null;

  const safeSections: BlogPostSection[] = Array.isArray(raw.sections)
    ? raw.sections
        .filter((s): s is BlogPostSection => Boolean(s && typeof s === "object"))
        .map((s, idx) => ({
          id: s.id || `section-${idx + 1}`,
          title: s.title || "Overview",
          paragraphs: Array.isArray(s.paragraphs)
            ? s.paragraphs.filter((p): p is string => typeof p === "string")
            : [],
          ...(s.callout && s.callout.text ? { callout: s.callout } : {}),
          ...(Array.isArray(s.points) ? { points: s.points } : {}),
          ...(s.comparison ? { comparison: s.comparison } : {}),
          ...(s.quote ? { quote: s.quote } : {}),
        }))
    : [
        {
          id: "overview",
          title: "Overview",
          paragraphs: [raw.excerpt || raw.subtitle || raw.title],
        },
      ];

  const safeTags = Array.isArray(raw.tags)
    ? raw.tags.filter((t): t is string => typeof t === "string")
    : ["Gabvia"];

  const safeCategory = raw.category || "Pain Relief & Solutions";
  const safeCategorySlug =
    raw.categorySlug ||
    (safeCategory === "Tech & AI"
      ? "tech-ai"
      : safeCategory === "Feature Deep Dive"
      ? "features"
      : safeCategory === "Customer Pains & Gains"
      ? "pains-gains"
      : safeCategory === "Pain Relief & Solutions"
      ? "pain-relief"
      : safeCategory === "Security & Trust"
      ? "security"
      : "news");

  return {
    slug: String(raw.slug),
    title: String(raw.title),
    subtitle: String(raw.subtitle || raw.excerpt || ""),
    excerpt: String(raw.excerpt || raw.subtitle || ""),
    category: safeCategory,
    categorySlug: safeCategorySlug,
    publishedAt: String(raw.publishedAt || new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })),
    isoDate: String(raw.isoDate || new Date().toISOString()),
    readTime: String(raw.readTime || "4 min read"),
    coverImage: raw.coverImage,
    author: {
      name: raw.author?.name || "Gabvia Editorial Team",
      role: raw.author?.role || "Product & Customer Success",
      avatar: raw.author?.avatar || "/logo.png",
    },
    tags: safeTags,
    source: raw.source,
    seo: {
      metaTitle: raw.seo?.metaTitle || `${raw.title} | Gabvia`,
      metaDescription: raw.seo?.metaDescription || String(raw.excerpt || raw.title).slice(0, 160),
      keywords: Array.isArray(raw.seo?.keywords) ? raw.seo.keywords : safeTags,
    },
    featured: Boolean(raw.featured),
    tableOfContents:
      Array.isArray(raw.tableOfContents) && raw.tableOfContents.length > 0
        ? raw.tableOfContents
        : safeSections.map((s) => ({ id: s.id, label: s.title })),
    sections: safeSections,
  };
}

function decodeFirestorePost(fields?: Record<string, Record<string, unknown>>): BlogPost | null {
  if (!fields) return null;
  const jsonStr = fields.post_json?.stringValue;
  if (typeof jsonStr !== "string" || !jsonStr) return null;
  try {
    return normalizeBlogPost(JSON.parse(jsonStr) as Partial<BlogPost>);
  } catch {
    return null;
  }
}

export async function fetchAutoNewsPosts(limitCount = 30): Promise<BlogPost[]> {
  try {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const token = await getGoogleAccessToken();
    if (!projectId || !token) return [];

    const res = await fetch(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents:runQuery`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          structuredQuery: {
            from: [{ collectionId: "auto_news_posts" }],
            orderBy: [{ field: { fieldPath: "iso_date" }, direction: "DESCENDING" }],
            limit: limitCount,
          },
        }),
        cache: "no-store",
      }
    );

    if (!res.ok) return [];
    const rows = (await res.json()) as Array<{
      document?: { fields?: Record<string, Record<string, unknown>> };
    }>;

    const posts: BlogPost[] = [];
    for (const row of rows) {
      const parsed = decodeFirestorePost(row.document?.fields);
      if (parsed && parsed.slug && parsed.title) {
        posts.push(parsed);
      }
    }
    return posts;
  } catch (err) {
    console.warn("[AutoNews] Failed to fetch posts from Firestore:", err);
    return [];
  }
}

export async function fetchAutoNewsPostBySlug(slug: string): Promise<BlogPost | null> {
  try {
    const projectId = process.env.FIREBASE_PROJECT_ID;
    const token = await getGoogleAccessToken();
    if (!projectId || !token || !slug) return null;

    let decodedSlug = slug;
    try {
      decodedSlug = decodeURIComponent(slug);
    } catch {}
    const cleanSlug = decodedSlug.replace(/[^a-zA-Z0-9-_]/g, "");
    if (!cleanSlug) return null;

    const res = await fetch(
      `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/auto_news_posts/${encodeURIComponent(
        cleanSlug
      )}`,
      {
        method: "GET",
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      }
    );

    if (!res.ok) return null;
    const doc = (await res.json()) as { fields?: Record<string, Record<string, unknown>> };
    return decodeFirestorePost(doc.fields);
  } catch (err) {
    console.warn("[AutoNews] Failed to fetch post by slug:", slug, err);
    return null;
  }
}

async function saveAutoNewsPost(post: BlogPost, briefId?: string): Promise<boolean> {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const token = await getGoogleAccessToken();
  if (!projectId || !token) {
    throw new Error("Firebase Admin credentials are not configured.");
  }

  const res = await fetch(
    `https://firestore.googleapis.com/v1/projects/${projectId}/databases/(default)/documents/auto_news_posts/${encodeURIComponent(
      post.slug
    )}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        fields: {
          slug: { stringValue: post.slug },
          title: { stringValue: post.title },
          category_slug: { stringValue: post.categorySlug },
          brief_id: { stringValue: briefId || "" },
          source_url: { stringValue: post.source?.url || "" },
          source_name: { stringValue: post.source?.name || "" },
          iso_date: { stringValue: post.isoDate },
          status: { stringValue: "published" },
          post_json: { stringValue: JSON.stringify(post) },
        },
      }),
      cache: "no-store",
    }
  );

  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(`Firestore save failed (${res.status}): ${txt.slice(0, 180)}`);
  }
  return true;
}

export function buildGabviaFallbackCoverUrl(post: {
  title: string;
  category: string;
  slug: string;
  publishedAt?: string;
}): string {
  const params = new URLSearchParams({
    title: post.title.slice(0, 110),
    category: post.category,
    slug: post.slug,
    ...(post.publishedAt ? { date: post.publishedAt } : {}),
  });
  return `/api/blog/og?${params.toString()}`;
}

function slugify(text: string): string {
  const base = text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 64);
  const suffix = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  return `${base || "gabvia-guide"}-${suffix}`;
}

function normalizeRequestedTopic(
  preferredTopic?: AutoNewsTopic
): "pain-relief" | "use-case" | "feature" | "security" | undefined {
  if (!preferredTopic) return undefined;
  if (preferredTopic === "language") return "pain-relief";
  if (preferredTopic === "tech") return "feature";
  return preferredTopic;
}

// ============================================================================
// AI JSON Completion with Multi-Model & Provider Fallback
// ============================================================================

function extractJsonObject(rawText: string): string {
  const trimmed = rawText
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();

  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

async function generateBlogJsonWithFallback(prompt: string): Promise<string> {
  const errors: string[] = [];

  // 1. Try Gemini models (configured model first, then reliable fallbacks)
  const geminiApiKey =
    process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  if (geminiApiKey) {
    const configuredModel =
      process.env.GEMINI_MODEL || process.env.NEXT_PUBLIC_GEMINI_MODEL;
    const candidateModels = Array.from(
      new Set(
        [configuredModel, "gemini-2.5-flash", "gemini-2.0-flash"].filter(
          (m): m is string => Boolean(m && m.trim())
        )
      )
    );

    for (const model of candidateModels) {
      try {
        const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${geminiApiKey}`;
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.65,
              maxOutputTokens: 8192,
              responseMimeType: "application/json",
            },
          }),
          cache: "no-store",
        });

        if (!res.ok) {
          const errBody = await res.text().catch(() => "");
          errors.push(`Gemini(${model}) ${res.status}: ${errBody.slice(0, 140)}`);
          continue;
        }

        const json = (await res.json()) as {
          candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
        };
        const rawText = json?.candidates?.[0]?.content?.parts
          ?.map((p) => p.text || "")
          .join("")
          .trim();

        if (!rawText) {
          errors.push(`Gemini(${model}): empty response`);
          continue;
        }

        const extracted = extractJsonObject(rawText);
        JSON.parse(extracted); // Validate complete JSON before accepting
        return extracted;
      } catch (err) {
        errors.push(
          `Gemini(${model}): ${err instanceof Error ? err.message : String(err)}`
        );
      }
    }
  } else {
    errors.push("GEMINI_API_KEY is not configured");
  }

  // 2. Fallback to OpenRouter if configured
  const openRouterKey =
    process.env.OPENROUTER_API_KEY || process.env.NEXT_PUBLIC_OPENROUTER_API_KEY;
  if (openRouterKey) {
    const openRouterModel =
      process.env.OPENROUTER_MODEL ||
      process.env.NEXT_PUBLIC_OPENROUTER_MODEL ||
      "google/gemini-2.0-flash-001";
    try {
      const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openRouterKey}`,
          "HTTP-Referer": "https://gabvia.app",
          "X-Title": "Gabvia Auto Blog",
        },
        body: JSON.stringify({
          model: openRouterModel,
          messages: [{ role: "user", content: prompt }],
          temperature: 0.65,
          max_tokens: 4096,
          response_format: { type: "json_object" },
        }),
        cache: "no-store",
      });

      if (res.ok) {
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const rawText = data?.choices?.[0]?.message?.content?.trim();
        if (rawText) {
          const extracted = extractJsonObject(rawText);
          JSON.parse(extracted);
          return extracted;
        }
        errors.push(`OpenRouter(${openRouterModel}): empty response`);
      } else {
        const errBody = await res.text().catch(() => "");
        errors.push(`OpenRouter(${openRouterModel}) ${res.status}: ${errBody.slice(0, 140)}`);
      }
    } catch (err) {
      errors.push(
        `OpenRouter(${openRouterModel}): ${err instanceof Error ? err.message : String(err)}`
      );
    }
  }

  // 3. Fallback to OpenAI if configured
  const openAiKey = process.env.OPENAI_API_KEY;
  if (openAiKey) {
    try {
      const res = await fetch("https://api.openai.com/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${openAiKey}`,
        },
        body: JSON.stringify({
          model: "gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
          temperature: 0.65,
          max_tokens: 4096,
          response_format: { type: "json_object" },
        }),
        cache: "no-store",
      });

      if (res.ok) {
        const data = (await res.json()) as {
          choices?: Array<{ message?: { content?: string } }>;
        };
        const rawText = data?.choices?.[0]?.message?.content?.trim();
        if (rawText) {
          const extracted = extractJsonObject(rawText);
          JSON.parse(extracted);
          return extracted;
        }
        errors.push("OpenAI(gpt-4o-mini): empty response");
      } else {
        const errBody = await res.text().catch(() => "");
        errors.push(`OpenAI(gpt-4o-mini) ${res.status}: ${errBody.slice(0, 140)}`);
      }
    } catch (err) {
      errors.push(
        `OpenAI(gpt-4o-mini): ${err instanceof Error ? err.message : String(err)}`
      );
    }
  }

  throw new Error(`All AI providers failed for auto-blog: ${errors.join(" | ")}`);
}

// ============================================================================
// Gemini Gabvia-First Editorial Synthesis (Goal -> Pain Point -> Gabvia Solution)
// ============================================================================

async function synthesizeGabviaPost(
  brief: GabviaContentBrief | null,
  recentTitles: string[],
  fallbackTopic: "pain-relief" | "use-case" | "feature" | "security"
): Promise<BlogPost> {
  const now = new Date();
  const formattedDate = now.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const category: BlogPost["category"] =
    brief?.category ||
    (fallbackTopic === "feature"
      ? "Feature Deep Dive"
      : fallbackTopic === "security"
      ? "Security & Trust"
      : fallbackTopic === "use-case"
      ? "Customer Pains & Gains"
      : "Pain Relief & Solutions");

  const categorySlug: BlogPost["categorySlug"] =
    brief?.categorySlug ||
    (fallbackTopic === "feature"
      ? "features"
      : fallbackTopic === "security"
      ? "security"
      : fallbackTopic === "use-case"
      ? "pains-gains"
      : "pain-relief");

  const angleBlock = brief
    ? `TARGET AUDIENCE: ${brief.audience}
WHAT THEY WANT TO ACHIEVE & GAIN: ${brief.goal}
THE HUMAN PAIN OF THE LANGUAGE BARRIER: ${brief.painPoint}
HOW GABVIA TURNS THAT PAIN INTO GAIN: ${brief.gabviaSolution}
GABVIA FEATURES THAT DELIVER THIS GAIN: ${brief.keyFeatures.join(", ")}
SEO KEYWORDS TO WEAVE IN NATURALLY: ${brief.seoKeywords.join(", ")}`
    : `CHOOSE A FRESH, DEEPLY RELATABLE REAL-WORLD SCENARIO where a person feels the emotional, relational, career, or financial pain of a language barrier—and show clearly what they stand to gain with Gabvia.
AVOID repeating any of these recently published titles:
${recentTitles.slice(0, 20).map((t) => `- ${t}`).join("\n")}`;

  const prompt = `You are the head of product marketing and editorial content for Gabvia (gabvia.app).

${GABVIA_PRODUCT_CONTEXT}

Write a deeply relatable, empathetic, high-converting blog post focused MAINLY on Gabvia.
IMPORTANT: Focus on the USER'S REAL HUMAN PAIN caused by language barriers—the frustration, embarrassment, missed opportunities, awkward silence, emotional distance, self-doubt, or stress of not being understood—and paint a vivid picture of WHAT THEY STAND TO GAIN with Gabvia (confidence, connection, income, speed, peace of mind, and being fully understood as themselves).

Your writing MUST follow this proven Pain -> Gain -> Gabvia structure every single time:
1. **What the reader is trying to achieve:** Open with the real human goal they care about (growing their business, staying close to family, landing a dream role, thriving abroad, etc.).
2. **The real pain of the language barrier:** Recognize and validate the exact emotional, social, or financial pain they feel because of the language barrier—not just generic "software annoyance," but the real human cost of being misunderstood or holding back.
3. **What you stand to gain with Gabvia:** Show clearly how Gabvia removes that barrier and what their life/work looks like when they can finally speak and connect freely in their own language, backed by real Gabvia features.
4. **Life with the Language Barrier vs. What You Gain with Gabvia:** A crisp, relatable before-and-after comparison.
5. **Take the first step with Gabvia:** Motivating closing inviting them to experience that relief on mobile or Gabvia Web (mentioning 500 free GAB Points on signup where natural).

TONE & QUALITY RULES:
- Write with genuine empathy and human warmth—readers should think "that's literally what I go through."
- Keep the focus squarely on the user's language-barrier pain, their real-world gains, and Gabvia as the solution.
- Only reference real Gabvia capabilities listed above.
- Make every section scannable, vivid, and grounded in everyday reality.

EDITORIAL BRIEF:
${angleBlock}
CATEGORY: ${category}

Return ONLY valid raw JSON (no markdown fences) matching this exact structure:
{
  "title": "Compelling, empathetic headline highlighting the user's pain or gain with Gabvia (max 90 chars)",
  "subtitle": "Clear 1-sentence subheadline connecting the pain of the language barrier to what you gain with Gabvia",
  "excerpt": "Engaging 2-sentence summary for the blog index card",
  "readTime": "4 min read",
  "tags": ["Gabvia", "Tag2", "Tag3", "Tag4", "Tag5"],
  "sections": [
    {
      "id": "what-you-want-to-achieve",
      "title": "What You're Really Trying to Achieve",
      "paragraphs": ["Paragraph 1 painting the real-world human ambition or relationship...", "Paragraph 2 explaining why it matters deeply..."]
    },
    {
      "id": "the-pain-of-language-barriers",
      "title": "The Real Pain of Being Held Back by Language",
      "paragraphs": ["Paragraph 1 naming the exact emotional, relational, or financial pain the user feels...", "Paragraph 2 describing what it quietly costs them over time..."],
      "callout": {
        "type": "pain",
        "title": "The Hidden Pain",
        "text": "1-2 punchy, relatable sentences capturing the exact feeling of hitting a language wall."
      }
    },
    {
      "id": "what-you-gain-with-gabvia",
      "title": "What You Gain When You Switch to Gabvia",
      "paragraphs": ["Intro paragraph positioning Gabvia as the bridge that turns that pain into real-world gain."],
      "points": [
        { "title": "Gain 1 (Powered by Gabvia)", "description": "Concrete user gain + the Gabvia feature that makes it effortless." },
        { "title": "Gain 2 (Powered by Gabvia)", "description": "Concrete user gain + how it builds confidence, speed, or closeness." },
        { "title": "Gain 3 (Powered by Gabvia)", "description": "Concrete user gain + the lasting impact in daily life or work." }
      ],
      "callout": {
        "type": "relief",
        "title": "The Gabvia Relief",
        "text": "1-2 sentences describing the freedom and confidence of finally being understood."
      }
    },
    {
      "id": "pain-vs-gain-with-gabvia",
      "title": "Living With the Barrier vs. What You Gain With Gabvia",
      "paragraphs": ["Short framing sentence contrasting the old struggle with life on Gabvia."],
      "comparison": {
        "title": "User Pain vs. Gabvia Gain",
        "leftTitle": "The Pain Without Gabvia",
        "leftItems": [
          "Concrete human/language-barrier pain 1",
          "Concrete human/language-barrier pain 2",
          "Concrete human/language-barrier pain 3"
        ],
        "rightTitle": "What You Gain With Gabvia",
        "rightItems": [
          "Concrete human/business gain 1",
          "Concrete human/business gain 2",
          "Concrete human/business gain 3"
        ]
      }
    },
    {
      "id": "start-gaining-with-gabvia",
      "title": "Don't Let Language Decide Your Limits",
      "paragraphs": ["Encouraging closing paragraph reinforcing what they stand to gain and inviting them to try Gabvia on mobile or Gabvia Web (with 500 free GAB Points on signup)."],
      "callout": {
        "type": "tip",
        "title": "Experience the Difference Today",
        "text": "Actionable 1-2 sentence tip to start their first barrier-free conversation on Gabvia."
      }
    }
  ]
}`;

  const cleanedJson = await generateBlogJsonWithFallback(prompt);
  const parsed = JSON.parse(cleanedJson) as {
    title: string;
    subtitle: string;
    excerpt: string;
    readTime?: string;
    tags?: string[];
    sections: BlogPostSection[];
  };

  const slug = slugify(parsed.title || brief?.id || "gabvia-solution");
  const sections = Array.isArray(parsed.sections) && parsed.sections.length > 0
    ? parsed.sections
    : [
        {
          id: "overview",
          title: "Overview",
          paragraphs: [parsed.excerpt || brief?.gabviaSolution || parsed.title],
        },
      ];

  const baseTags = Array.isArray(parsed.tags) && parsed.tags.length > 0
    ? parsed.tags.slice(0, 6)
    : ["Gabvia", "Multilingual Chat", "AI Translation", "Language Barriers"];

  const tags = baseTags.some((t) => t.toLowerCase().includes("gabvia"))
    ? baseTags
    : ["Gabvia", ...baseTags.slice(0, 5)];

  const coverImage = buildGabviaFallbackCoverUrl({
    title: parsed.title,
    category,
    slug,
    publishedAt: formattedDate,
  });

  return {
    slug,
    title: parsed.title,
    subtitle: parsed.subtitle,
    excerpt: parsed.excerpt,
    category,
    categorySlug,
    publishedAt: formattedDate,
    isoDate: now.toISOString(),
    readTime: parsed.readTime || "4 min read",
    coverImage,
    author: {
      name: "Gabvia Product Team",
      role: "Product & Customer Success",
      avatar: "/logo.png",
    },
    tags,
    source: {
      name: "Gabvia Editorial",
      url: `https://gabvia.app/blog/${slug}`,
      isAutomated: true,
    },
    seo: {
      metaTitle: `${parsed.title} | Gabvia`,
      metaDescription: parsed.excerpt.slice(0, 160),
      keywords: brief?.seoKeywords ? [...new Set([...brief.seoKeywords, ...tags])] : tags,
    },
    tableOfContents: sections.map((s) => ({ id: s.id, label: s.title })),
    sections,
  };
}

/**
 * Picks the next unused Gabvia pain-point / outcome brief, synthesizes a
 * Gabvia-first blog post with Gemini, and publishes it to Firestore.
 */
export async function generateAndPublishAutoNews(preferredTopic?: AutoNewsTopic): Promise<{
  post: BlogPost;
  topic: AutoNewsTopic;
}> {
  const existingPosts = await fetchAutoNewsPosts(100);
  const existingTitles = existingPosts.map((p) => p.title);
  const existingSlugsAndTitles = existingPosts
    .map((p) => `${p.slug} ${p.title}`.toLowerCase())
    .join(" ");

  // Rotate naturally across the daily schedule:
  // Sun: security | Mon/Thu/Sat: pain-relief | Tue/Fri: use-case | Wed: feature
  const day = new Date().getUTCDay();
  const dailyTopicByDay: Record<number, "pain-relief" | "use-case" | "feature" | "security"> = {
    0: "security",
    1: "pain-relief",
    2: "use-case",
    3: "feature",
    4: "pain-relief",
    5: "use-case",
    6: "pain-relief",
  };
  const normalizedPreferred = normalizeRequestedTopic(preferredTopic);
  const targetTopic: "pain-relief" | "use-case" | "feature" | "security" =
    normalizedPreferred || dailyTopicByDay[day] || "pain-relief";

  // Filter out briefs that already appear to have been published
  const isBriefUnused = (brief: GabviaContentBrief) => {
    const idTokens = brief.id.split("-").filter((w) => w.length > 3);
    const matchingTokens = idTokens.filter((token) => existingSlugsAndTitles.includes(token));
    return matchingTokens.length < Math.max(2, Math.ceil(idTokens.length * 0.6));
  };

  const unusedBriefs = GABVIA_CONTENT_BRIEFS.filter(isBriefUnused);
  const matchingTopicBrief = unusedBriefs.find((b) => b.topic === targetTopic);
  const selectedBrief = matchingTopicBrief || unusedBriefs[0] || null;

  const post = await synthesizeGabviaPost(selectedBrief, existingTitles, targetTopic);
  await saveAutoNewsPost(post, selectedBrief?.id);

  return {
    post,
    topic: selectedBrief?.topic || targetTopic,
  };
}
