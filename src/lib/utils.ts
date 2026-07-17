export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

export function formatPrice(centsOrRupees: number) {
  // If value is stored in cents/paisa scale (e.g. 2800 -> 2800 PKR or 28.00 USD converted to PKR approx)
  // We format as Pakistani Rupees (PKR)
  const rupees = Math.round(centsOrRupees > 100000 ? centsOrRupees / 100 : centsOrRupees);
  return `Rs. ${new Intl.NumberFormat("en-PK").format(rupees)}`;
}

export const FREE_SHIPPING_THRESHOLD = 5000; // Rs. 5,000
export const SHIPPING_FLAT = 250; // Rs. 250

export function maskEmail(email: string): string {
  if (!email || !email.includes("@")) return email;
  const [local, domain] = email.split("@");
  if (local.length <= 4) {
    return `${local.slice(0, 1)}***@${domain}`;
  }
  const visible = local.slice(0, local.length - 4);
  return `${visible}****@${domain}`;
}

export function timeAgo(date: string | Date) {
  const d = typeof date === "string" ? new Date(date) : date;
  const days = Math.floor((Date.now() - d.getTime()) / 86400000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  if (months < 12) return months === 1 ? "1 month ago" : `${months} months ago`;
  const years = Math.floor(months / 12);
  return years === 1 ? "1 year ago" : `${years} years ago`;
}

export const PAKISTAN_PROVINCES = [
  "Sindh",
  "Punjab",
  "Balochistan",
  "Khyber Pakhtunkhwa",
  "Islamabad Capital Territory",
  "Gilgit-Baltistan",
  "Azad Jammu & Kashmir",
] as const;
