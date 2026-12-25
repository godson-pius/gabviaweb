import { revalidatePath } from "next/cache";
import { NextRequest, NextResponse } from "next/server";
import { generateAndPublishAutoNews, type AutoNewsTopic } from "@/lib/auto-news";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function isAuthorizedCron(request: NextRequest): boolean {
  const cronSecret = process.env.CRON_SECRET?.trim();
  const authHeader = request.headers.get("authorization") || "";
  const isVercelCronHeader =
    request.headers.get("x-vercel-cron") === "1" ||
    (request.headers.get("user-agent") || "").toLowerCase().startsWith("vercel-cron/");

  // When CRON_SECRET is configured, Vercel Cron sends Authorization: Bearer <CRON_SECRET>
  if (cronSecret) {
    return authHeader === `Bearer ${cronSecret}`;
  }

  // When CRON_SECRET is not configured in Vercel, allow genuine Vercel Cron requests
  // (Vercel strips/overwrites x-vercel-cron on external requests) as well as local dev calls.
  if (isVercelCronHeader || process.env.NODE_ENV !== "production") {
    return true;
  }

  return false;
}

async function handleAutoNews(request: NextRequest) {
  try {
    if (!isAuthorizedCron(request)) {
      return NextResponse.json({ ok: false, error: "Unauthorized cron trigger." }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const topicParam = searchParams.get("topic");
    const validTopics: AutoNewsTopic[] = [
      "pain-relief",
      "use-case",
      "feature",
      "security",
      "language",
      "tech",
    ];
    const preferredTopic: AutoNewsTopic | undefined =
      topicParam && validTopics.includes(topicParam as AutoNewsTopic)
        ? (topicParam as AutoNewsTopic)
        : undefined;

    const { post, topic } = await generateAndPublishAutoNews(preferredTopic);

    // Refresh blog index, article route, and sitemap immediately
    revalidatePath("/blog");
    revalidatePath(`/blog/${post.slug}`);
    revalidatePath("/sitemap.xml");

    return NextResponse.json({
      ok: true,
      topic,
      post: {
        slug: post.slug,
        title: post.title,
        category: post.category,
        publishedAt: post.publishedAt,
        source: post.source,
      },
    });
  } catch (error) {
    console.error("[Cron Auto-News] Failed:", error);
    return NextResponse.json(
      { ok: false, error: error instanceof Error ? error.message : "Auto-news generation failed." },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  return handleAutoNews(request);
}

export async function POST(request: NextRequest) {
  return handleAutoNews(request);
}
