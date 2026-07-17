"use client";

import Image from "next/image";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { cn } from "@/lib/utils";

export function ProductGallery({
  images,
  name,
  badge,
}: {
  images: string[];
  name: string;
  badge?: string | null;
}) {
  const [active, setActive] = useState(0);

  return (
    <div className="lg:sticky lg:top-28">
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] bg-cream-deep shadow-soft">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.div
            key={active}
            className="absolute inset-0"
            initial={{ opacity: 0, scale: 1.04 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          >
            <Image
              src={images[active]}
              alt={`${name} — photo ${active + 1}`}
              fill
              priority
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </motion.div>
        </AnimatePresence>
        {badge && (
          <span className="absolute top-4 left-4 rounded-full bg-clay px-3.5 py-1.5 text-[11px] font-extrabold tracking-wider text-cream uppercase">
            {badge}
          </span>
        )}
        <span className="absolute right-4 bottom-4 rounded-full bg-ink/55 px-3 py-1 text-[12px] font-bold text-cream backdrop-blur-sm">
          {active + 1} / {images.length}
        </span>
      </div>

      <div className="mt-4 grid grid-cols-3 gap-3">
        {images.map((src, i) => (
          <button
            key={src + i}
            onClick={() => setActive(i)}
            aria-label={`View photo ${i + 1}`}
            className={cn(
              "relative aspect-square overflow-hidden rounded-2xl bg-cream-deep transition-all duration-300",
              active === i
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
        ))}
      </div>
    </div>
  );
}
