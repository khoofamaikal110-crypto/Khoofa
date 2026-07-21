import { getCustomerFromSession } from "@/lib/customer-auth";
import { redirect } from "next/navigation";
import { CustomerDashboard } from "@/components/customer-dashboard";

export default async function AccountPage() {
  const customer = await getCustomerFromSession();

  if (!customer) {
    redirect("/");
  }

  return <CustomerDashboard />;
}
