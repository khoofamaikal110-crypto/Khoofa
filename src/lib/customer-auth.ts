import { db } from "@/db";
import { customers, customerSessions } from "@/db/schema";
import { eq, and, gt } from "drizzle-orm";
import { cookies } from "next/headers";
import { randomBytes, scrypt, timingSafeEqual } from "crypto";

const CUSTOMER_SESSION_COOKIE = "khoofa_customer_session";
const SESSION_DURATION_DAYS = 30;

export async function hashPassword(password: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const salt = randomBytes(16).toString("hex");
    scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) reject(err);
      resolve(`${salt}:${derivedKey.toString("hex")}`);
    });
  });
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const [salt, key] = hash.split(":");
    scrypt(password, salt, 64, (err, derivedKey) => {
      if (err) reject(err);
      const keyBuffer = Buffer.from(key, "hex");
      const derivedKeyBuffer = Buffer.from(derivedKey);
      resolve(timingSafeEqual(keyBuffer, derivedKeyBuffer));
    });
  });
}

export function generateSessionToken(): string {
  return randomBytes(32).toString("hex");
}

export async function createCustomerSession(customerId: number): Promise<string> {
  const token = generateSessionToken();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + SESSION_DURATION_DAYS);

  await db.insert(customerSessions).values({
    customerId,
    token,
    expiresAt,
  });

  const cookieStore = await cookies();
  cookieStore.set(CUSTOMER_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_DURATION_DAYS * 24 * 60 * 60,
    path: "/",
  });

  return token;
}

export async function getCustomerFromSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(CUSTOMER_SESSION_COOKIE)?.value;

  if (!token) return null;

  const session = await db
    .select()
    .from(customerSessions)
    .where(
      and(
        eq(customerSessions.token, token),
        gt(customerSessions.expiresAt, new Date())
      )
    )
    .limit(1);

  if (session.length === 0) return null;

  const customer = await db
    .select()
    .from(customers)
    .where(eq(customers.id, session[0].customerId))
    .limit(1);

  return customer.length > 0 ? customer[0] : null;
}

export async function destroyCustomerSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(CUSTOMER_SESSION_COOKIE)?.value;

  if (token) {
    await db.delete(customerSessions).where(eq(customerSessions.token, token));
  }

  cookieStore.delete(CUSTOMER_SESSION_COOKIE);
}
