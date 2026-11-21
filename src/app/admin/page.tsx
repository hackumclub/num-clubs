import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AdminDashboard from "@/components/admin/AdminDashboard";
import { requireAuthContext } from "@/lib/auth/access";
import { getClubsByIds, getLookups, listEvents } from "@/lib/clubs/queries";

export const metadata: Metadata = { title: "Системийн админ", robots: { index: false } };

export default async function AdminPage() {
  const { access } = await requireAuthContext();
  if (access.systemRole !== "super_admin") redirect("/profile");
  const [clubs, lookups, events] = await Promise.all([getClubsByIds("all"), getLookups(), listEvents()]);
  return <AdminDashboard clubs={clubs} lookups={lookups} eventCount={events.length} />;
}
