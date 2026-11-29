import { Suspense } from "react";
import DashboardLoading from "@/app/dashboard/loading";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import SettingsForm from "@/components/dashboard/settings-form";
import { DataError, PageIntro } from "@/components/dashboard/dashboard-ui";
import { createClient } from "@/utils/supabase/server";

export default function SettingsPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <SettingsPageContent />
    </Suspense>
  );
}

async function SettingsPageContent() {
  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: profile, error } = await supabase.from("profiles").select("full_name,phone,avatar_url").eq("id", user.id).maybeSingle();

  return (
    <div className="dashboard-stack">
      <PageIntro title="Settings" description="Manage the profile and sign-in details for your Supacraft account." />
      {error ? <DataError message="Your profile couldn't be loaded." /> : <SettingsForm userId={user.id} email={user.email ?? ""} fullName={profile?.full_name ?? ""} phone={profile?.phone ?? ""} avatarUrl={profile?.avatar_url ?? null} />}
    </div>
  );
}
