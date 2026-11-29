import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { createClient } from "@/utils/supabase/server";

export default function AdminLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <Suspense fallback={<p role="status">Loading admin workspace…</p>}>
      <AdminRequestLayout>{children}</AdminRequestLayout>
    </Suspense>
  );
}

async function AdminRequestLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  await connection();

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: isAdmin, error } = await supabase.rpc("is_admin");
  if (error || !isAdmin) redirect("/dashboard");

  return <section>{children}</section>;
}
