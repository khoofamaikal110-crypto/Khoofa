"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";

export function ProductGallery({
  images,
  name,
  badge,
  videoUrl,
}: {
  images: string[];
  name: string;
  badge?: string | null;
  videoUrl?: string | null;
}) {
  const [active, setActive] = useState(0);
  const hasVideo = !!videoUrl;
  const totalMedia = images.length + (hasVideo ? 1 : 0);

  return (
    <div className="lg:sticky lg:top-28">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-cream-deep shadow-soft">
        <AnimatePresence mode="popLayout" initial={false}>
          {hasVideo && active === 0 ? (
            <motion.div
              key="video"
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <video
                src={videoUrl}
                controls
                autoPlay
                muted
                loop
                playsInline
                className="h-full w-full object-cover"
              />
            </motion.div>
          ) : (
            <motion.div
              key={active}
              className="absolute inset-0"
              initial={{ opacity: 0, scale: 1.04 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            >
              <Image
                src={images[hasVideo ? active - 1 : active]}
                alt={`${name} — photo ${hasVideo ? active : active + 1}`}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 50vw"
                className="object-cover"
              />
            </motion.div>
          )}
        </AnimatePresence>
        {badge && (
          <span className="absolute top-4 left-4 rounded-full bg-clay px-3.5 py-1.5 text-[11px] font-extrabold tracking-wider text-cream uppercase">
            {badge}
          </span>
        )}
        <span className="absolute right-4 bottom-4 rounded-full bg-ink/55 px-3 py-1 text-[12px] font-bold text-cream backdrop-blur-sm">
          {active + 1} / {totalMedia}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3 md:grid-cols-4 lg:grid-cols-5">
        {hasVideo && (
          <button
            onClick={() => setActive(0)}
            aria-label="View video"
            className={cn(
              "relative aspect-square overflow-hidden rounded-2xl bg-cream-deep transition-all duration-300",
              active === 0
                ? "ring-3 ring-clay ring-offset-2 ring-offset-cream"
                : "opacity-70 hover:opacity-100"
            )}
          >
            <video
              src={videoUrl}
              muted
              playsInline
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 flex items-center justify-center bg-ink/30">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-cream/90">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M8 5v14l11-7z" />
                </svg>
              </div>
            </div>
          </button>
        )}
        {images.map((src, i) => {
          const index = hasVideo ? i + 1 : i;
          return (
            <button
              key={src + i}
              onClick={() => setActive(index)}
              aria-label={`View photo ${i + 1}`}
              className={cn(
                "relative aspect-square overflow-hidden rounded-2xl bg-cream-deep transition-all duration-300",
                active === index
                  ? "ring-3 ring-clay ring-offset-2 ring-offset-cream"
                  : "opacity-70 hover:opacity-100"
              )}
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="160px"
                className="object-cover"
              />
            </button>
          );
        })}
      </div>
    </div>
  );
}
