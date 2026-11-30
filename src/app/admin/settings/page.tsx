import { Suspense } from "react";
import { AdminFlash, AdminPageIntro, AdminPanel, AdminRouteLoading, formatAdminDate } from "@/components/admin/admin-ui";
import { updateMarketplaceCommission } from "@/app/admin/actions";
import { createClient } from "@/utils/supabase/server";
import { connection } from "next/server";

export default function SettingsPage({ searchParams }: { searchParams: Promise<{ updated?: string; error?: string }> }) {
  return <Suspense fallback={<AdminRouteLoading title="settings" />}><SettingsData searchParams={searchParams} /></Suspense>;
}

async function SettingsData({ searchParams }: { searchParams: Promise<{ updated?: string; error?: string }> }) {
  await connection();
  const params = await searchParams;
  const supabase = await createClient();
  const [{ data, error }, { data: products, error: productsError }] = await Promise.all([
    supabase.from("marketplace_settings").select("id,platform_fee_rate,updated_at").eq("id", 1).maybeSingle(),
    supabase.from("website_products").select("category").not("category", "is", null).limit(1000),
  ]);
  const categories = [...new Set((products || []).map((product) => product.category?.trim()).filter((category): category is string => Boolean(category)))].sort((a, b) => a.localeCompare(b));
  return <><AdminPageIntro eyebrow="Workspace configuration" title="Platform settings" description="Manage settings available in the connected marketplace database." /><AdminFlash updated={params.updated} error={params.error || (error ? "Marketplace settings could not be loaded." : productsError ? "Product categories could not be loaded." : undefined)} /><AdminPanel title="Platform commission" description="This is the existing commission value. Review your policies before changing the rate.">{data ? <form action={updateMarketplaceCommission} className="admin-form admin-settings-form"><label htmlFor="platform_fee_rate">Commission rate (%)</label><input id="platform_fee_rate" name="platform_fee_rate" type="number" min="0" max="50" step="0.01" required defaultValue={data.platform_fee_rate} /><p>Current rate: {data.platform_fee_rate}%. Last updated {formatAdminDate(data.updated_at)}.</p><button className="admin-button is-primary" type="submit">Save commission</button></form> : <div className="admin-state"><strong>Settings not configured</strong><p>The existing marketplace_settings row with id 1 was not found. Add the intended settings row before changing commission.</p></div>}</AdminPanel><AdminPanel title="Product categories" description="Categories currently used by marketplace listings.">{categories.length ? <div className="admin-category-list">{categories.map((category) => <span key={category}>{category}</span>)}</div> : <div className="admin-state"><strong>No categories in use</strong><p>Categories are stored directly on product records. Dedicated category management needs an agreed schema change.</p></div>}</AdminPanel><AdminPanel title="Payment instructions and platform information" description="Configuration storage is not present in the current marketplace_settings schema."><div className="admin-state"><strong>Not configured in this database</strong><p>The existing settings table contains only the commission rate. Payment instructions and editable platform information need a reviewed additive schema migration before this page can safely save them.</p></div></AdminPanel></>;
}
