"use client";

import React, { useState } from "react";

interface BlogCoverImageProps {
  src?: string;
  title: string;
  category: string;
  slug: string;
  publishedAt?: string;
  className?: string;
}

export function BlogCoverImage({
  src,
  title,
  category,
  slug,
  publishedAt,
  className = "",
}: BlogCoverImageProps) {
  const params = new URLSearchParams({
    title: title.slice(0, 110),
    category,
    slug,
    ...(publishedAt ? { date: publishedAt } : {}),
  });
  const fallbackUrl = `/api/blog/og?${params.toString()}`;

  const [imgSrc, setImgSrc] = useState<string>(src || fallbackUrl);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={imgSrc}
      alt={title}
      loading="lazy"
      onError={() => {
        if (imgSrc !== fallbackUrl) {
          setImgSrc(fallbackUrl);
        }
      }}
      className={className}
    />
  );
}
