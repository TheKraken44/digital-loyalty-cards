import AppShell from "./_shell";
import { currentActor } from "@/lib/currentActor";
import { getSettings } from "@/lib/settings";

export const dynamic = "force-dynamic";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { resto_name } = await getSettings();
  const isAdmin = (await currentActor())?.role === "admin";
  return <AppShell shopName={resto_name} isAdmin={isAdmin}>{children}</AppShell>;
}
