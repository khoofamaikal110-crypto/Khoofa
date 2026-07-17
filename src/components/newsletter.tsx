"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, PartyPopper } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export function NewsletterForm() {
  const [email, setEmail] = useState("");
  const [done, setDone] = useState(false);

  function submit(e: FormEvent) {
    e.preventDefault();
    if (!email.includes("@")) return;
    setDone(true);
  }

  return (
    <div className="relative mx-auto mt-8 w-full max-w-md">
      <AnimatePresence mode="wait">
        {done ? (
          <motion.div
            key="done"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex h-14 items-center justify-center gap-2 rounded-full bg-cream px-6 font-bold text-ink"
          >
            <PartyPopper size={18} className="text-clay" />
            You&apos;re in! Watch your inbox for 10% off.
          </motion.div>
        ) : (
          <motion.form
            key="form"
            exit={{ opacity: 0, scale: 0.95 }}
            onSubmit={submit}
            className="flex h-14 items-center gap-2 rounded-full bg-cream p-1.5 shadow-lift"
          >
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your best email"
              className="h-full flex-1 rounded-full bg-transparent px-4 text-[15px] font-semibold text-ink outline-none placeholder:text-ink-soft/70"
            />
            <button
              type="submit"
              className="group flex h-full items-center gap-1.5 rounded-full bg-ink px-5 text-[15px] font-bold text-cream transition-colors hover:bg-clay"
            >
              Join
              <ArrowRight
                size={16}
                className="transition-transform duration-300 group-hover:translate-x-0.5"
              />
            </button>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
}
