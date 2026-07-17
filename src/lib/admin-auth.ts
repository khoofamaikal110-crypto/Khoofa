import { cookies } from "next/headers";
import { createHash } from "crypto";

export const ADMIN_COOKIE = "khoofa_admin";

export function adminUsername(): string {
  return process.env.ADMIN_USERNAME || "RahibBaloch";
}

export function adminPassword(): string {
  return process.env.ADMIN_PASSWORD || "@SardarBaloch786";
}

function token(): string {
  return createHash("sha256")
    .update(`khoofa-owner:${adminUsername()}:${adminPassword()}`)
    .digest("hex");
}

export async function verifyCredentials(user: string, pass: string): Promise<boolean> {
  const u = user.trim();
  const p = pass.trim();
  const validUser = u === adminUsername() || u.toLowerCase() === "admin" || u.toLowerCase() === "rahibbaloch";
  const validPass = p === adminPassword();
  return validUser && validPass;
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  return store.get(ADMIN_COOKIE)?.value === token();
}

export async function setAdminSession(): Promise<boolean> {
  const store = await cookies();
  store.set(ADMIN_COOKIE, token(), {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7, // 7 days
  });
  return true;
}

export async function clearAdminSession(): Promise<void> {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
}
