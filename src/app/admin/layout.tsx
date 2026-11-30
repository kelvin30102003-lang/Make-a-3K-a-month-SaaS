import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import AdminShell from "@/components/admin/admin-shell";
import { createClient } from "@/utils/supabase/server";
import "./admin.css";

export const instant = false;

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <Suspense fallback={<div className="admin-loading">Loading admin workspace…</div>}><AdminRequestLayout>{children}</AdminRequestLayout></Suspense>;
}

async function AdminRequestLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: isAdmin, error } = await supabase.rpc("is_admin");
  if (error || !isAdmin) redirect("/dashboard");

  const [{ data: profile }, { data: notifications }, { count: pendingPaymentsCount }] = await Promise.all([
    supabase.from("profiles").select("full_name,avatar_url").eq("id", user.id).maybeSingle(),
    supabase.from("notifications").select("id,title,message,link,is_read,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(6),
    supabase.from("payments").select("id", { count: "exact", head: true }).eq("status", "pending"),
  ]);
  const name = profile?.full_name?.trim() || user.user_metadata?.full_name || user.email?.split("@")[0] || "Admin";

  return <AdminShell email={user.email || ""} name={name} avatarUrl={profile?.avatar_url || user.user_metadata?.avatar_url || null} notifications={notifications || []} pendingPayments={pendingPaymentsCount || 0}>{children}</AdminShell>;
}
