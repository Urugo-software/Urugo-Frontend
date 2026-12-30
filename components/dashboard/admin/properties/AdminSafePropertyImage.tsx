"use client";

import { useState } from "react";
import { ImageOff } from "lucide-react";

export function AdminSafePropertyImage({
  src,
  alt,
  className,
}: {
  src: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`grid place-items-center border border-line bg-surface/60 text-faint ${className ?? ""}`}
      >
        <div className="flex flex-col items-center gap-1 text-[11px]">
          <ImageOff aria-hidden="true" className="size-4" />
          <span>Image unavailable</span>
        </div>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`border border-line object-cover ${className ?? ""}`}
    />
  );
}
