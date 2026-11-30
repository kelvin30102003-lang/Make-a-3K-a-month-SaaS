import { Suspense } from "react";
import Link from "next/link";
import { AdminFlash, AdminPageIntro, AdminPanel, AdminRouteLoading, AdminStatus, formatAdminDate, formatAdminMoney } from "@/components/admin/admin-ui";
import { createClient } from "@/utils/supabase/server";
import { connection } from "next/server";

export default function OrdersPage({ searchParams }: { searchParams: Promise<{ q?: string; order?: string; status?: string; page?: string }> }) {
  return <Suspense fallback={<AdminRouteLoading title="orders" />}><OrdersData searchParams={searchParams} /></Suspense>;
}

async function OrdersData({ searchParams }: { searchParams: Promise<{ q?: string; order?: string; status?: string; page?: string }> }) {
  await connection();
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const status = params.status?.trim() || "";
  const page = Math.max(1, Number.parseInt(params.page || "1", 10) || 1);
  const pageSize = 25;
  const supabase = await createClient();
  let request = supabase.from("orders").select("id,order_number,user_id,status,total,currency,created_at", { count: "exact" }).order("created_at", { ascending: false }).range((page - 1) * pageSize, page * pageSize - 1);
  if (q) request = request.ilike("order_number", `%${q}%`);
  if (status) request = request.eq("status", status);
  const { data, error, count } = await request;
  const userIds = [...new Set((data || []).map((order) => order.user_id))];
  const [{ data: profiles }, { data: items }] = await Promise.all([
    userIds.length ? supabase.from("profiles").select("id,full_name").in("id", userIds) : Promise.resolve({ data: [] }),
    params.order ? supabase.from("order_items").select("id,order_id,product_name,quantity,total_price").eq("order_id", params.order) : Promise.resolve({ data: [] }),
  ]);
  const orderIdsForPayments = [...new Set([...(data || []).map((order) => order.id), ...(params.order ? [params.order] : [])])];
  const { data: payments } = orderIdsForPayments.length ? await supabase.from("payments").select("order_id,status,created_at").in("order_id", orderIdsForPayments).order("created_at", { ascending: false }) : { data: [] };
  const paymentStatuses = new Map<string, string>();
  for (const payment of payments || []) if (!paymentStatuses.has(payment.order_id)) paymentStatuses.set(payment.order_id, payment.status);
  const names = new Map((profiles || []).map((profile) => [profile.id, profile.full_name || "Marketplace account"]));
  const selected = params.order ? await supabase.from("orders").select("id,order_number,user_id,status,total,currency,created_at").eq("id", params.order).maybeSingle() : { data: null };
  const total = count || 0;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const selectedOrder = selected.data;
  const queryString = (nextPage: number) => `?page=${nextPage}${q ? `&q=${encodeURIComponent(q)}` : ""}${status ? `&status=${encodeURIComponent(status)}` : ""}`;
  return <><AdminPageIntro eyebrow="Order operations" title="Orders" description="Search, filter, and review marketplace order records." /><AdminFlash error={error ? "Orders could not be loaded." : undefined} />{selectedOrder && <AdminPanel title={`Order #${selectedOrder.order_number}`} description={`${names.get(selectedOrder.user_id) || "Marketplace account"} · ${formatAdminDate(selectedOrder.created_at)}`}><p className="admin-order-payment-status">Payment status <AdminStatus value={paymentStatuses.get(selectedOrder.id) || "not submitted"} /></p><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Item</th><th>Quantity</th><th>Total</th></tr></thead><tbody>{items?.map((item) => <tr key={item.id}><td>{item.product_name}</td><td>{item.quantity}</td><td>{formatAdminMoney(item.total_price, selectedOrder.currency)}</td></tr>)}{!items?.length && <tr><td className="admin-table-empty" colSpan={3}>No order items available.</td></tr>}</tbody></table></div></AdminPanel>}<AdminPanel title="All orders" description={`${total} matching orders`}><form className="admin-toolbar" method="get"><input name="q" defaultValue={q} placeholder="Search order number" aria-label="Search order number" /><select name="status" defaultValue={status} aria-label="Filter by order status"><option value="">All statuses</option><option value="pending">Pending</option><option value="awaiting_payment">Awaiting payment</option><option value="paid">Paid</option><option value="processing">Processing</option><option value="completed">Completed</option><option value="cancelled">Cancelled</option></select><button className="admin-button" type="submit">Apply filters</button></form><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order number</th><th>Customer</th><th>Total</th><th>Payment</th><th>Order status</th><th>Created</th><th>Details</th></tr></thead><tbody>{data?.map((order) => <tr key={order.id}><td><strong>#{order.order_number}</strong></td><td>{names.get(order.user_id) || "Marketplace account"}</td><td>{formatAdminMoney(order.total, order.currency)}</td><td><AdminStatus value={paymentStatuses.get(order.id) || "not submitted"} /></td><td><AdminStatus value={order.status} /></td><td>{formatAdminDate(order.created_at)}</td><td><Link href={`/admin/orders?order=${order.id}${q ? `&q=${encodeURIComponent(q)}` : ""}`}>View items</Link></td></tr>)}{!error && !data?.length && <tr><td className="admin-table-empty" colSpan={7}>No orders found.</td></tr>}</tbody></table></div><div className="admin-pagination"><span>Page {page} of {pages}</span><div>{page > 1 && <Link className="admin-button" href={queryString(page - 1)}>Previous</Link>}{page < pages && <Link className="admin-button" href={queryString(page + 1)}>Next</Link>}</div></div></AdminPanel></>;
}
