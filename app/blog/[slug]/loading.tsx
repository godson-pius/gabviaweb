import React from "react";
import { BlogHeader } from "@/components/blog/BlogHeader";
import { BlogFooter } from "@/components/blog/BlogFooter";

export default function BlogArticleLoading() {
  return (
    <div className="min-h-screen bg-[#09090b] text-[#f4f4f5] font-sans antialiased flex flex-col">
      <BlogHeader />

      <main className="flex-grow animate-pulse">
        {/* 1. Article Hero Skeleton */}
        <section className="relative overflow-hidden border-b border-zinc-800/80 bg-zinc-950 pt-10 pb-12 sm:pt-14 sm:pb-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            {/* Breadcrumb */}
            <div className="flex items-center gap-2 mb-6">
              <div className="h-3.5 w-12 rounded bg-zinc-800" />
              <div className="h-3.5 w-3 rounded bg-zinc-800/60" />
              <div className="h-3.5 w-12 rounded bg-zinc-800" />
              <div className="h-3.5 w-3 rounded bg-zinc-800/60" />
              <div className="h-3.5 w-28 rounded bg-zinc-800" />
            </div>

            <div className="max-w-5xl xl:max-w-6xl space-y-6">
              {/* Meta pills */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="h-6 w-36 rounded-full bg-zinc-800" />
                <div className="h-4 w-28 rounded bg-zinc-800/70" />
                <div className="h-4 w-20 rounded bg-zinc-800/70" />
              </div>

              {/* Headline */}
              <div className="space-y-3">
                <div className="h-9 sm:h-12 w-11/12 rounded-xl bg-zinc-800" />
                <div className="h-9 sm:h-12 w-3/4 rounded-xl bg-zinc-800" />
              </div>

              {/* Subtitle */}
              <div className="space-y-2 max-w-4xl">
                <div className="h-5 w-full rounded-lg bg-zinc-800/70" />
                <div className="h-5 w-4/5 rounded-lg bg-zinc-800/70" />
              </div>

              {/* Author & Share row */}
              <div className="pt-6 border-t border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-zinc-800" />
                  <div className="space-y-1.5">
                    <div className="h-4 w-32 rounded bg-zinc-800" />
                    <div className="h-3 w-24 rounded bg-zinc-800/70" />
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="h-9 w-24 rounded-xl bg-zinc-800" />
                  <div className="h-9 w-9 rounded-xl bg-zinc-800" />
                  <div className="h-9 w-9 rounded-xl bg-zinc-800" />
                </div>
              </div>

              {/* 1200x630 Cover Banner Skeleton */}
              <div className="pt-2">
                <div className="w-full aspect-[1200/630] rounded-2xl sm:rounded-3xl border border-zinc-800/80 bg-zinc-900" />
              </div>
            </div>
          </div>
        </section>

        {/* 2. Article Body Skeleton */}
        <section className="py-12 sm:py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
              {/* Left Sidebar TOC Skeleton */}
              <aside className="hidden lg:block lg:col-span-4 space-y-6">
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 space-y-3">
                  <div className="h-4 w-32 rounded bg-zinc-800" />
                  <div className="h-3.5 w-4/5 rounded bg-zinc-800/70" />
                  <div className="h-3.5 w-3/4 rounded bg-zinc-800/70" />
                  <div className="h-3.5 w-5/6 rounded bg-zinc-800/70" />
                </div>
                <div className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-6 space-y-4">
                  <div className="h-4 w-32 rounded bg-zinc-800" />
                  <div className="h-5 w-4/5 rounded bg-zinc-800" />
                  <div className="h-12 w-full rounded bg-zinc-800/60" />
                  <div className="h-10 w-full rounded-xl bg-zinc-800" />
                </div>
              </aside>

              {/* Main Content Paragraphs Skeleton */}
              <div className="lg:col-span-8 space-y-12 max-w-3xl">
                {[0, 1, 2].map((sectionIdx) => (
                  <div key={sectionIdx} className="space-y-4">
                    <div className="h-8 w-2/3 rounded-xl bg-zinc-800" />
                    <div className="h-px w-full bg-zinc-800/80" />
                    <div className="space-y-2.5">
                      <div className="h-4 w-full rounded bg-zinc-800/75" />
                      <div className="h-4 w-11/12 rounded bg-zinc-800/75" />
                      <div className="h-4 w-5/6 rounded bg-zinc-800/75" />
                      <div className="h-4 w-3/4 rounded bg-zinc-800/75" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      </main>

      <BlogFooter />
    </div>
  );
}
