import { Suspense } from "react";
import AdminAction from "@/components/admin/admin-action";
import { AdminFlash, AdminPageIntro, AdminPanel, AdminPagination, AdminRouteLoading, AdminStatus, formatAdminDate, formatAdminMoney } from "@/components/admin/admin-ui";
import { reviewPayment } from "@/app/admin/actions";
import { createClient } from "@/utils/supabase/server";
import { safeExternalHref } from "@/components/dashboard/dashboard-ui";
import { connection } from "next/server";

export default function PaymentsPage({ searchParams }: { searchParams: Promise<{ updated?: string; error?: string; q?: string; status?: string; page?: string }> }) {
  return <Suspense fallback={<AdminRouteLoading title="payments" />}><PaymentsData searchParams={searchParams} /></Suspense>;
}

async function PaymentsData({ searchParams }: { searchParams: Promise<{ updated?: string; error?: string; q?: string; status?: string; page?: string }> }) {
  await connection();
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const status = params.status || "all";
  const page = Math.max(1, Number.parseInt(params.page || "1", 10) || 1);
  const pageSize = 25;
  const supabase = await createClient();
  let request = supabase.from("payments").select("id,order_id,user_id,amount,currency,payment_method,transaction_reference,proof_url,status,admin_note,created_at", { count: "exact" }).order("created_at", { ascending: false });
  if (q) request = request.ilike("transaction_reference", `%${q}%`);
  if (["pending", "approved", "rejected"].includes(status)) request = request.eq("status", status);
  const { data, error, count } = await request.range((page - 1) * pageSize, page * pageSize - 1);
  const pages = Math.max(1, Math.ceil((count || 0) / pageSize));
  const ids = [...new Set((data || []).map((item) => item.user_id))];
  const orderIds = [...new Set((data || []).map((item) => item.order_id))];
  const [{ data: profiles }, { data: orders }] = await Promise.all([
    ids.length ? supabase.from("profiles").select("id,full_name,phone").in("id", ids) : Promise.resolve({ data: [] }),
    orderIds.length ? supabase.from("orders").select("id,order_number").in("id", orderIds) : Promise.resolve({ data: [] }),
  ]);
  const names = new Map((profiles || []).map((profile) => [profile.id, profile]));
  const orderNumbers = new Map((orders || []).map((order) => [order.id, order.order_number]));
  return <><AdminPageIntro eyebrow="Order operations" title="Payments" description="Review customer payment submissions and track verification outcomes." /><AdminFlash updated={params.updated} error={params.error || (error ? "Payments could not be loaded." : undefined)} /><AdminPanel title="Payment verification" description={`${count ?? data?.length ?? 0} payments · ${data?.filter((item) => item.status === "pending").length || 0} pending on this page`}><form className="admin-toolbar" method="get"><input name="q" defaultValue={q} placeholder="Search transaction reference" aria-label="Search transaction reference" /><select name="status" defaultValue={status} aria-label="Filter payment status"><option value="all">All statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option></select><button className="admin-button" type="submit">Apply filters</button></form><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Customer</th><th>Order</th><th>Method</th><th>Reference</th><th>Amount</th><th>Proof</th><th>Submitted</th><th>Status</th><th>Actions</th></tr></thead><tbody>{data?.map((payment) => { const proof = safeExternalHref(payment.proof_url); return <tr key={payment.id}><td>{names.get(payment.user_id)?.full_name || "Marketplace account"}{names.get(payment.user_id)?.phone && <small>{names.get(payment.user_id)?.phone}</small>}</td><td>#{orderNumbers.get(payment.order_id) || payment.order_id.slice(0, 8)}</td><td>{payment.payment_method}</td><td>{payment.transaction_reference || "—"}</td><td><strong>{formatAdminMoney(payment.amount, payment.currency)}</strong></td><td>{proof ? <a href={proof} target="_blank" rel="noreferrer">Preview slip ↗</a> : "Not attached"}</td><td>{formatAdminDate(payment.created_at)}</td><td><AdminStatus value={payment.status} />{payment.admin_note && <small>{payment.admin_note}</small>}</td><td>{payment.status === "pending" && <div className="admin-inline-actions"><AdminAction action={reviewPayment} id={payment.id} operation="approve" label="Approve" confirm="Approve this submitted payment?" variant="primary" /><AdminAction action={reviewPayment} id={payment.id} operation="reject" label="Reject" confirm="Reject this payment? Enter a reason." fieldName="reason" fieldRequired placeholder="Reason (8+ chars)" variant="danger" /></div>}</td></tr>; })}{!error && !data?.length && <tr><td className="admin-table-empty" colSpan={9}>No payment submissions yet.</td></tr>}</tbody></table></div><AdminPagination page={page} pages={pages} hrefForPage={(nextPage) => `/admin/payments?page=${nextPage}&q=${encodeURIComponent(q)}&status=${encodeURIComponent(status)}`} /></AdminPanel></>;
}
