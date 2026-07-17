import { NextResponse } from "next/server";
import {
  clearAdminSession,
  setAdminSession,
  verifyCredentials,
} from "@/lib/admin-auth";

export async function POST(req: Request) {
  const data = await req.json().catch(() => ({}));
  const username = typeof data?.username === "string" ? data.username : "";
  const password = typeof data?.password === "string" ? data.password : "";

  const isValid = await verifyCredentials(username, password);

  if (!isValid) {
    return NextResponse.json(
      { error: "Invalid username or password. Access restricted to Owner." },
      { status: 401 }
    );
  }

  await setAdminSession();
  return NextResponse.json({ ok: true });
}

export async function DELETE() {
  await clearAdminSession();
  return NextResponse.json({ ok: true });
}
