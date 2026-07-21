import type { Metadata } from "next";
import Link from "next/link";
import { AtSign, Clock, Mail, MapPin, MessageCircle, Phone, Send, ShieldCheck } from "lucide-react";
import { getSiteSettings } from "@/lib/queries";
import { maskEmail } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Get in touch with Khoofa Shopping ⭐ support. Reach us directly via WhatsApp, email or message form. Fast support for all orders.",
};

export default async function ContactPage() {
  const settings = await getSiteSettings();
  const whatsappNumber = settings.phone || "923708203561";
  const formattedPhone = whatsappNumber.startsWith("92")
    ? `+${whatsappNumber}`
    : whatsappNumber;

  return (
    <div className="mx-auto max-w-5xl px-5 py-12 md:px-8 md:py-16">
      <nav className="flex items-center gap-2 text-xs font-bold text-ink-soft uppercase tracking-wider">
        <Link href="/" className="hover:text-clay">Home</Link>
        <span>/</span>
        <span className="text-ink">Contact Us</span>
      </nav>

      <div className="mt-6 text-center max-w-2xl mx-auto">
        <span className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-paper px-4 py-1.5 text-[12px] font-extrabold tracking-[0.16em] uppercase text-clay shadow-sm">
          <MessageCircle size={14} /> Here to Help
        </span>
        <h1 className="font-display mt-4 text-4xl font-semibold tracking-tight md:text-5xl">
          Get in Touch with Khoofa Shopping ⭐
        </h1>
        <p className="mt-3 text-[16px] text-ink-soft leading-relaxed">
          Have questions about a product, delivery status, or custom dropshipping request? We respond within minutes!
        </p>
      </div>

      <div className="mt-12 grid gap-8 lg:grid-cols-2">
        {/* Contact Info & WhatsApp CTA */}
        <div className="space-y-6">
          <div className="rounded-[2rem] bg-paper p-8 shadow-soft">
            <h2 className="font-display text-2xl font-semibold">Instant Support</h2>
            <p className="mt-2 text-[14.5px] text-ink-soft">
              Click below to chat with us on WhatsApp for live order assistance and product inquiries.
            </p>

            <a
              href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 flex h-14 w-full items-center justify-center gap-3 rounded-full bg-[#25D366] text-white font-extrabold text-[16px] shadow-lift transition-transform duration-300 hover:scale-[1.02] active:scale-95"
            >
              <MessageCircle size={22} fill="currentColor" className="text-white" />
              Chat on WhatsApp ({formattedPhone})
            </a>

            <div className="mt-8 space-y-4 border-t border-ink/8 pt-6 text-[14.5px]">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-cream-deep text-clay">
                  <AtSign size={18} />
                </span>
                <div>
                  <span className="block text-xs font-bold text-ink-soft uppercase tracking-wider">Email Us</span>
                  <a href={`mailto:${settings.ownerEmail}`} className="font-bold text-ink hover:text-clay">
                    {maskEmail(settings.ownerEmail)}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-cream-deep text-clay">
                  <MapPin size={18} />
                </span>
                <div>
                  <span className="block text-xs font-bold text-ink-soft uppercase tracking-wider">Location</span>
                  <span className="font-bold text-ink">{settings.location}</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-cream-deep text-clay">
                  <Clock size={18} />
                </span>
                <div>
                  <span className="block text-xs font-bold text-ink-soft uppercase tracking-wider">Support Hours</span>
                  <span className="font-bold text-ink">Mon – Sat, 9:00 AM – 10:00 PM</span>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-[2rem] bg-clay p-6 text-cream shadow-soft flex items-center gap-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-cream/15 text-butter">
              <ShieldCheck size={26} />
            </span>
            <div>
              <p className="font-display text-lg font-semibold">Buyer Protection Guaranteed</p>
              <p className="text-[13.5px] text-cream/85">
                Full refund or replacement on damaged items or late deliveries.
              </p>
            </div>
          </div>
        </div>

        {/* Email Contact Form */}
        <div className="rounded-[2rem] bg-paper p-8 shadow-soft">
          <h2 className="font-display text-2xl font-semibold">Send a Direct Message</h2>
          <form className="mt-6 space-y-4">
            <div>
              <label className="block text-xs font-extrabold text-ink-soft uppercase mb-1.5">
                Your Name
              </label>
              <input
                type="text"
                required
                placeholder="Full Name"
                className="h-13 w-full rounded-2xl border border-ink/10 bg-cream px-4 text-[14.5px] font-semibold outline-none focus:border-clay/60"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-ink-soft uppercase mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                required
                placeholder="you@example.com"
                className="h-13 w-full rounded-2xl border border-ink/10 bg-cream px-4 text-[14.5px] font-semibold outline-none focus:border-clay/60"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-ink-soft uppercase mb-1.5">
                Order Number (Optional)
              </label>
              <input
                type="text"
                placeholder="e.g. #ORD-1092"
                className="h-13 w-full rounded-2xl border border-ink/10 bg-cream px-4 text-[14.5px] font-semibold outline-none focus:border-clay/60"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-ink-soft uppercase mb-1.5">
                Message
              </label>
              <textarea
                required
                rows={4}
                placeholder="How can we help you?"
                className="w-full resize-none rounded-2xl border border-ink/10 bg-cream p-4 text-[14.5px] font-semibold outline-none focus:border-clay/60"
              />
            </div>

            <button
              type="submit"
              className="group flex h-14 w-full items-center justify-center gap-2 rounded-full bg-clay text-[16px] font-bold text-cream shadow-soft transition-all duration-300 hover:bg-clay-deep"
            >
              <Send size={18} />
              Submit Inquiry
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
