import { Suspense } from "react";
import DashboardLoading from "@/app/dashboard/loading";
import { connection } from "next/server";
import Link from "next/link";
import { redirect } from "next/navigation";

import { DashboardIcon, DataError, EmptyState, PageIntro, SectionHeading, StatCard, StatusLabel, formatDate, formatMoney, safeInternalHref } from "@/components/dashboard/dashboard-ui";
import { createClient } from "@/utils/supabase/server";

export default function DashboardOverviewPage() {
  return (
    <Suspense fallback={<DashboardLoading variant="overview" />}>
      <DashboardOverviewPageContent />
    </Suspense>
  );
}

async function DashboardOverviewPageContent() {
  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [profileResult, websiteCount, projectCount, orderCount, subscriptionCount, recentOrders, recentProjects, recentActivity] = await Promise.all([
    supabase.from("profiles").select("full_name").eq("id", user.id).maybeSingle(),
    supabase.from("client_websites").select("id", { count: "exact", head: true }).eq("user_id", user.id),
    supabase.from("projects").select("id", { count: "exact", head: true }).eq("user_id", user.id).in("status", ["planning", "design", "development", "review"]),
    supabase.from("orders").select("id", { count: "exact", head: true }).eq("user_id", user.id).in("status", ["pending", "awaiting_payment"]),
    supabase.from("subscriptions").select("id", { count: "exact", head: true }).eq("user_id", user.id).eq("status", "active"),
    supabase.from("orders").select("id,order_number,status,total,currency,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(4),
    supabase.from("projects").select("id,title,status,updated_at,estimated_completion").eq("user_id", user.id).order("updated_at", { ascending: false }).limit(4),
    supabase.from("notifications").select("id,title,message,type,link,created_at").eq("user_id", user.id).order("created_at", { ascending: false }).limit(5),
  ]);

  const hasError = [websiteCount, projectCount, orderCount, subscriptionCount, recentOrders, recentProjects, recentActivity].some((result) => result.error);
  const customerName = profileResult.data?.full_name?.trim() || user.email?.split("@")[0] || "there";

  return (
    <div className="dashboard-stack">
      <PageIntro title={`Welcome back, ${customerName}`} description="Here is an overview of your Supacraft account and the latest updates." />

      {hasError && <DataError message="Some dashboard information could not be loaded. Please refresh to try again." />}

      <div className="dashboard-grid-4">
        <StatCard label="Total websites" value={websiteCount.error ? "-" : websiteCount.count ?? 0} detail="Websites in your account" icon="websites" />
        <StatCard label="Active projects" value={projectCount.error ? "-" : projectCount.count ?? 0} detail="Projects currently in progress" icon="projects" />
        <StatCard label="Pending orders" value={orderCount.error ? "-" : orderCount.count ?? 0} detail="Orders that need attention" icon="orders" />
        <StatCard label="Maintenance plans" value={subscriptionCount.error ? "-" : subscriptionCount.count ?? 0} detail="Active subscriptions" icon="maintenance" />
      </div>

      <section>
        <SectionHeading title="Quick actions" />
        <div className="dashboard-quick-actions">
          <Link href="/websites" className="dashboard-quick-action"><span className="dashboard-quick-icon"><DashboardIcon name="templates" /></span><span><strong>Browse templates</strong><small>Explore available storefronts</small></span><DashboardIcon name="arrow" className="dashboard-quick-arrow" /></Link>
          <Link href="/dashboard/support?subject=Website%20request" className="dashboard-quick-action"><span className="dashboard-quick-icon"><DashboardIcon name="request" /></span><span><strong>Request a website</strong><small>Tell us what you need built</small></span><DashboardIcon name="arrow" className="dashboard-quick-arrow" /></Link>
          <Link href="/dashboard/support" className="dashboard-quick-action"><span className="dashboard-quick-icon"><DashboardIcon name="support" /></span><span><strong>Contact support</strong><small>Get help from our team</small></span><DashboardIcon name="arrow" className="dashboard-quick-arrow" /></Link>
        </div>
      </section>

      <div className="dashboard-grid-2">
        <section className="dashboard-panel">
          <SectionHeading title="Recent orders" href="/dashboard/orders" linkLabel="View orders" />
          {recentOrders.error ? <DataError /> : recentOrders.data.length === 0 ? (
            <EmptyState title="No orders yet" description="Orders you place will appear here." href="/websites" action="Browse templates" />
          ) : (
            <div className="dashboard-panel-body">
              {recentOrders.data.map((order) => (
                <div className="dashboard-panel-row" key={order.id}>
                  <div className="dashboard-panel-row-main"><strong>{order.order_number}</strong><span>{formatDate(order.created_at)}</span></div>
                  <div className="dashboard-panel-row-meta"><StatusLabel status={order.status} /><span className="dashboard-order-total">{formatMoney(order.total, order.currency)}</span></div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="dashboard-panel">
          <SectionHeading title="Project progress" href="/dashboard/projects" linkLabel="View projects" />
          {recentProjects.error ? <DataError /> : recentProjects.data.length === 0 ? (
            <EmptyState title="No projects in progress" description="When a project is started for your account, its latest status will show here." href="/dashboard/support" action="Request a project" />
          ) : (
            <div className="dashboard-panel-body">
              {recentProjects.data.map((project) => (
                <div className="dashboard-panel-row" key={project.id}>
                  <div className="dashboard-panel-row-main"><strong>{project.title}</strong><span>Updated {formatDate(project.updated_at)}{project.estimated_completion ? ` Â· Est. ${formatDate(project.estimated_completion)}` : ""}</span></div>
                  <StatusLabel status={project.status} />
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <section className="dashboard-panel">
        <SectionHeading title="Recent activity" href="/dashboard/notifications" linkLabel="View notifications" />
        {recentActivity.error ? <DataError /> : recentActivity.data.length === 0 ? (
          <EmptyState title="No recent activity" description="Account updates and important notices will appear here." />
        ) : (
          <div className="dashboard-panel-body">
            {recentActivity.data.map((item) => {
              const href = safeInternalHref(item.link);
              return <div className="dashboard-panel-row" key={item.id}>
                <div className="dashboard-panel-row-main"><strong>{href ? <Link href={href}>{item.title}</Link> : item.title}</strong><span>{item.message || item.type || "Account update"}</span></div>
                <div className="dashboard-panel-row-meta">{formatDate(item.created_at)}</div>
              </div>;
            })}
          </div>
        )}
      </section>

      <p className="dashboard-privacy-note">Your dashboard data is loaded from your Supacraft account.</p>
    </div>
  );
}
