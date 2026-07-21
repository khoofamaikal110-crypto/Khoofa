import Link from "next/link";
import { AtSign, Camera, Globe, Mail, UserRound } from "lucide-react";
import { Logo } from "@/components/site-header";
import type { CategoryLite } from "@/lib/constants";
import { maskEmail } from "@/lib/utils";

export const OWNER = {
  name: "Rahib Ali Rind Baloch",
  email: "khoofamaikal110@gmail.com",
};

const HELP_LINKS = [
  { label: "Shipping & Delivery", href: "/shipping-policy" },
  { label: "Return & Refund Policy", href: "/refund-policy" },
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Contact Us", href: "/contact" },
];

const COMPANY_LINKS = [
  { label: "Our story", href: "/#story" },
  { label: "Contact Us", href: "/contact" },
  { label: "Owner Dashboard", href: "/admin" },
  { label: "Bulk Import (owner)", href: "/admin/import" },
];

export function SiteFooter({ categories }: { categories: CategoryLite[] }) {
  const shopLinks = [
    { label: "Shop all", href: "/shop" },
    ...categories.map((c) => ({
      label: c.name,
      href: `/shop?collection=${c.slug}`,
    })),
  ];

  return (
    <footer className="mt-24 overflow-hidden rounded-t-[2.5rem] bg-ink text-cream md:rounded-t-[4rem]">
      <div className="mx-auto max-w-7xl px-5 pt-16 md:px-8 md:pt-20">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo className="text-cream" />
            <p className="mt-4 max-w-xs text-[15px] leading-relaxed text-cream/70">
              Good things for every day. A small-batch marketplace where every
              product earns its shelf — curated slowly, delivered fast.
            </p>
            <div className="mt-5 space-y-2.5">
              <p className="flex items-center gap-2 text-[13.5px] font-bold text-cream/80">
                <UserRound size={15} className="shrink-0 text-butter" />
                {OWNER.name}
                <span className="rounded-full bg-cream/10 px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-butter uppercase">
                  Founder
                </span>
              </p>
              <a
                href={`mailto:${OWNER.email}`}
                className="flex w-fit items-center gap-2 text-[13.5px] font-bold text-cream/80 transition-colors hover:text-butter"
              >
                <AtSign size={15} className="shrink-0 text-butter" />
                {maskEmail(OWNER.email)}
              </a>
            </div>
            <div className="mt-6 flex gap-3">
              {[Camera, AtSign, Globe].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  aria-label="Social link"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-cream/15 transition-all duration-300 hover:border-butter hover:bg-butter hover:text-ink"
                >
                  <Icon size={18} />
                </a>
              ))}
            </div>
          </div>

          {[
            { title: "Shop", links: shopLinks },
            { title: "Help", links: HELP_LINKS },
            { title: "Company", links: COMPANY_LINKS },
          ].map((col) => (
            <div key={col.title}>
              <h3 className="font-display text-lg font-semibold text-butter">
                {col.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-[15px] text-cream/70 transition-colors hover:text-cream"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-14 flex flex-col items-center justify-between gap-3 border-t border-cream/10 py-6 text-[13px] text-cream/50 sm:flex-row">
          <p>
            © {new Date().getFullYear()} Khoofa Shopping ⭐ — owned &amp; run by{" "}
            <a
              href={`mailto:${OWNER.email}`}
              title={OWNER.email}
              className="font-bold text-cream/70 transition-colors hover:text-butter"
            >
              {OWNER.name} ({maskEmail(OWNER.email)})
            </a>
          </p>
          <p className="flex items-center gap-1.5">
            <Mail size={13} className="text-butter" />
            30-day easy returns · Secure checkout · Plastic-free packaging
          </p>
        </div>

        <div
          aria-hidden
          className="font-display -mb-6 text-center text-[22vw] leading-[0.8] font-semibold tracking-tight text-cream/6 select-none md:-mb-12 md:text-[19rem]"
        >
          khoofa shopping ⭐
        </div>
      </div>
    </footer>
  );
}
