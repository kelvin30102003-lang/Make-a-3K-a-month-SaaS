import { Suspense } from "react";
import { AdminFlash, AdminPageIntro, AdminPanel, AdminPagination, AdminRouteLoading, AdminStatus, formatAdminDate, formatAdminMoney } from "@/components/admin/admin-ui";
import { createClient } from "@/utils/supabase/server";
import { connection } from "next/server";

export default function TransactionsPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  return <Suspense fallback={<AdminRouteLoading title="transactions" />}><TransactionsData searchParams={searchParams} /></Suspense>;
}

async function TransactionsData({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  await connection();
  const params = await searchParams;
  const supabase = await createClient();
  const { data, error } = await supabase.from("seller_transactions").select("id,seller_id,order_id,order_item_id,payout_id,transaction_type,amount,currency,description,created_at").order("created_at", { ascending: false }).limit(200);
  const sellerIds = [...new Set((data || []).map((item) => item.seller_id))];
  const { data: profiles } = sellerIds.length ? await supabase.from("profiles").select("id,full_name").in("id", sellerIds) : { data: [] };
  const names = new Map((profiles || []).map((profile) => [profile.id, profile.full_name || "Developer account"]));
  const query = params.q?.trim().toLowerCase();
  const rows = (data || []).filter((item) => !query || [item.description, item.transaction_type, item.id, item.order_id, names.get(item.seller_id)].some((value) => value?.toLowerCase().includes(query)));
  const page = Math.max(1, Number.parseInt(params.page || "1", 10) || 1);
  const pageSize = 25;
  const pages = Math.max(1, Math.ceil(rows.length / pageSize));
  const visibleRows = rows.slice((page - 1) * pageSize, page * pageSize);
  return <><AdminPageIntro eyebrow="Finance" title="Transactions" description="Seller ledger entries for sale credits, payouts, refunds, and adjustments." /><AdminFlash error={error ? "Seller transactions could not be loaded." : undefined} /><AdminPanel title="Seller ledger" description={`${rows.length} matching entries in the latest 200 loaded`}><form className="admin-toolbar" method="get"><input name="q" defaultValue={params.q || ""} placeholder="Search seller, type, or reference" aria-label="Search transactions" /><button type="submit" className="admin-button">Search</button></form><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Developer</th><th>Type</th><th>Amount</th><th>Description</th><th>Reference</th><th>Date</th><th>Direction</th></tr></thead><tbody>{visibleRows.map((item) => <tr key={item.id}><td>{names.get(item.seller_id) || "Developer account"}</td><td>{item.transaction_type}</td><td><strong>{formatAdminMoney(item.amount, item.currency)}</strong></td><td>{item.description || "—"}</td><td>{item.order_id ? `Order ${item.order_id.slice(0, 8)}` : item.payout_id ? `Payout ${item.payout_id.slice(0, 8)}` : item.id.slice(0, 8)}</td><td>{formatAdminDate(item.created_at)}</td><td><AdminStatus value={Number(item.amount) >= 0 ? "credit" : "debit"} /></td></tr>)}{!error && !rows.length && <tr><td className="admin-table-empty" colSpan={7}>No seller ledger entries found.</td></tr>}</tbody></table></div><AdminPagination page={page} pages={pages} hrefForPage={(nextPage) => `/admin/transactions?page=${nextPage}&q=${encodeURIComponent(params.q || "")}`} /></AdminPanel></>;
}
