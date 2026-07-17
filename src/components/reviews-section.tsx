"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { motion } from "motion/react";
import { BadgeCheck, PenLine, Send, Star } from "lucide-react";
import { cn, formatPrice, timeAgo } from "@/lib/utils";
import { Stars } from "@/components/stars";
import type { Review } from "@/db/schema";

function Avatar({ name }: { name: string }) {
  const tones = ["bg-butter", "bg-rose/60", "bg-sky/60", "bg-sage/50"];
  const tone = tones[name.charCodeAt(0) % tones.length];
  return (
    <span
      className={cn(
        "flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-display text-lg font-semibold text-ink",
        tone
      )}
    >
      {name.slice(0, 1).toUpperCase()}
    </span>
  );
}

function RatingPicker({
  value,
  onChange,
}: {
  value: number;
  onChange: (v: number) => void;
}) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          onClick={() => onChange(i)}
          onMouseEnter={() => setHover(i)}
          onMouseLeave={() => setHover(0)}
          aria-label={`${i} stars`}
          className="transition-transform hover:scale-115 active:scale-95"
        >
          <Star
            size={26}
            strokeWidth={0}
            className={cn(
              "transition-colors",
              i <= (hover || value)
                ? "fill-butter text-butter"
                : "fill-ink/12 text-ink/12"
            )}
          />
        </button>
      ))}
    </div>
  );
}

export function ReviewsSection({
  productSlug,
  productId,
  ratingAvg,
  ratingCount,
  initialReviews,
}: {
  productSlug: string;
  productId: number;
  ratingAvg: number;
  ratingCount: number;
  initialReviews: Review[];
}) {
  const router = useRouter();
  const [reviews, setReviews] = useState(initialReviews);
  const [showForm, setShowForm] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [author, setAuthor] = useState("");
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");

  useEffect(() => setReviews(initialReviews), [initialReviews]);

  const dist = [5, 4, 3, 2, 1].map((s) => ({
    star: s,
    count: reviews.filter((r) => r.rating === s).length,
  }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setPending(true);
    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: productSlug,
          author: author.trim(),
          rating,
          title: title.trim() || undefined,
          body: body.trim(),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "Could not post your review.");
      }
      setAuthor("");
      setTitle("");
      setBody("");
      setRating(5);
      setShowForm(false);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setPending(false);
    }
  }

  return (
    <section id="reviews" className="scroll-mt-32">
      <div className="grid gap-8 lg:grid-cols-[340px_1fr]">
        {/* summary */}
        <div className="h-fit rounded-[1.75rem] bg-paper p-7 shadow-soft lg:sticky lg:top-28">
          <h2 className="font-display text-3xl font-semibold">
            Customer reviews
          </h2>
          <div className="mt-5 flex items-end gap-3">
            <span className="font-display text-6xl leading-none font-semibold">
              {ratingAvg.toFixed(1)}
            </span>
            <div className="pb-1">
              <Stars rating={ratingAvg} size={16} />
              <p className="mt-1 text-[13px] font-bold text-ink-soft">
                {ratingCount} verified {ratingCount === 1 ? "review" : "reviews"}
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-2">
            {dist.map((d) => (
              <div key={d.star} className="flex items-center gap-2.5">
                <span className="w-3 text-[13px] font-extrabold">{d.star}</span>
                <Star size={13} strokeWidth={0} className="fill-butter" />
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-cream-deep">
                  <div
                    className="h-full rounded-full bg-butter transition-all duration-700"
                    style={{
                      width: `${ratingCount ? (d.count / ratingCount) * 100 : 0}%`,
                    }}
                  />
                </div>
                <span className="w-6 text-right text-[12px] font-bold text-ink-soft">
                  {d.count}
                </span>
              </div>
            ))}
          </div>

          <button
            onClick={() => setShowForm((v) => !v)}
            className="mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink text-[15px] font-bold text-cream transition-colors hover:bg-clay"
          >
            <PenLine size={16} />
            {showForm ? "Maybe later" : "Write a review"}

          </button>
        </div>

        {/* list + form */}
        <div className="min-w-0">
          {showForm && (
            <motion.form
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              onSubmit={submit}
              className="mb-6 rounded-[1.75rem] border-2 border-dashed border-clay/40 bg-paper p-6 shadow-sm"
            >
              <h3 className="font-display text-xl font-semibold">
                Tell it like it is
              </h3>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-[13px] font-extrabold text-ink-soft">
                    Your name
                  </span>
                  <input
                    required
                    minLength={2}
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    placeholder="e.g. Sam from Austin"
                    className="h-12 w-full rounded-2xl border border-ink/10 bg-cream px-4 text-[14.5px] font-semibold outline-none focus:border-clay/60"
                  />
                </label>
                <div>
                  <span className="mb-1.5 block text-[13px] font-extrabold text-ink-soft">
                    Your rating
                  </span>
                  <RatingPicker value={rating} onChange={setRating} />
                </div>
              </div>
              <label className="mt-4 block">
                <span className="mb-1.5 block text-[13px] font-extrabold text-ink-soft">
                  Headline <span className="font-normal">(optional)</span>
                </span>
                <input
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="One line that says it all"
                  className="h-12 w-full rounded-2xl border border-ink/10 bg-cream px-4 text-[14.5px] font-semibold outline-none focus:border-clay/60"
                />
              </label>
              <label className="mt-4 block">
                <span className="mb-1.5 block text-[13px] font-extrabold text-ink-soft">
                  Your review
                </span>
                <textarea
                  required
                  minLength={12}
                  rows={4}
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="How's it working out for you?"
                  className="w-full resize-none rounded-2xl border border-ink/10 bg-cream p-4 text-[14.5px] font-semibold outline-none focus:border-clay/60"
                />
              </label>
              {error && (
                <p className="mt-3 text-[13.5px] font-bold text-clay-deep">
                  {error}
                </p>
              )}
              <button
                disabled={pending}
                className="mt-4 flex h-12 items-center gap-2 rounded-full bg-clay px-7 text-[15px] font-bold text-cream transition-all hover:bg-clay-deep disabled:opacity-60"
              >
                <Send size={15} />
                {pending ? "Posting…" : "Post review"}
              </button>
            </motion.form>
          )}

          {reviews.length === 0 ? (
            <div className="flex min-h-[240px] flex-col items-center justify-center rounded-[1.75rem] bg-paper p-10 text-center shadow-soft">
              <Star size={30} className="text-butter" strokeWidth={1.5} />
              <p className="font-display mt-3 text-2xl font-semibold">
                No reviews yet — be the first
              </p>
              <p className="mt-1 text-[14.5px] text-ink-soft">
                Other shoppers want to know what you think.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {reviews.map((r, i) => (
                <motion.article
                  key={r.id}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-40px" }}
                  transition={{ duration: 0.5, delay: Math.min(i, 4) * 0.05 }}
                  className="rounded-[1.75rem] bg-paper p-6 shadow-[0_10px_30px_-18px_rgba(43,33,24,0.25)]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <Avatar name={r.author} />
                      <div>
                        <p className="flex items-center gap-1.5 text-[15px] font-extrabold">
                          {r.author}
                          {r.verified && (
                            <span className="flex items-center gap-1 rounded-full bg-sage/15 px-2 py-0.5 text-[10.5px] font-extrabold text-sage-deep uppercase">
                              <BadgeCheck size={11} /> Verified
                            </span>
                          )}
                        </p>
                        <p className="text-[12.5px] font-bold text-ink-soft">
                          {timeAgo(r.createdAt)}
                        </p>
                      </div>
                    </div>
                    <Stars rating={r.rating} />
                  </div>
                  {r.title && (
                    <p className="font-display mt-4 text-[17px] font-semibold">
                      {r.title}
                    </p>
                  )}
                  <p className="mt-1.5 text-[15px] leading-relaxed text-ink/80">
                    {r.body}
                  </p>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export function formatPriceInline(cents: number) {
  return formatPrice(cents);
}
