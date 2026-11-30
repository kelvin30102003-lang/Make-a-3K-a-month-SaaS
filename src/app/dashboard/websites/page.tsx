import { Suspense } from "react";
import DashboardLoading from "@/app/dashboard/loading";
import { connection } from "next/server";
import Link from "next/link";
import { redirect } from "next/navigation";

import { DataError, EmptyState, PageIntro, StatusLabel, formatDate, safeExternalHref } from "@/components/dashboard/dashboard-ui";
import { createClient } from "@/utils/supabase/server";

export default function WebsitesPage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <WebsitesPageContent />
    </Suspense>
  );
}

async function WebsitesPageContent() {
  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: websites, error } = await supabase
    .from("client_websites")
    .select("id,website_name,subdomain,custom_domain,deployment_url,hosting_provider,status,ssl_enabled,deployed_at,expires_at,created_at,project_id,product_id")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const productIds = [...new Set((websites ?? []).map((website) => website.product_id).filter((id): id is string => Boolean(id)))];
  const productsResult = productIds.length
    ? await supabase.from("website_products").select("id,thumbnail_url").in("id", productIds)
    : { data: [], error: null };
  const thumbnails = new Map((productsResult.data ?? []).map((product) => [product.id, product.thumbnail_url]));

  return (
    <div className="dashboard-stack">
      <PageIntro title="My websites" description="Websites connected to your Supacraft account, with their current hosting and domain status." actionHref="/dashboard/support" actionLabel="Request a website" />
      {error && <DataError />}
      {productsResult.error && <DataError message="Some website thumbnails couldn't be loaded." />}
      {!error && websites?.length === 0 ? (
        <EmptyState title="No websites yet" description="When a website is assigned to your account, it will appear here." href="/websites" action="Browse templates" />
      ) : (
        <div className="dashboard-website-grid">
          {(websites ?? []).map((website) => {
            const destination = safeExternalHref(website.deployment_url || website.custom_domain || website.subdomain);
            const thumbnail = safeExternalHref(website.product_id ? thumbnails.get(website.product_id) : null);
            const maintenanceHref = `/dashboard/support?subject=${encodeURIComponent(`Maintenance request: ${website.website_name}`)}`;
            const domainHref = `/dashboard/support?subject=${encodeURIComponent(`Connect a domain: ${website.website_name}`)}`;
            const manageHref = website.project_id
              ? `/dashboard/projects#project-${website.project_id}`
              : `/dashboard/support?subject=${encodeURIComponent(`Website management: ${website.website_name}`)}`;
            return (
              <article className="dashboard-website-card" key={website.id}>
                <div className="dashboard-website-visual">
                  {thumbnail ? <img src={thumbnail} alt="" loading="lazy" decoding="async" referrerPolicy="no-referrer" /> : <span aria-hidden="true">{website.website_name.slice(0, 1).toUpperCase()}</span>}
                  <StatusLabel status={website.status} />
                </div>
                <div className="dashboard-website-details">
                  <h3>{website.website_name}</h3>
                  <p className="dashboard-website-domain">{website.custom_domain || website.subdomain || "No domain connected"}</p>
                  <dl className="dashboard-website-meta">
                    <div><dt>Hosting</dt><dd>{website.hosting_provider || "-"}</dd></div>
                    <div><dt>SSL</dt><dd>{website.ssl_enabled === null ? "Not reported" : website.ssl_enabled ? "Enabled" : "Not enabled"}</dd></div>
                    <div><dt>Deployed</dt><dd>{formatDate(website.deployed_at)}</dd></div>
                    <div><dt>Created</dt><dd>{formatDate(website.created_at)}</dd></div>
                    {website.expires_at && <div><dt>Expires</dt><dd>{formatDate(website.expires_at)}</dd></div>}
                  </dl>
                </div>
                <div className="dashboard-website-actions">
                  {destination ? <a className="dashboard-button dashboard-button-primary" href={destination} target="_blank" rel="noreferrer">View website</a> : <span className="dashboard-button dashboard-button-secondary is-disabled">No live URL</span>}
                  <Link className="dashboard-button dashboard-button-secondary" href={manageHref}>{website.project_id ? "Project details" : "Contact support"}</Link>
                  {!website.custom_domain && <Link className="dashboard-text-link" href={domainHref}>Request domain connection</Link>}
                  <Link className="dashboard-text-link" href={maintenanceHref}>Request maintenance</Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
