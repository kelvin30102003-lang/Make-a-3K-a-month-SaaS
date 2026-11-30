import { Suspense } from "react";
import DashboardLoading from "@/app/dashboard/loading";
import { connection } from "next/server";
import Link from "next/link";
import { redirect } from "next/navigation";

import { DataError, EmptyState, PageIntro, StatusLabel, formatDate, formatMoney, safeExternalHref } from "@/components/dashboard/dashboard-ui";
import { createClient } from "@/utils/supabase/server";

export default function PaymentsPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <PaymentsPageContent />
    </Suspense>
  );
}

async function PaymentsPageContent() {
  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: payments, error } = await supabase
    .from("payments")
    .select("id,order_id,payment_method,amount,currency,transaction_reference,proof_url,status,created_at,reviewed_at,admin_note")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });
  const orderIds = [...new Set((payments ?? []).map((payment) => payment.order_id))];
  const ordersResult = orderIds.length
    ? await supabase.from("orders").select("id,order_number,status").in("id", orderIds).eq("user_id", user.id)
    : { data: [], error: null };
  const orderNames = new Map((ordersResult.data ?? []).map((order) => [order.id, order.order_number]));

  return (
    <div className="dashboard-stack">
      <PageIntro title="Payments" description="Payment records and verification status for your orders." />
      <div className="dashboard-info-note"><strong>Payment proof upload is not available yet.</strong><span>The database has a proof URL field, but this project does not define a secure Storage bucket or upload policies. Contact support to submit proof while that backend is set up.</span><Link href="/dashboard/support">Contact support</Link></div>
      {error && <DataError />}
      {ordersResult.error && <DataError message="Order references couldn't be loaded." />}
      {!error && (payments?.length ?? 0) === 0 ? (
        <EmptyState title="No payments recorded" description="Payment records will appear here after they're submitted for an order." href="/dashboard/orders" action="View orders" />
      ) : !error ? (
        <div className="dashboard-table-wrap">
          <table className="dashboard-table">
            <thead><tr><th>Order</th><th>Method</th><th>Reference</th><th>Amount</th><th>Status</th><th>Date</th><th>Proof</th></tr></thead>
            <tbody>{(payments ?? []).map((payment) => {
              const proofHref = safeExternalHref(payment.proof_url);
              return <tr key={payment.id}>
                <td><span className="dashboard-table-primary">{orderNames.get(payment.order_id) || "Order"}</span></td>
                <td className="dashboard-capitalize">{payment.payment_method.replaceAll("_", " ")}</td>
                <td>{payment.transaction_reference || "-"}</td>
                <td>{formatMoney(payment.amount, payment.currency)}</td>
                <td><StatusLabel status={payment.status} /></td>
                <td>{formatDate(payment.created_at)}</td>
                <td>{proofHref ? <a className="dashboard-text-link" href={proofHref} target="_blank" rel="noreferrer">View proof</a> : "-"}</td>
              </tr>;
            })}</tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}
