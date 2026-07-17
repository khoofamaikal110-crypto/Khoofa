import type { Metadata } from "next";
import { isAdmin } from "@/lib/admin-auth";
import { getAdminBootstrap } from "@/lib/queries";
import { AdminLogin } from "@/components/admin-login";
import { AdminClient } from "@/components/admin-client";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Owner Control Panel",
  robots: { index: false },
};

export default async function AdminPage() {
  if (!(await isAdmin())) return <AdminLogin />;
  const data = await getAdminBootstrap();
  return <AdminClient initial={data} />;
}
