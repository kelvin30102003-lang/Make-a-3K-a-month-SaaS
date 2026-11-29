import { Suspense } from "react";
import DashboardLoading from "@/app/dashboard/loading";
import { connection } from "next/server";
import { redirect } from "next/navigation";

import { DataError, EmptyState, PageIntro, StatusLabel, formatDate, formatMoney } from "@/components/dashboard/dashboard-ui";
import { createClient } from "@/utils/supabase/server";

export default function InvoicesPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <InvoicesPageContent />
    </Suspense>
  );
}

async function InvoicesPageContent() {
  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: invoices, error } = await supabase
    .from("invoices")
    .select("id,invoice_number,order_id,amount,currency,status,due_date,paid_at,created_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  return (
    <div className="dashboard-stack">
      <PageIntro title="Invoices" description="Invoices and due dates associated with your account." />
      {error && <DataError />}
      {!error && (invoices?.length ?? 0) === 0 ? <EmptyState title="No invoices yet" description="Invoices issued to your account will appear here." /> : !error ? (
        <div className="dashboard-table-wrap"><table className="dashboard-table">
          <thead><tr><th>Invoice</th><th>Issued</th><th>Due date</th><th>Amount</th><th>Status</th></tr></thead>
          <tbody>{(invoices ?? []).map((invoice) => <tr key={invoice.id}>
            <td><span className="dashboard-table-primary">{invoice.invoice_number}</span></td>
            <td>{formatDate(invoice.created_at)}</td>
            <td>{formatDate(invoice.due_date)}</td>
            <td>{formatMoney(invoice.amount, invoice.currency)}</td>
            <td><StatusLabel status={invoice.status} /></td>
          </tr>)}</tbody>
        </table></div>
      ) : null}
    </div>
  );
}
