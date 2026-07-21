"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Bot,
  CheckCircle2,
  ChevronRight,
  Loader2,
  MessageCircle,
  Package,
  Send,
  ShoppingBag,
  Sparkles,
  Truck,
  User,
  X,
} from "lucide-react";
import { OWNER } from "@/components/site-footer";
import { formatPrice } from "@/lib/utils";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
  products?: { slug: string; name: string; priceCents: number; image: string }[];
};

export function LiveChat() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      content:
        "Hi there! 👋 I am your **Khoofa Shopping ⭐ AI Assistant**.\n\nAsk me anything about product quality, specs, or delivery times. You can also place an order directly with me!",
    },
  ]);

  // Order Placement Modal inside Chat
  const [orderModal, setOrderModal] = useState<{
    productSlug: string;
    productName: string;
    priceCents: number;
  } | null>(null);
  const [orderForm, setOrderForm] = useState({
    name: "",
    phone: "03",
    address: "",
    city: "Karachi",
    quantity: 1,
  });
  const [orderSubmitting, setOrderSubmitting] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const WHATSAPP_NUMBER = "923708203561";

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, isOpen]);

  async function handleSend(e: FormEvent) {
    e.preventDefault();
    if (!input.trim() || pending) return;

    const userMsg: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setPending(true);

    try {
      const history = messages.concat(userMsg).map((m) => ({
        role: m.role,
        content: m.content,
      }));

      const res = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content: data.reply || "I'm here to help! What item are you interested in?",
          products: data.products,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: (Date.now() + 1).toString(),
          role: "assistant",
          content:
            "I experienced a brief glitch. Feel free to ask again or reach us directly on WhatsApp!",
        },
      ]);
    } finally {
      setPending(false);
    }
  }

  async function handlePlaceAIOrder(e: FormEvent) {
    e.preventDefault();
    if (!orderModal || orderSubmitting) return;

    setOrderSubmitting(true);
    try {
      const res = await fetch("/api/ai-chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "place_ai_order",
          orderDetails: {
            name: orderForm.name,
            phone: orderForm.phone,
            address: orderForm.address,
            city: orderForm.city,
            productSlug: orderModal.productSlug,
            quantity: orderForm.quantity,
          },
        }),
      });

      const data = await res.json();

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          role: "assistant",
          content: data.reply,
        },
      ]);

      setOrderModal(null);
    } catch {
      alert("Order submission failed. Please try again or order through checkout.");
    } finally {
      setOrderSubmitting(false);
    }
  }

  return (
    <div className="fixed right-5 bottom-5 z-50 sm:right-8 sm:bottom-8">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ duration: 0.2 }}
            className="absolute right-0 bottom-16 mb-2 w-[340px] sm:w-[380px] h-[520px] max-h-[80vh] flex flex-col overflow-hidden rounded-[2.2rem] bg-paper shadow-[0_20px_60px_-12px_rgba(43,33,24,0.35)] ring-1 ring-ink/8"
          >
            {/* Header */}
            <div className="bg-ink p-4.5 text-cream flex items-center justify-between shrink-0">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-clay text-cream shadow-sm">
                  <Bot size={22} />
                </span>
                <div>
                  <h3 className="font-display text-lg font-semibold leading-tight">
                    Khoofa Shopping ⭐ AI Assistant
                  </h3>
                  <span className="flex items-center gap-1.5 text-[11px] text-butter font-bold">
                    <span className="h-2 w-2 rounded-full bg-sage animate-pulse" />
                    Live & Product Ready
                  </span>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                aria-label="Close Assistant"
                className="rounded-full bg-cream/10 p-2 transition-colors hover:bg-cream/20"
              >
                <X size={18} />
              </button>
            </div>

            {/* Direct WhatsApp Bar */}
            <div className="bg-cream-deep/60 px-4 py-2 border-b border-ink/8 flex items-center justify-between text-[11.5px] font-bold shrink-0">
              <span className="text-ink-soft flex items-center gap-1">
                <Truck size={13} className="text-clay" /> Fast Pakistan Shipping
              </span>
              <a
                href={`https://wa.me/${WHATSAPP_NUMBER}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#128C7E] hover:underline flex items-center gap-1"
              >
                WhatsApp Direct <ChevronRight size={12} />
              </a>
            </div>

            {/* Messages Body */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-[13.5px]">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex gap-2.5 ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {m.role === "assistant" && (
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-butter font-display font-bold text-ink text-xs mt-0.5">
                      AI
                    </span>
                  )}

                  <div
                    className={`max-w-[85%] rounded-2xl p-3.5 leading-relaxed shadow-sm ${
                      m.role === "user"
                        ? "bg-clay text-cream font-semibold rounded-br-none"
                        : "bg-cream-deep/90 text-ink rounded-bl-none whitespace-pre-line"
                    }`}
                  >
                    {m.content}

                    {/* Render matching Product Cards if returned */}
                    {m.products && m.products.length > 0 && (
                      <div className="mt-3 space-y-2 pt-2 border-t border-ink/10">
                        {m.products.map((p) => (
                          <div
                            key={p.slug}
                            className="rounded-xl bg-paper p-2.5 border border-ink/8 flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="flex items-center gap-2 min-w-0">
                              <img
                                src={p.image}
                                alt={p.name}
                                className="h-10 w-10 rounded-lg object-cover bg-cream"
                              />
                              <div className="truncate">
                                <span className="font-extrabold block truncate text-ink">
                                  {p.name}
                                </span>
                                <span className="font-bold text-clay">
                                  {formatPrice(p.priceCents)}
                                </span>
                              </div>
                            </div>
                            <button
                              onClick={() =>
                                setOrderModal({
                                  productSlug: p.slug,
                                  productName: p.name,
                                  priceCents: p.priceCents,
                                })
                              }
                              className="shrink-0 rounded-full bg-clay px-3 py-1 font-bold text-cream hover:bg-clay-deep transition-colors text-[11px]"
                            >
                              Order via AI
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {pending && (
                <div className="flex gap-2 items-center text-xs text-ink-soft font-bold">
                  <Loader2 size={14} className="animate-spin text-clay" />
                  Assistant is searching product inventory…
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Quick Suggestions Chips */}
            <div className="px-3 py-1.5 bg-paper border-t border-ink/6 flex gap-1.5 overflow-x-auto text-[11px] font-extrabold text-ink-soft no-scrollbar shrink-0">
              <button
                onClick={() => setInput("What is your delivery timeline?")}
                className="rounded-full bg-cream px-3 py-1 border border-ink/10 hover:border-clay hover:text-clay whitespace-nowrap"
              >
                🚚 Delivery Time?
              </button>
              <button
                onClick={() => setInput("Show me trending bestsellers")}
                className="rounded-full bg-cream px-3 py-1 border border-ink/10 hover:border-clay hover:text-clay whitespace-nowrap"
              >
                ⭐ Popular Products
              </button>
              <button
                onClick={() => setInput("Do you have Cash on Delivery?")}
                className="rounded-full bg-cream px-3 py-1 border border-ink/10 hover:border-clay hover:text-clay whitespace-nowrap"
              >
                💵 Payment Options
              </button>
            </div>

            {/* Input Form */}
            <form onSubmit={handleSend} className="p-3 bg-paper border-t border-ink/8 shrink-0 flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask AI assistant a question..."
                className="h-11 flex-1 rounded-full border border-ink/12 bg-cream px-4 text-[13.5px] font-semibold outline-none focus:border-clay"
              />
              <button
                type="submit"
                disabled={!input.trim() || pending}
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-clay text-cream transition-colors hover:bg-clay-deep disabled:opacity-40"
              >
                <Send size={16} />
              </button>
            </form>

            {/* Interactive In-Chat Order Modal */}
            {orderModal && (
              <div className="absolute inset-0 z-20 bg-ink/70 backdrop-blur-xs flex items-center justify-center p-4">
                <form
                  onSubmit={handlePlaceAIOrder}
                  className="w-full bg-paper rounded-3xl p-5 shadow-lift space-y-3 border border-ink/10 text-left"
                >
                  <div className="flex items-center justify-between border-b border-ink/8 pb-2">
                    <span className="font-display font-semibold text-base text-ink">
                      Quick Order via AI
                    </span>
                    <button
                      type="button"
                      onClick={() => setOrderModal(null)}
                      className="text-ink-soft hover:text-clay"
                    >
                      <X size={18} />
                    </button>
                  </div>

                  <div className="bg-cream p-2.5 rounded-xl text-xs font-bold">
                    <span className="text-clay uppercase block text-[10px]">Item Selected</span>
                    {orderModal.productName} ({formatPrice(orderModal.priceCents)})
                  </div>

                  <div className="space-y-2 text-xs font-bold">
                    <input
                      required
                      placeholder="Full Name *"
                      value={orderForm.name}
                      onChange={(e) => setOrderForm((f) => ({ ...f, name: e.target.value }))}
                      className="h-10 w-full rounded-xl border border-ink/10 bg-cream px-3 outline-none"
                    />
                    <input
                      required
                      placeholder="Phone Number (e.g. 03001234567) *"
                      value={orderForm.phone}
                      onChange={(e) => setOrderForm((f) => ({ ...f, phone: e.target.value }))}
                      className="h-10 w-full rounded-xl border border-ink/10 bg-cream px-3 outline-none"
                    />
                    <input
                      required
                      placeholder="Full Delivery Address *"
                      value={orderForm.address}
                      onChange={(e) => setOrderForm((f) => ({ ...f, address: e.target.value }))}
                      className="h-10 w-full rounded-xl border border-ink/10 bg-cream px-3 outline-none"
                    />
                    <input
                      required
                      placeholder="City (e.g. Karachi, Quetta, Lahore) *"
                      value={orderForm.city}
                      onChange={(e) => setOrderForm((f) => ({ ...f, city: e.target.value }))}
                      className="h-10 w-full rounded-xl border border-ink/10 bg-cream px-3 outline-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={orderSubmitting}
                    className="w-full h-11 bg-clay text-cream rounded-full font-bold text-xs flex items-center justify-center gap-1 hover:bg-clay-deep transition-colors"
                  >
                    {orderSubmitting ? <Loader2 size={16} className="animate-spin" /> : <CheckCircle2 size={16} />}
                    Confirm Cash on Delivery Order
                  </button>
                </form>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group flex h-14 w-14 items-center justify-center rounded-full bg-ink text-cream shadow-lift transition-transform hover:scale-110 active:scale-95 relative"
        aria-label="Open AI Shopping Assistant"
      >
        <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-clay text-[9px] font-extrabold text-cream animate-bounce">
          AI
        </span>
        {isOpen ? (
          <X size={24} />
        ) : (
          <MessageCircle size={26} className="transition-transform group-hover:-rotate-12 text-butter" />
        )}
      </button>
    </div>
  );
}
