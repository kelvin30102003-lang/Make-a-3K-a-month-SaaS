import { Suspense } from "react";
import DashboardLoading from "@/app/dashboard/loading";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import NotificationsList from "@/components/dashboard/notifications-list";
import { DataError, PageIntro } from "@/components/dashboard/dashboard-ui";
import { createClient } from "@/utils/supabase/server";

export default function NotificationsPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <NotificationsPageContent />
    </Suspense>
  );
}

async function NotificationsPageContent() {
  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: notifications, error } = await supabase.from("notifications")
    .select("id,user_id,title,message,type,link,is_read,created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="dashboard-stack">
      <PageIntro title="Notifications" description="Important updates and activity from your Supacraft account." />
      {error ? <DataError message="Your notifications couldn't be loaded." /> : <NotificationsList initialNotifications={notifications ?? []} userId={user.id} />}
    </div>
  );
}
