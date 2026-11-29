import { Suspense } from "react";
import DashboardLoading from "@/app/dashboard/loading";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import SupportCenter from "@/components/dashboard/support-center";
import { DataError, PageIntro } from "@/components/dashboard/dashboard-ui";
import { createClient } from "@/utils/supabase/server";

export default function SupportPage({ searchParams }: { searchParams: Promise<{ subject?: string | string[] }> }) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <SupportPageContent searchParams={searchParams} />
    </Suspense>
  );
}

async function SupportPageContent({ searchParams }: { searchParams: Promise<{ subject?: string | string[] }> }) {
  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [{ data: tickets, error }, params] = await Promise.all([
    supabase.from("support_tickets").select("id,user_id,subject,category,priority,status,created_at,updated_at").eq("user_id", user.id).order("updated_at", { ascending: false }),
    searchParams,
  ]);
  const ticketIds = (tickets ?? []).map((ticket) => ticket.id);
  const messagesResult = ticketIds.length
    ? await supabase.from("ticket_messages").select("id,ticket_id,sender_id,message,attachment_url,sender_role,created_at").in("ticket_id", ticketIds).order("created_at", { ascending: true })
    : { data: [], error: null };
  const initialSubject = Array.isArray(params.subject) ? params.subject[0] : params.subject;

  return (
    <div className="dashboard-stack">
      <PageIntro title="Support" description="Open a support request or continue a conversation with our team." />
      {error && <DataError message="Your support tickets couldn't be loaded." />}
      {messagesResult.error && <DataError message="Ticket messages couldn't be loaded." />}
      {!error && <SupportCenter tickets={tickets ?? []} messages={messagesResult.data ?? []} userId={user.id} initialSubject={initialSubject ?? ""} />}
    </div>
  );
}
