import { Suspense } from "react";
import DashboardLoading from "@/app/dashboard/loading";
import { connection } from "next/server";
import Link from "next/link";
import { redirect } from "next/navigation";

import { DataError, EmptyState, PageIntro, SectionHeading, StatusLabel, formatDate, formatMoney } from "@/components/dashboard/dashboard-ui";
import { createClient } from "@/utils/supabase/server";
import type { Json } from "@/types/database.types";

function featureList(value: Json | null) {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

export default function MaintenancePage() {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <MaintenancePageContent />
    </Suspense>
  );
}

async function MaintenancePageContent() {
  await connection();
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const [plansResult, subscriptionsResult] = await Promise.all([
    supabase.from("maintenance_plans").select("id,name,description,price,currency,billing_interval,features,is_active").eq("is_active", true).order("price"),
    supabase.from("subscriptions").select("id,website_id,plan_id,status,start_date,end_date,next_billing_date,created_at").eq("user_id", user.id).order("created_at", { ascending: false }),
  ]);
  const planIds = [...new Set((subscriptionsResult.data ?? []).map((subscription) => subscription.plan_id).filter((id): id is string => Boolean(id)))];
  const websiteIds = [...new Set((subscriptionsResult.data ?? []).map((subscription) => subscription.website_id).filter((id): id is string => Boolean(id)))];
  const [subscribedPlans, websitesResult] = await Promise.all([
    planIds.length ? supabase.from("maintenance_plans").select("id,name,description,price,currency,billing_interval,features,is_active").in("id", planIds) : Promise.resolve({ data: [], error: null }),
    websiteIds.length ? supabase.from("client_websites").select("id,website_name").in("id", websiteIds).eq("user_id", user.id) : Promise.resolve({ data: [], error: null }),
  ]);
  const plansById = new Map([...(plansResult.data ?? []), ...(subscribedPlans.data ?? [])].map((plan) => [plan.id, plan]));
  const websitesById = new Map((websitesResult.data ?? []).map((website) => [website.id, website.website_name]));

  return (
    <div className="dashboard-stack">
      <PageIntro title="Maintenance" description="Your active care subscriptions and the maintenance plans currently offered." />

      {plansResult.error && <DataError message="Available plans couldn't be loaded." />}
      {subscriptionsResult.error && <DataError message="Your subscriptions couldn't be loaded." />}

      <section>
        <SectionHeading title="Your subscriptions" />
        {!subscriptionsResult.error && (subscriptionsResult.data?.length ?? 0) === 0 ? (
          <EmptyState title="No maintenance subscription" description="An active maintenance plan will appear here when it is linked to your account." />
        ) : !subscriptionsResult.error ? (
          <div className="dashboard-subscription-list">
            {(subscriptionsResult.data ?? []).map((subscription) => {
              const plan = subscription.plan_id ? plansById.get(subscription.plan_id) : null;
              return <article className="dashboard-panel dashboard-subscription-card" key={subscription.id}>
                <div className="dashboard-subscription-head"><div><h3>{plan?.name ?? "Maintenance plan"}</h3><p>{subscription.website_id ? websitesById.get(subscription.website_id) ?? "Website" : "Account-wide"}</p></div><StatusLabel status={subscription.status} /></div>
                <dl className="dashboard-project-dates">
                  <div><dt>Started</dt><dd>{formatDate(subscription.start_date)}</dd></div>
                  <div><dt>Renewal date</dt><dd>{formatDate(subscription.next_billing_date)}</dd></div>
                  <div><dt>Plan</dt><dd>{plan ? `${formatMoney(plan.price, plan.currency)} / ${plan.billing_interval ?? "period"}` : "-"}</dd></div>
                </dl>
                {plan?.description && <p className="dashboard-plan-description">{plan.description}</p>}
              </article>;
            })}
          </div>
        ) : null}
      </section>

      <section>
        <SectionHeading title="Available plans" />
        {!plansResult.error && (plansResult.data?.length ?? 0) === 0 ? <EmptyState title="No plans available" description="There are no active maintenance plans at the moment." /> : !plansResult.error ? (
          <div className="dashboard-plan-grid">
            {(plansResult.data ?? []).map((plan) => <article className="dashboard-plan-card" key={plan.id}>
              <div><p className="dashboard-plan-interval">{(plan.billing_interval ?? "monthly").replaceAll("_", " ")}</p><h3>{plan.name}</h3><p className="dashboard-plan-description">{plan.description || "Maintenance plan details are available from our support team."}</p></div>
              <p className="dashboard-plan-price">{formatMoney(plan.price, plan.currency)}<span> / {plan.billing_interval ?? "period"}</span></p>
              {featureList(plan.features).length > 0 && <ul className="dashboard-plan-features">{featureList(plan.features).map((feature) => <li key={feature}>{feature}</li>)}</ul>}
              <Link className="dashboard-button dashboard-button-secondary" href={`/dashboard/support?subject=${encodeURIComponent(`Maintenance plan: ${plan.name}`)}`}>Ask about this plan</Link>
            </article>)}
          </div>
        ) : null}
      </section>

      <p className="dashboard-inline-note">Plan checkout and subscription changes are not enabled in the current database policies. Contact support to arrange a plan.</p>
    </div>
  );
}
