import { Suspense } from "react";
import AdminAction from "@/components/admin/admin-action";
import { AdminFlash, AdminPageIntro, AdminPanel, AdminPagination, AdminRouteLoading, AdminStatus, formatAdminDate } from "@/components/admin/admin-ui";
import { reviewDeveloperApplication } from "@/app/admin/actions";
import { createClient } from "@/utils/supabase/server";
import { connection } from "next/server";

export default function DeveloperApplicationsPage({ searchParams }: { searchParams: Promise<{ updated?: string; error?: string; q?: string; status?: string; page?: string }> }) {
  return <Suspense fallback={<AdminRouteLoading title="developer applications" />}><DeveloperApplicationsData searchParams={searchParams} /></Suspense>;
}

async function DeveloperApplicationsData({ searchParams }: { searchParams: Promise<{ updated?: string; error?: string; q?: string; status?: string; page?: string }> }) {
  await connection();
  const params = await searchParams;
  const q = params.q?.trim() || "";
  const status = params.status || "all";
  const page = Math.max(1, Number.parseInt(params.page || "1", 10) || 1);
  const pageSize = 25;
  const supabase = await createClient();
  let request = supabase.from("developer_profiles").select("id,user_id,display_name,bio,portfolio_url,website_url,skills,application_status,rejection_reason,created_at", { count: "exact" }).order("created_at", { ascending: false });
  if (q) request = request.ilike("display_name", `%${q}%`);
  if (["pending", "approved", "rejected", "suspended"].includes(status)) request = request.eq("application_status", status);
  const { data, error, count } = await request.range((page - 1) * pageSize, page * pageSize - 1);
  const pages = Math.max(1, Math.ceil((count || 0) / pageSize));
  return <><AdminPageIntro eyebrow="Marketplace sellers" title="Developer applications" description="Review developer profiles, skills, and portfolios before granting seller access." /><AdminFlash updated={params.updated} error={params.error || (error ? "Applications could not be loaded." : undefined)} /><AdminPanel title="Applications" description={`${count ?? data?.length ?? 0} applications · ${data?.filter((item) => item.application_status === "pending").length || 0} pending on this page`}><form className="admin-toolbar" method="get"><input name="q" defaultValue={q} placeholder="Search developer name" aria-label="Search developer name" /><select name="status" defaultValue={status} aria-label="Filter application status"><option value="all">All statuses</option><option value="pending">Pending</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="suspended">Suspended</option></select><button className="admin-button" type="submit">Apply filters</button></form><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Developer</th><th>Portfolio</th><th>Skills</th><th>Submitted</th><th>Status</th><th>Actions</th></tr></thead><tbody>{data?.map((item) => <tr key={item.id}><td><strong>{item.display_name}</strong>{item.bio && <small>{item.bio}</small>}</td><td>{item.portfolio_url || item.website_url ? <a href={item.portfolio_url || item.website_url || "#"} target="_blank" rel="noreferrer">View portfolio ↗</a> : "—"}</td><td>{item.skills?.join(", ") || "—"}</td><td>{formatAdminDate(item.created_at)}</td><td><AdminStatus value={item.application_status} />{item.rejection_reason && <small>{item.rejection_reason}</small>}</td><td><div className="admin-inline-actions">{item.application_status === "pending" && <><AdminAction action={reviewDeveloperApplication} id={item.id} operation="approve" label="Approve" confirm={`Approve ${item.display_name} as a developer?`} variant="primary" /><AdminAction action={reviewDeveloperApplication} id={item.id} operation="reject" label="Reject" confirm="Reject this application? Enter a reason." fieldName="reason" fieldRequired placeholder="Reason (8+ chars)" variant="danger" /></>}</div></td></tr>)}{!error && !data?.length && <tr><td className="admin-table-empty" colSpan={6}>No developer applications found.</td></tr>}</tbody></table></div><AdminPagination page={page} pages={pages} hrefForPage={(nextPage) => `/admin/developer-applications?page=${nextPage}&q=${encodeURIComponent(q)}&status=${encodeURIComponent(status)}`} /></AdminPanel></>;
}
