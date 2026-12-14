import { createSign } from "node:crypto";
import type { BlogPost, BlogPostSection } from "./blog-data";

export type AutoNewsTopic = "language" | "tech";

interface FeedSource {
  name: string;
  url: string;
  topic: AutoNewsTopic;
  license?: string;
}

interface RawFeedItem {
  title: string;
  link: string;
  summary: string;
  imageUrl?: string;
  pubDate?: string;
  sourceName: string;
  topic: AutoNewsTopic;
  license?: string;
}

const FEED_SOURCES: FeedSource[] = [
  // Language, Culture & Global Communication
  {
    name: "Global Voices",
    url: "https://globalvoices.org/feed/",
    topic: "language",
    license: "CC BY 3.0",
  },
  {
    name: "Google News · Language & AI Translation",
    url: "https://news.google.com/rss/search?q=(%22AI+translation%22+OR+%22language+preservation%22+OR+%22multilingual+AI%22)&hl=en-US&gl=US&ceid=US:en",
    topic: "language",
  },
  {
    name: "Google News · African Languages & Tech",
    url: "https://news.google.com/rss/search?q=(%22African+languages%22+OR+Swahili+OR+Kinyarwanda)+technology&hl=en-US&gl=US&ceid=US:en",
    topic: "language",
  },
  // Tech, AI & Global Innovation
  {
    name: "TechCrunch AI",
    url: "https://techcrunch.com/category/artificial-intelligence/feed/",
    topic: "tech",
  },
  {
    name: "The Verge",
    url: "https://www.theverge.com/rss/index.xml",
    topic: "tech",
  },
  {
    name: "Ars Technica",
    url: "https://feeds.arstechnica.com/arstechnica/technology-lab",
    topic: "tech",
  },
  {
    name: "TechCabal",
    url: "https://techcabal.com/feed/",
    topic: "tech",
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
    : ["Gabvia News"];

  const safeCategory = raw.category || "News & Announcements";
  const safeCategorySlug = raw.categorySlug || (safeCategory === "Tech & AI" ? "tech-ai" : "news");

  return {
    slug: String(raw.slug),
    title: String(raw.title),
    subtitle: String(raw.subtitle || raw.excerpt || ""),
    excerpt: String(raw.excerpt || raw.subtitle || ""),
    category: safeCategory,
    categorySlug: safeCategorySlug,
    publishedAt: String(raw.publishedAt || new Date().toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })),
    isoDate: String(raw.isoDate || new Date().toISOString()),
    readTime: String(raw.readTime || "3 min read"),
    coverImage: raw.coverImage,
    author: {
      name: raw.author?.name || "Gabvia News Desk",
      role: raw.author?.role || "News & Insights",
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

async function saveAutoNewsPost(post: BlogPost): Promise<boolean> {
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

// ============================================================================
// Lightweight RSS / Atom Feed Parser
// ============================================================================

function decodeXmlEntities(input: string): string {
  return input
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function extractTag(block: string, tag: string): string {
  const regex = new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`, "i");
  const match = block.match(regex);
  return match ? decodeXmlEntities(match[1]) : "";
}

function extractAtomLink(block: string): string {
  const hrefMatch = block.match(/<link[^>]+href=["']([^"']+)["'][^>]*>/i);
  if (hrefMatch) return hrefMatch[1].trim();
  return extractTag(block, "link");
}

function extractFeedImage(block: string): string | undefined {
  const patterns = [
    /<media:content[^>]+url=["']([^"']+)["'][^>]*>/i,
    /<media:thumbnail[^>]+url=["']([^"']+)["'][^>]*>/i,
    /<enclosure[^>]+type=["']image\/[^"']+["'][^>]+url=["']([^"']+)["'][^>]*>/i,
    /<enclosure[^>]+url=["']([^"']+)["'][^>]+type=["']image\/[^"']+["'][^>]*>/i,
    /<img[^>]+src=["'](https?:\/\/[^"']+)["'][^>]*>/i,
  ];
  for (const regex of patterns) {
    const match = block.match(regex);
    if (match?.[1] && /^https?:\/\//i.test(match[1])) {
      return match[1].trim();
    }
  }
  return undefined;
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

async function fetchRssFeed(source: FeedSource): Promise<RawFeedItem[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(source.url, {
      headers: {
        "User-Agent": "GabviaNewsBot/1.0 (+https://gabvia.app/blog)",
        Accept: "application/rss+xml, application/atom+xml, application/xml, text/xml",
      },
      signal: controller.signal,
      cache: "no-store",
    });

    if (!res.ok) return [];
    const xml = await res.text();

    const items: RawFeedItem[] = [];
    const rssBlocks = xml.match(/<item\b[\s\S]*?<\/item>/gi) || [];
    const atomBlocks = rssBlocks.length === 0 ? xml.match(/<entry\b[\s\S]*?<\/entry>/gi) || [] : [];
    const blocks = rssBlocks.length > 0 ? rssBlocks : atomBlocks;

    for (const block of blocks.slice(0, 8)) {
      const title = extractTag(block, "title");
      const link = rssBlocks.length > 0 ? extractTag(block, "link") : extractAtomLink(block);
      const summary =
        extractTag(block, "description") ||
        extractTag(block, "summary") ||
        extractTag(block, "content");
      const pubDate = extractTag(block, "pubDate") || extractTag(block, "updated");
      const imageUrl = extractFeedImage(block);

      if (title && link && title.length > 15) {
        items.push({
          title,
          link,
          summary: summary.slice(0, 600),
          imageUrl,
          pubDate,
          sourceName: source.name,
          topic: source.topic,
          license: source.license,
        });
      }
    }
    return items;
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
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
  return `${base || "gabvia-news"}-${suffix}`;
}

// ============================================================================
// Gemini Original Editorial Synthesis
// ============================================================================

async function synthesizeEditorialPost(item: RawFeedItem): Promise<BlogPost> {
  const apiKey =
    process.env.GEMINI_API_KEY ||
    process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  const model = process.env.GEMINI_MODEL || process.env.NEXT_PUBLIC_GEMINI_MODEL || "gemini-2.5-flash";

  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }

  const isTech = item.topic === "tech";
  const now = new Date();
  const formattedDate = now.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });

  const prompt = `You are the senior technology and language editor for Gabvia (gabvia.app), a real-time multilingual communication & AI translation platform.

Based ONLY on this public news headline and summary, write an ORIGINAL, insightful editorial news briefing for Gabvia's blog.
IMPORTANT: Do NOT copy or plagiarize sentences from the source. Synthesize the key news in your own words, explain why it matters globally (especially for multilingual users, developers, or international communication), and maintain an authoritative, engaging tone.

SOURCE HEADLINE: ${item.title}
SOURCE PUBLISHER: ${item.sourceName}
SOURCE SNIPPET: ${item.summary || "(Headline only)"}
TOPIC CATEGORY: ${isTech ? "Tech & AI" : "News & Announcements (Language & Global Communication)"}

Return ONLY valid raw JSON (no markdown fences) matching this exact structure:
{
  "title": "Compelling original headline (max 90 chars)",
  "subtitle": "Clear 1-sentence subheadline explaining why this matters",
  "excerpt": "Engaging 2-sentence summary for the blog index card",
  "readTime": "3 min read",
  "tags": ["Tag1", "Tag2", "Tag3", "Tag4"],
  "sections": [
    {
      "id": "what-happened",
      "title": "What's Happening",
      "paragraphs": ["Paragraph 1...", "Paragraph 2..."]
    },
    {
      "id": "key-takeaways",
      "title": "Key Takeaways",
      "paragraphs": ["Short intro sentence."],
      "points": [
        { "title": "Takeaway 1", "description": "Concise explanation." },
        { "title": "Takeaway 2", "description": "Concise explanation." },
        { "title": "Takeaway 3", "description": "Concise explanation." }
      ]
    },
    {
      "id": "why-it-matters",
      "title": "Why This Matters for Global Communication",
      "paragraphs": ["Thoughtful closing perspective connecting the trend to cross-border communication and the future of tech."],
      "callout": {
        "type": "info",
        "title": "Gabvia Perspective",
        "text": "1-2 sentences tying the insight back to breaking down barriers across languages."
      }
    }
  ]
}`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;
  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts: [{ text: prompt }] }],
      generationConfig: {
        temperature: 0.45,
        maxOutputTokens: 2048,
        responseMimeType: "application/json",
      },
    }),
    cache: "no-store",
  });

  if (!res.ok) {
    const errBody = await res.text().catch(() => "");
    throw new Error(`Gemini API returned ${res.status}: ${errBody.slice(0, 180)}`);
  }

  const json = (await res.json()) as {
    candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
  };
  const rawText = json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
  if (!rawText) {
    throw new Error("Gemini returned an empty news response.");
  }

  const cleanedJson = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  const parsed = JSON.parse(cleanedJson) as {
    title: string;
    subtitle: string;
    excerpt: string;
    readTime?: string;
    tags?: string[];
    sections: BlogPostSection[];
  };

  const slug = slugify(parsed.title || item.title);
  const sections = Array.isArray(parsed.sections) && parsed.sections.length > 0
    ? parsed.sections
    : [
        {
          id: "overview",
          title: "Overview",
          paragraphs: [parsed.excerpt || item.summary || item.title],
        },
      ];

  const tags = Array.isArray(parsed.tags) && parsed.tags.length > 0
    ? parsed.tags.slice(0, 6)
    : isTech
    ? ["Tech News", "AI", "Innovation", "Gabvia"]
    : ["Language News", "Global Communication", "Multilingual", "Gabvia"];

  const categoryLabel = isTech ? "Tech & AI" : "News & Announcements";
  const coverImage =
    item.imageUrl ||
    buildGabviaFallbackCoverUrl({
      title: parsed.title,
      category: categoryLabel,
      slug,
      publishedAt: formattedDate,
    });

  return {
    slug,
    title: parsed.title,
    subtitle: parsed.subtitle,
    excerpt: parsed.excerpt,
    category: categoryLabel,
    categorySlug: isTech ? "tech-ai" : "news",
    publishedAt: formattedDate,
    isoDate: now.toISOString(),
    readTime: parsed.readTime || "3 min read",
    coverImage,
    author: {
      name: "Gabvia News Desk",
      role: isTech ? "Tech & AI Briefing" : "Language & Global Desk",
      avatar: "/logo.png",
    },
    tags,
    source: {
      name: item.sourceName,
      url: item.link,
      license: item.license,
      isAutomated: true,
    },
    seo: {
      metaTitle: `${parsed.title} | Gabvia`,
      metaDescription: parsed.excerpt.slice(0, 160),
      keywords: tags,
    },
    tableOfContents: sections.map((s) => ({ id: s.id, label: s.title })),
    sections,
  };
}

/**
 * Fetches curated public RSS feeds, picks a fresh non-duplicate story,
 * synthesizes an original Gabvia news post with Gemini, and publishes it to Firestore.
 */
export async function generateAndPublishAutoNews(preferredTopic?: AutoNewsTopic): Promise<{
  post: BlogPost;
  topic: AutoNewsTopic;
}> {
  const existingPosts = await fetchAutoNewsPosts(100);
  const seenUrls = new Set(existingPosts.map((p) => p.source?.url).filter(Boolean));
  const seenTitles = new Set(existingPosts.map((p) => p.title.toLowerCase()));

  // Alternate naturally across the 3x/week schedule (Mon: language, Wed: tech, Fri: language/tech)
  const day = new Date().getUTCDay();
  const targetTopic: AutoNewsTopic =
    preferredTopic || (day === 3 ? "tech" : existingPosts[0]?.categorySlug === "tech-ai" ? "language" : "tech");

  const prioritizedSources = [
    ...FEED_SOURCES.filter((s) => s.topic === targetTopic),
    ...FEED_SOURCES.filter((s) => s.topic !== targetTopic),
  ];

  const feedResults = await Promise.allSettled(prioritizedSources.map((src) => fetchRssFeed(src)));
  const candidates: RawFeedItem[] = [];
  for (const result of feedResults) {
    if (result.status === "fulfilled") {
      candidates.push(...result.value);
    }
  }

  const freshItem = candidates.find(
    (item) =>
      !seenUrls.has(item.link) &&
      !seenTitles.has(item.title.toLowerCase()) &&
      item.title.length >= 20
  );

  if (!freshItem) {
    throw new Error("No fresh unseen RSS stories found right now.");
  }

  const post = await synthesizeEditorialPost(freshItem);
  await saveAutoNewsPost(post);

  return { post, topic: freshItem.topic };
}
