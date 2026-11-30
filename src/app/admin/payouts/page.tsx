import { Suspense } from "react";
import AdminAction from "@/components/admin/admin-action";
import { AdminFlash, AdminPageIntro, AdminPanel, AdminPagination, AdminRouteLoading, AdminStatus, formatAdminDate, formatAdminMoney } from "@/components/admin/admin-ui";
import { reviewPayout } from "@/app/admin/actions";
import { createClient } from "@/utils/supabase/server";
import { connection } from "next/server";

export default function PayoutsPage({ searchParams }: { searchParams: Promise<{ updated?: string; error?: string; q?: string; status?: string; page?: string }> }) {
  return <Suspense fallback={<AdminRouteLoading title="payouts" />}><PayoutsData searchParams={searchParams} /></Suspense>;
}

async function PayoutsData({ searchParams }: { searchParams: Promise<{ updated?: string; error?: string; q?: string; status?: string; page?: string }> }) {
  await connection();
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const status = params.status || "all";
  const page = Math.max(1, Number.parseInt(params.page || "1", 10) || 1);
  const pageSize = 25;
  const supabase = await createClient();
  let matchingSellerIds: string[] | null = null;
  if (q) {
    const [{ data: profileMatches }, { data: developerMatches }] = await Promise.all([
      supabase.from("profiles").select("id").ilike("full_name", `%${q}%`).limit(100),
      supabase.from("developer_profiles").select("user_id").ilike("display_name", `%${q}%`).limit(100),
    ]);
    matchingSellerIds = [...new Set([...(profileMatches || []).map((item) => item.id), ...(developerMatches || []).map((item) => item.user_id)])];
  }
  let request = supabase.from("seller_payouts").select("id,seller_id,amount,currency,payout_method,payout_account_name,payout_account_reference,status,requested_at,admin_note", { count: "exact" }).order("requested_at", { ascending: false });
  if (["pending", "approved", "paid", "rejected"].includes(status)) request = request.eq("status", status);
  if (matchingSellerIds) request = request.in("seller_id", matchingSellerIds);
  const { data, error, count } = matchingSellerIds?.length === 0
    ? { data: [], error: null, count: 0 }
    : await request.range((page - 1) * pageSize, page * pageSize - 1);
  const pages = Math.max(1, Math.ceil((count || 0) / pageSize));
  const ids = [...new Set((data || []).map((item) => item.seller_id))];
  const [{ data: profiles }, { data: developers }] = await Promise.all([
    ids.length ? supabase.from("profiles").select("id,full_name,phone").in("id", ids) : Promise.resolve({ data: [] }),
    ids.length ? supabase.from("developer_profiles").select("user_id,display_name").in("user_id", ids) : Promise.resolve({ data: [] }),
  ]);
  const names = new Map((profiles || []).map((profile) => [profile.id, profile.full_name || "Developer account"]));
  const displayNames = new Map((developers || []).map((developer) => [developer.user_id, developer.display_name]));
  return <><AdminPageIntro eyebrow="Seller operations" title="Seller payouts" description="Review payout requests and track approved payments to developers." /><AdminFlash updated={params.updated} error={params.error || (error ? "Payout requests could not be loaded." : undefined)} /><AdminPanel title="Payout requests" description={`${count ?? data?.length ?? 0} requests · ${data?.filter((item) => item.status === "pending").length || 0} pending on this page`}><form className="admin-toolbar" method="get"><input name="q" defaultValue={q} placeholder="Search developer name" aria-label="Search developer name" /><select name="status" defaultValue={status} aria-label="Filter payout status"><option value="all">All statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="paid">Paid</option><option value="rejected">Rejected</option></select><button className="admin-button" type="submit">Apply filters</button></form><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Developer</th><th>Requested amount</th><th>Method</th><th>Account details</th><th>Requested</th><th>Status</th><th>Admin note</th><th>Actions</th></tr></thead><tbody>{data?.map((payout) => <tr key={payout.id}><td>{displayNames.get(payout.seller_id) || names.get(payout.seller_id) || "Developer account"}<small>{names.get(payout.seller_id)}</small></td><td><strong>{formatAdminMoney(payout.amount, payout.currency)}</strong></td><td>{payout.payout_method}</td><td>{payout.payout_account_name || "—"}<small>{payout.payout_account_reference || ""}</small></td><td>{formatAdminDate(payout.requested_at)}</td><td><AdminStatus value={payout.status} /></td><td>{payout.admin_note || "—"}</td><td><div className="admin-inline-actions">{payout.status === "pending" && <><AdminAction action={reviewPayout} id={payout.id} operation="approve" expected="pending" label="Approve" confirm="Approve this payout request?" variant="primary" /><AdminAction action={reviewPayout} id={payout.id} operation="reject" expected="pending" label="Reject" confirm="Reject this payout? Enter an admin note." fieldName="note" fieldRequired placeholder="Note (8+ chars)" variant="danger" /></>}{payout.status === "approved" && <AdminAction action={reviewPayout} id={payout.id} operation="paid" expected="approved" label="Mark paid" confirm="Confirm that this payout has been sent to the seller?" fieldName="note" placeholder="Optional note" variant="primary" />}</div></td></tr>)}{!error && !data?.length && <tr><td className="admin-table-empty" colSpan={8}>No payout requests match these filters.</td></tr>}</tbody></table></div><AdminPagination page={page} pages={pages} hrefForPage={(nextPage) => `/admin/payouts?page=${nextPage}&q=${encodeURIComponent(q)}&status=${encodeURIComponent(status)}`} /></AdminPanel></>;
}
