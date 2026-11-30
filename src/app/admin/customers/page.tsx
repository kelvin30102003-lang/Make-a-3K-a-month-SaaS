import { Suspense } from "react";
import { AdminFlash, AdminPageIntro, AdminPanel, AdminPagination, AdminStatus, formatAdminDate } from "@/components/admin/admin-ui";
import { AdminRouteLoading } from "@/components/admin/admin-ui";
import { createClient } from "@/utils/supabase/server";
import { connection } from "next/server";

export default function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string; customer?: string; page?: string }> }) {
  return <Suspense fallback={<AdminRouteLoading title="customers" />}><CustomersData searchParams={searchParams} /></Suspense>;
}

async function CustomersData({ searchParams }: { searchParams: Promise<{ q?: string; customer?: string; page?: string }> }) {
  await connection();
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const page = Math.max(1, Number.parseInt(params.page || "1", 10) || 1);
  const pageSize = 25;
  const supabase = await createClient();
  let request = supabase.from("profiles").select("id,full_name,phone,role,created_at", { count: "exact" }).eq("role", "customer").order("created_at", { ascending: false }).range((page - 1) * pageSize, page * pageSize - 1);
  if (q) request = request.ilike("full_name", `%${q}%`);
  const { data, error, count } = await request;
  const pages = Math.max(1, Math.ceil((count || 0) / pageSize));
  const customerIds = (data || []).map((item) => item.id);
  const { data: orders } = customerIds.length ? await supabase.from("orders").select("id,user_id").in("user_id", customerIds) : { data: [] };
  const orderCounts = new Map<string, number>();
  for (const order of orders || []) orderCounts.set(order.user_id, (orderCounts.get(order.user_id) || 0) + 1);
  const selected = data?.find((customer) => customer.id === params.customer);
  const history = selected ? await supabase.from("orders").select("id,order_number,status,total,currency,created_at").eq("user_id", selected.id).order("created_at", { ascending: false }).limit(50) : { data: [], error: null };
  return <><AdminPageIntro eyebrow="Marketplace accounts" title="Customers" description="Customer profiles and their marketplace activity." /><AdminFlash error={error ? "Customer profiles could not be loaded." : history.error ? "Customer order history could not be loaded." : undefined} />{selected && <AdminPanel title={selected.full_name || "Customer profile"} description={`Customer ID ${selected.id} · joined ${formatAdminDate(selected.created_at)}`}><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Total</th><th>Status</th><th>Date</th></tr></thead><tbody>{history.data?.map((order) => <tr key={order.id}><td>{order.order_number}</td><td>{order.total} {order.currency}</td><td><AdminStatus value={order.status} /></td><td>{formatAdminDate(order.created_at)}</td></tr>)}{!history.data?.length && <tr><td className="admin-table-empty" colSpan={4}>This customer has no order history.</td></tr>}</tbody></table></div></AdminPanel>}<AdminPanel title="Customer directory" description={`${count ?? data?.length ?? 0} matching customer accounts`}><form className="admin-toolbar" method="get"><input name="q" defaultValue={q} placeholder="Search customer name" aria-label="Search customer name" /><button className="admin-button" type="submit">Search</button></form><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Customer</th><th>Phone</th><th>Orders</th><th>Role</th><th>Joined</th><th>Profile</th></tr></thead><tbody>{data?.map((customer) => <tr key={customer.id}><td><strong>{customer.full_name || "Unnamed customer"}</strong><small>{customer.id}</small></td><td>{customer.phone || "—"}</td><td>{orderCounts.get(customer.id) || 0}</td><td><AdminStatus value={customer.role} /></td><td>{formatAdminDate(customer.created_at)}</td><td><a href={`/admin/customers?customer=${customer.id}${q ? `&q=${encodeURIComponent(q)}` : ""}`}>View history</a></td></tr>)}{!error && !data?.length && <tr><td className="admin-table-empty" colSpan={6}>No customer profiles found.</td></tr>}</tbody></table></div><AdminPagination page={page} pages={pages} hrefForPage={(nextPage) => `/admin/customers?page=${nextPage}&q=${encodeURIComponent(q)}`} /></AdminPanel></>;
}
