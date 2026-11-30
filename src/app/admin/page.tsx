import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { AdminPageIntro, AdminPanel, AdminStatCard, AdminState, AdminStatus, formatAdminDate, formatAdminMoney } from "@/components/admin/admin-ui";
import { createClient } from "@/utils/supabase/server";

type MonthPoint = { key: string; label: string; amount: number; orders: number };

function monthKey(date: Date) { return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`; }

function getMonths() {
  const now = new Date();
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - 5 + index, 1);
    return { key: monthKey(date), label: new Intl.DateTimeFormat("en", { month: "short" }).format(date), amount: 0, orders: 0 } satisfies MonthPoint;
  });
}

function monthStart() {
  const date = new Date();
  date.setDate(1);
  date.setMonth(date.getMonth() - 5);
  date.setHours(0, 0, 0, 0);
  return date.toISOString();
}

async function loadAllApprovedPayments(supabase: Awaited<ReturnType<typeof createClient>>) {
  const results: { amount: number; currency: string; created_at: string | null }[] = [];
  let offset = 0;
  while (true) {
    const { data, error } = await supabase.from("payments").select("amount,currency,created_at").eq("status", "approved").range(offset, offset + 999);
    if (error) return { data: null, error };
    results.push(...(data || []));
    if (!data || data.length < 1000) break;
    offset += 1000;
  }
  return { data: results, error: null };
}

export default function AdminOverviewPage() {
  return <Suspense fallback={<AdminOverviewLoading />}><AdminOverviewData /></Suspense>;
}

function AdminOverviewLoading() {
  return <div className="admin-dashboard" aria-busy="true" aria-label="Loading marketplace overview">
    <AdminPageIntro eyebrow="Marketplace overview" title="Loading overview" description="Fetching the latest marketplace activity." />
    <div className="admin-stat-grid">{Array.from({ length: 6 }, (_, index) => <div className="admin-skeleton admin-skeleton-stat" key={index} />)}</div>
    <div className="admin-dashboard-grid is-equal"><div className="admin-skeleton admin-skeleton-chart" /><div className="admin-skeleton admin-skeleton-chart" /></div>
    <div className="admin-dashboard-grid"><div className="admin-skeleton admin-skeleton-table" /><div className="admin-skeleton admin-skeleton-table" /></div>
  </div>;
}

async function AdminOverviewData() {
  await connection();
  const supabase = await createClient();
  const chartStart = monthStart();
  const [ordersCount, customersCount, developersCount, productsCount, pendingPaymentsCount, pendingApplicationsCount, pendingPayoutsCount, approvedPayments, recentOrders, recentPayments, recentApplications, pendingPaymentRows, pendingPayoutRows, chartOrders] = await Promise.all([
    supabase.from("orders").select("id", { count: "exact", head: true }),
    supabase.from("profiles").select("id", { count: "exact", head: true }).eq("role", "customer"),
    supabase.from("developer_profiles").select("id", { count: "exact", head: true }).eq("application_status", "approved"),
    supabase.from("website_products").select("id", { count: "exact", head: true }).eq("is_active", true).eq("approval_status", "approved"),
    supabase.from("payments").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("developer_profiles").select("id", { count: "exact", head: true }).eq("application_status", "pending"),
    supabase.from("seller_payouts").select("id", { count: "exact", head: true }).eq("status", "pending"),
    loadAllApprovedPayments(supabase),
    supabase.from("orders").select("id,order_number,user_id,status,total,currency,created_at").order("created_at", { ascending: false }).limit(6),
    supabase.from("payments").select("id,order_id,user_id,amount,currency,status,created_at").eq("status", "approved").order("created_at", { ascending: false }).limit(6),
    supabase.from("developer_profiles").select("id,user_id,display_name,application_status,created_at").eq("application_status", "pending").order("created_at", { ascending: false }).limit(5),
    supabase.from("payments").select("id,order_id,user_id,amount,currency,payment_method,transaction_reference,created_at").eq("status", "pending").order("created_at", { ascending: false }).limit(5),
    supabase.from("seller_payouts").select("id,seller_id,amount,currency,payout_method,status,requested_at").eq("status", "pending").order("requested_at", { ascending: false }).limit(5),
    supabase.from("orders").select("created_at").gte("created_at", chartStart).order("created_at", { ascending: true }),
  ]);

  const currencyTotals = new Map<string, number>();
  for (const payment of approvedPayments.data || []) {
    currencyTotals.set(payment.currency, (currencyTotals.get(payment.currency) || 0) + Number(payment.amount || 0));
  }
  const mainCurrency = [...currencyTotals.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] || "MMK";
  const months = getMonths();
  const monthLookup = new Map(months.map((month) => [month.key, month]));
  for (const payment of approvedPayments.data || []) {
    if (!payment.created_at || payment.currency !== mainCurrency) continue;
    const month = monthLookup.get(monthKey(new Date(payment.created_at)));
    if (month) month.amount += Number(payment.amount || 0);
  }
  for (const order of chartOrders.data || []) {
    if (!order.created_at) continue;
    const month = monthLookup.get(monthKey(new Date(order.created_at)));
    if (month) month.orders += 1;
  }
  const chartMax = Math.max(...months.map((month) => month.amount), 0);
  const orderMax = Math.max(...months.map((month) => month.orders), 0);
  const totalRevenue = currencyTotals.size > 1
    ? `${currencyTotals.size} currencies`
    : formatAdminMoney(currencyTotals.get(mainCurrency) || 0, mainCurrency);
  const revenueDetail = [...currencyTotals.entries()].map(([currency, amount]) => formatAdminMoney(amount, currency)).join(" · ") || "No approved payments yet";

  const personIds = [...new Set([
    ...(recentOrders.data || []).map((row) => row.user_id),
    ...(recentPayments.data || []).map((row) => row.user_id),
    ...(recentApplications.data || []).map((row) => row.user_id),
    ...(pendingPaymentRows.data || []).map((row) => row.user_id),
    ...(pendingPayoutRows.data || []).map((row) => row.seller_id),
  ])];
  const profilesResult = personIds.length ? await supabase.from("profiles").select("id,full_name").in("id", personIds) : { data: [], error: null };
  const names = new Map((profilesResult.data || []).map((profile) => [profile.id, profile.full_name?.trim() || "Marketplace account"]));

  const issues = [ordersCount.error, customersCount.error, developersCount.error, productsCount.error, pendingPaymentsCount.error, pendingApplicationsCount.error, pendingPayoutsCount.error, approvedPayments.error, recentOrders.error, recentPayments.error, recentApplications.error, pendingPaymentRows.error, pendingPayoutRows.error, chartOrders.error, profilesResult.error].filter(Boolean);

  return <div className="admin-dashboard">
    <AdminPageIntro eyebrow="Marketplace overview" title="Good to see you." description="A live view of marketplace performance and the work waiting for review." actionHref="/admin/orders" actionLabel="View orders" />
    {issues.length > 0 && <div className="admin-callout is-error" role="status">Some dashboard data could not be loaded. Values marked with a dash may be unavailable due to a data or access issue.</div>}
    <div className="admin-stat-grid">
      <AdminStatCard label="Paid revenue" value={approvedPayments.error ? "—" : totalRevenue} detail={revenueDetail} icon="payments" href="/admin/transactions" />
      <AdminStatCard label="Total orders" value={ordersCount.error ? "—" : new Intl.NumberFormat("en").format(ordersCount.count || 0)} detail="All order statuses" icon="shopping_bag" href="/admin/orders" />
      <AdminStatCard label="Customers" value={customersCount.error ? "—" : new Intl.NumberFormat("en").format(customersCount.count || 0)} detail="Customer profiles" icon="groups" href="/admin/customers" />
      <AdminStatCard label="Developers" value={developersCount.error ? "—" : new Intl.NumberFormat("en").format(developersCount.count || 0)} detail="Approved developers" icon="code" href="/admin/developers" />
      <AdminStatCard label="Active products" value={productsCount.error ? "—" : new Intl.NumberFormat("en").format(productsCount.count || 0)} detail="Approved and active listings" icon="inventory_2" href="/admin/products" />
      <AdminStatCard label="Pending payments" value={pendingPaymentsCount.error ? "—" : new Intl.NumberFormat("en").format(pendingPaymentsCount.count || 0)} detail="Awaiting verification" icon="hourglass_top" href="/admin/payments" />
    </div>

    <div className="admin-dashboard-grid is-equal">
      <AdminPanel title="Revenue overview" description={`Approved payments · ${mainCurrency} · last 6 months`}>
        {approvedPayments.error ? <AdminState kind="error" title="Revenue chart unavailable" detail="Could not load approved payment records." /> : <div className="admin-chart"><div className="admin-chart-plot" role="img" aria-label={`Approved payment totals in ${mainCurrency} for the last six months`}>
          {months.map((month) => <div className="admin-chart-column" key={month.key}><span className="admin-chart-value"><i className="admin-chart-bar" style={{ height: `${chartMax ? Math.max(4, month.amount / chartMax * 100) : 2}%` }} title={formatAdminMoney(month.amount, mainCurrency)} /></span><time>{month.label}</time></div>)}
        </div><div className="admin-chart-legend"><i />Approved payment amount<strong>{formatAdminMoney(months.reduce((sum, month) => sum + month.amount, 0), mainCurrency)}</strong></div></div>}
      </AdminPanel>
      <AdminPanel title="Order activity" description="Orders created · last 6 months">
        {chartOrders.error ? <AdminState kind="error" title="Order chart unavailable" detail="Could not load order records." /> : <div className="admin-chart"><div className="admin-chart-plot" role="img" aria-label="Orders created each month for the last six months">
          {months.map((month) => <div className="admin-chart-column is-secondary" key={month.key}><span className="admin-chart-value"><i className="admin-chart-bar" style={{ height: `${orderMax ? Math.max(4, month.orders / orderMax * 100) : 2}%` }} title={`${month.orders} orders`} /></span><time>{month.label}</time></div>)}
        </div><div className="admin-chart-legend"><i style={{ background: "#c8cbd5" }} />New orders<strong>{months.reduce((sum, month) => sum + month.orders, 0)}</strong></div></div>}
      </AdminPanel>
    </div>

    <div className="admin-dashboard-grid">
      <AdminPanel title="Recent orders" description="Latest marketplace orders" actionHref="/admin/orders" actionLabel="View all">
        {recentOrders.error ? <AdminState kind="error" title="Orders unavailable" detail="The order list could not be loaded." /> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Order</th><th>Customer</th><th>Total</th><th>Status</th><th>Date</th></tr></thead><tbody>{recentOrders.data?.length ? recentOrders.data.map((order) => <tr key={order.id}><td><Link href={`/admin/orders?order=${order.id}`}>#{order.order_number}</Link></td><td>{names.get(order.user_id) || "Marketplace account"}</td><td>{formatAdminMoney(order.total, order.currency)}</td><td><AdminStatus value={order.status} /></td><td>{formatAdminDate(order.created_at)}</td></tr>) : <tr><td className="admin-table-empty" colSpan={5}>No orders have been placed yet.</td></tr>}</tbody></table></div>}
      </AdminPanel>
      <AdminPanel title="Recent sales" description="Payments verified by an administrator" actionHref="/admin/transactions" actionLabel="Transactions">
        {recentPayments.error ? <AdminState kind="error" title="Sales unavailable" detail="Approved payments could not be loaded." /> : <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Customer</th><th>Reference</th><th>Amount</th><th>Date</th></tr></thead><tbody>{recentPayments.data?.length ? recentPayments.data.map((payment) => <tr key={payment.id}><td>{names.get(payment.user_id) || "Marketplace account"}</td><td><Link href={`/admin/orders?order=${payment.order_id}`}>{payment.order_id.slice(0, 8).toUpperCase()}</Link></td><td><strong>{formatAdminMoney(payment.amount, payment.currency)}</strong></td><td>{formatAdminDate(payment.created_at)}</td></tr>) : <tr><td className="admin-table-empty" colSpan={4}>No approved payments yet.</td></tr>}</tbody></table></div>}
      </AdminPanel>
    </div>

    <div className="admin-dashboard-grid is-equal">
      <AdminPanel title="Developer applications" description={`${pendingApplicationsCount.count || 0} awaiting review`} actionHref="/admin/developer-applications" actionLabel="Review applications">
        {recentApplications.error ? <AdminState kind="error" title="Applications unavailable" detail="Developer applications could not be loaded." /> : recentApplications.data?.length ? <div className="admin-queue-list">{recentApplications.data.map((application) => <Link href={`/admin/developer-applications?application=${application.id}`} key={application.id}><span className="admin-queue-avatar">{application.display_name.slice(0, 1).toUpperCase()}</span><span className="admin-queue-copy"><strong>{application.display_name}</strong><small>{formatAdminDate(application.created_at)}</small></span><AdminStatus value={application.application_status} /></Link>)}</div> : <AdminState title="No pending applications" detail="New developer applications will appear here." />}
      </AdminPanel>
      <AdminPanel title="Pending payment verification" description={`${pendingPaymentsCount.count || 0} payments awaiting review`} actionHref="/admin/payments" actionLabel="Review payments">
        {pendingPaymentRows.error ? <AdminState kind="error" title="Payment queue unavailable" detail="Pending payment submissions could not be loaded." /> : pendingPaymentRows.data?.length ? <div className="admin-queue-list">{pendingPaymentRows.data.map((payment) => <Link href={`/admin/payments?payment=${payment.id}`} key={payment.id}><span className="admin-queue-icon material-symbols-outlined">receipt_long</span><span className="admin-queue-copy"><strong>{names.get(payment.user_id) || "Marketplace account"}</strong><small>{payment.payment_method} · {formatAdminDate(payment.created_at)}</small></span><strong className="admin-queue-amount">{formatAdminMoney(payment.amount, payment.currency)}</strong></Link>)}</div> : <AdminState title="Payment queue is clear" detail="There are no pending payment submissions." />}
      </AdminPanel>
    </div>

    <div className="admin-dashboard-grid is-equal">
      <AdminPanel title="Pending seller payouts" description={`${pendingPayoutsCount.count || 0} payout requests waiting`} actionHref="/admin/payouts" actionLabel="Review payouts">
        {pendingPayoutRows.error ? <AdminState kind="error" title="Payout queue unavailable" detail="Seller payout requests could not be loaded." /> : pendingPayoutRows.data?.length ? <div className="admin-queue-list">{pendingPayoutRows.data.map((payout) => <Link href={`/admin/payouts?payout=${payout.id}`} key={payout.id}><span className="admin-queue-icon material-symbols-outlined">account_balance</span><span className="admin-queue-copy"><strong>{names.get(payout.seller_id) || "Developer account"}</strong><small>{payout.payout_method} · {formatAdminDate(payout.requested_at)}</small></span><strong className="admin-queue-amount">{formatAdminMoney(payout.amount, payout.currency)}</strong></Link>)}</div> : <AdminState title="Payout queue is clear" detail="There are no pending payout requests." />}
      </AdminPanel>
      <AdminPanel title="Marketplace readiness" description="Current operational configuration" actionHref="/admin/settings" actionLabel="Settings">
        <MarketplaceReadiness />
      </AdminPanel>
    </div>
  </div>;
}

async function MarketplaceReadiness() {
  const supabase = await createClient();
  const { data, error } = await supabase.from("marketplace_settings").select("platform_fee_rate,updated_at").eq("id", 1).maybeSingle();
  if (error) return <AdminState kind="error" title="Settings unavailable" detail="Marketplace settings could not be read." />;
  if (!data) return <AdminState title="Settings not configured" detail="Marketplace commission settings are not available yet." actionHref="/admin/settings" actionLabel="Review settings" />;
  return <div className="admin-readiness"><div><span>Platform commission</span><strong>{data.platform_fee_rate}%</strong></div><p>Current rate from marketplace settings. Updated {formatAdminDate(data.updated_at)}.</p><Link href="/admin/settings">Review platform settings <span aria-hidden="true">↗</span></Link></div>;
}
