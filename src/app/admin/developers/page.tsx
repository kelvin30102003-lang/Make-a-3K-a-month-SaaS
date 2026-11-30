import { Suspense } from "react";
import AdminAction from "@/components/admin/admin-action";
import { AdminFlash, AdminPageIntro, AdminPanel, AdminPagination, AdminRouteLoading, AdminStatus, formatAdminDate, formatAdminMoney } from "@/components/admin/admin-ui";
import { moderateDeveloper } from "@/app/admin/actions";
import { createClient } from "@/utils/supabase/server";
import { safeExternalHref } from "@/components/dashboard/dashboard-ui";
import { connection } from "next/server";

export default function DevelopersPage({ searchParams }: { searchParams: Promise<{ updated?: string; error?: string; q?: string; page?: string }> }) {
  return <Suspense fallback={<AdminRouteLoading title="developers" />}><DevelopersData searchParams={searchParams} /></Suspense>;
}

async function DevelopersData({ searchParams }: { searchParams: Promise<{ updated?: string; error?: string; q?: string; page?: string }> }) {
  await connection();
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const page = Math.max(1, Number.parseInt(params.page || "1", 10) || 1);
  const pageSize = 25;
  const supabase = await createClient();
  let request = supabase.from("developer_profiles").select("id,user_id,display_name,bio,portfolio_url,website_url,skills,application_status,created_at", { count: "exact" }).eq("application_status", "approved").order("created_at", { ascending: false });
  if (q) request = request.ilike("display_name", `%${q}%`);
  const { data, error, count } = await request.range((page - 1) * pageSize, page * pageSize - 1);
  const pages = Math.max(1, Math.ceil((count || 0) / pageSize));
  const ids = [...new Set((data || []).map((item) => item.user_id))];
  const [{ data: profiles }, { data: products }, { data: sales }] = await Promise.all([
    ids.length ? supabase.from("profiles").select("id,full_name,phone").in("id", ids) : Promise.resolve({ data: [] }),
    ids.length ? supabase.from("website_products").select("seller_id").in("seller_id", ids).limit(1000) : Promise.resolve({ data: [] }),
    ids.length ? supabase.from("seller_transactions").select("seller_id,amount,currency").eq("transaction_type", "sale_credit").in("seller_id", ids).limit(1000) : Promise.resolve({ data: [] }),
  ]);
  const names = new Map((profiles || []).map((profile) => [profile.id, profile]));
  const productCounts = new Map<string, number>();
  for (const product of products || []) if (product.seller_id) productCounts.set(product.seller_id, (productCounts.get(product.seller_id) || 0) + 1);
  const earned = new Map<string, Map<string, number>>();
  for (const sale of sales || []) {
    const currencies = earned.get(sale.seller_id) || new Map<string, number>();
    currencies.set(sale.currency, (currencies.get(sale.currency) || 0) + Number(sale.amount));
    earned.set(sale.seller_id, currencies);
  }
  return <><AdminPageIntro eyebrow="Marketplace sellers" title="Developers" description="Approved developer accounts, listings, and seller earnings." /><AdminFlash updated={params.updated} error={params.error || (error ? "Developer profiles could not be loaded." : undefined)} /><AdminPanel title="Approved developers" description={`${count ?? data?.length ?? 0} developers` }><form className="admin-toolbar" method="get"><input name="q" defaultValue={q} placeholder="Search developer name" aria-label="Search developer name" /><button className="admin-button" type="submit">Search</button></form><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Developer</th><th>Account</th><th>Portfolio</th><th>Skills</th><th>Products</th><th>Sale earnings</th><th>Joined</th><th>Status</th><th>Actions</th></tr></thead><tbody>{data?.map((item) => { const portfolio = safeExternalHref(item.portfolio_url || item.website_url); const earnings = [...(earned.get(item.user_id)?.entries() || [])].map(([currency, amount]) => formatAdminMoney(amount, currency)).join(" · "); return <tr key={item.id}><td><strong>{item.display_name}</strong>{item.bio && <small>{item.bio}</small>}</td><td>{names.get(item.user_id)?.full_name || "Marketplace account"}{names.get(item.user_id)?.phone && <small>{names.get(item.user_id)?.phone}</small>}</td><td>{portfolio ? <a href={portfolio} target="_blank" rel="noreferrer">Open ↗</a> : "—"}</td><td>{item.skills?.join(", ") || "—"}</td><td>{productCounts.get(item.user_id) || 0}</td><td>{earnings || "—"}</td><td>{formatAdminDate(item.created_at)}</td><td><AdminStatus value="approved" /></td><td><AdminAction action={moderateDeveloper} id={item.id} operation="suspend" label="Suspend" confirm={`Suspend ${item.display_name}?`} variant="danger" /></td></tr>; })}{!error && !data?.length && <tr><td className="admin-table-empty" colSpan={9}>No approved developers yet.</td></tr>}</tbody></table></div><AdminPagination page={page} pages={pages} hrefForPage={(nextPage) => `/admin/developers?page=${nextPage}&q=${encodeURIComponent(q)}`} /></AdminPanel></>;
}
