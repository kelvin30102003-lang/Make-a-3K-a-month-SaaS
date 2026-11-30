import { Suspense } from "react";
import Link from "next/link";
import { AdminFlash, AdminPageIntro, AdminPanel, AdminPagination, AdminRouteLoading, AdminStatus, formatAdminDate } from "@/components/admin/admin-ui";
import { createClient } from "@/utils/supabase/server";
import { safeExternalHref } from "@/components/dashboard/dashboard-ui";
import { connection } from "next/server";

export default function SupportTicketsPage({ searchParams }: { searchParams: Promise<{ ticket?: string; q?: string; status?: string; page?: string }> }) {
  return <Suspense fallback={<AdminRouteLoading title="support tickets" />}><SupportTicketsData searchParams={searchParams} /></Suspense>;
}

async function SupportTicketsData({ searchParams }: { searchParams: Promise<{ ticket?: string; q?: string; status?: string; page?: string }> }) {
  await connection();
  const params = await searchParams;
  const supabase = await createClient();
  const q = params.q?.trim() || "";
  const status = params.status || "all";
  const page = Math.max(1, Number.parseInt(params.page || "1", 10) || 1);
  const pageSize = 25;
  let request = supabase.from("support_tickets").select("id,user_id,subject,category,priority,status,created_at,updated_at", { count: "exact" }).order("updated_at", { ascending: false });
  if (q) request = request.ilike("subject", `%${q}%`);
  if (["open", "in_progress", "resolved", "closed"].includes(status)) request = request.eq("status", status);
  const { data, error, count } = await request.range((page - 1) * pageSize, page * pageSize - 1);
  const pages = Math.max(1, Math.ceil((count || 0) / pageSize));
  const { data: selected } = params.ticket ? await supabase.from("support_tickets").select("id,user_id,subject,category,priority,status,created_at,updated_at").eq("id", params.ticket).maybeSingle() : { data: null };
  const userIds = [...new Set([...(data || []).map((ticket) => ticket.user_id), ...(selected ? [selected.user_id] : [])])];
  const [{ data: profiles }, { data: messages, error: messagesError }] = await Promise.all([
    userIds.length ? supabase.from("profiles").select("id,full_name").in("id", userIds) : Promise.resolve({ data: [] }),
    selected ? supabase.from("ticket_messages").select("id,sender_id,sender_role,message,attachment_url,created_at").eq("ticket_id", selected.id).order("created_at", { ascending: true }).limit(100) : Promise.resolve({ data: [], error: null }),
  ]);
  const names = new Map((profiles || []).map((profile) => [profile.id, profile.full_name || "Marketplace customer"]));
  return <><AdminPageIntro eyebrow="Customer care" title="Support tickets" description="Review customer requests and read conversation history." /><AdminFlash error={error ? "Support tickets could not be loaded." : messagesError ? "Ticket messages could not be loaded." : undefined} />{selected && <AdminPanel title={selected.subject} description={`${names.get(selected.user_id) || "Marketplace customer"} · ${selected.category || "General"} · opened ${formatAdminDate(selected.created_at)}`}><div className="admin-ticket-thread">{messages?.length ? messages.map((message) => { const attachment = safeExternalHref(message.attachment_url); return <article key={message.id}><div><strong>{message.sender_role === "admin" ? "Admin" : names.get(message.sender_id) || "Customer"}</strong><time>{formatAdminDate(message.created_at)}</time></div><p>{message.message}</p>{attachment && <a href={attachment} target="_blank" rel="noreferrer">Open attachment ↗</a>}</article>; }) : <div className="admin-state"><strong>No messages</strong><p>This ticket has no visible messages.</p></div>}</div></AdminPanel>}<AdminPanel title="Ticket inbox" description={`${count ?? data?.length ?? 0} matching tickets`}><form className="admin-toolbar" method="get"><input name="q" defaultValue={q} placeholder="Search ticket subject" aria-label="Search ticket subject" /><select name="status" defaultValue={status} aria-label="Filter ticket status"><option value="all">All statuses</option><option value="open">Open</option><option value="in_progress">In progress</option><option value="resolved">Resolved</option><option value="closed">Closed</option></select><button className="admin-button" type="submit">Apply filters</button></form><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Ticket</th><th>Customer</th><th>Category</th><th>Priority</th><th>Status</th><th>Updated</th><th>Details</th></tr></thead><tbody>{data?.map((ticket) => <tr key={ticket.id}><td><strong>{ticket.subject}</strong><small>{ticket.id.slice(0, 8)}</small></td><td>{names.get(ticket.user_id) || "Marketplace customer"}</td><td>{ticket.category || "—"}</td><td><AdminStatus value={ticket.priority} /></td><td><AdminStatus value={ticket.status} /></td><td>{formatAdminDate(ticket.updated_at)}</td><td><Link href={`/admin/support-tickets?ticket=${ticket.id}`}>Open ticket</Link></td></tr>)}{!error && !data?.length && <tr><td className="admin-table-empty" colSpan={7}>No support tickets yet.</td></tr>}</tbody></table></div><AdminPagination page={page} pages={pages} hrefForPage={(nextPage) => `/admin/support-tickets?page=${nextPage}&q=${encodeURIComponent(q)}&status=${encodeURIComponent(status)}`} /></AdminPanel></>;
}
