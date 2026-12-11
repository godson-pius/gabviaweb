import { NextResponse } from "next/server";
import { BLOG_POSTS } from "@/lib/blog-data";
import { fetchAutoNewsPosts } from "@/lib/auto-news";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const autoPosts = await fetchAutoNewsPosts(30);

    // Merge live auto-news posts with curated static posts, deduplicated by slug & sorted newest-first
    const seen = new Set<string>();
    const combined = [...autoPosts, ...BLOG_POSTS].filter((post) => {
      if (seen.has(post.slug)) return false;
      seen.add(post.slug);
      return true;
    });

    combined.sort(
      (a, b) => new Date(b.isoDate).getTime() - new Date(a.isoDate).getTime()
    );

    return NextResponse.json(
      { ok: true, posts: combined, autoCount: autoPosts.length },
      {
        headers: {
          "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        },
      }
    );
  } catch (error) {
    console.warn("[API Blog] Returning static posts fallback:", error);
    return NextResponse.json({ ok: true, posts: BLOG_POSTS, autoCount: 0 });
  }
}
