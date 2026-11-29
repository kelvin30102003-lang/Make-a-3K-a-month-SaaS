import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import DashboardShell from "@/components/dashboard/dashboard-shell";
import { safeExternalHref } from "@/components/dashboard/dashboard-ui";
import { createClient } from "@/utils/supabase/server";
import DashboardLoading from "@/app/dashboard/loading";

export default function DashboardLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <DashboardRequestLayout>{children}</DashboardRequestLayout>
    </Suspense>
  );
}

async function DashboardRequestLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // Auth and profile data are request-specific. The boundary above lets
  // Next.js stream a loading state while those checks run.
  await connection();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name,avatar_url")
    .eq("id", user.id)
    .maybeSingle();

  return (
    <DashboardShell email={user.email ?? ""} fullName={profile?.full_name ?? null} avatarUrl={safeExternalHref(profile?.avatar_url)}>
      {children}
    </DashboardShell>
  );
}
