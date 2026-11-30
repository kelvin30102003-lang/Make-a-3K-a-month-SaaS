import { Suspense } from "react";
import { connection } from "next/server";
import { AdminPageIntro, AdminPanel } from "@/components/admin/admin-ui";
import PlatformProductForm from "@/components/admin/platform-product-form";
import { createClient } from "@/utils/supabase/server";

export default function NewPlatformProductPage() {
  return <Suspense fallback={<div className="admin-loading">Loading product form…</div>}><NewPlatformProductData /></Suspense>;
}

async function NewPlatformProductData() {
  await connection();
  const supabase = await createClient();
  const { data } = await supabase.from("website_products").select("category").not("category", "is", null).limit(200);
  const categories = [...new Set((data || []).map((row) => row.category).filter((value): value is string => Boolean(value)))];
  return <>
    <AdminPageIntro eyebrow="Catalog · Platform" title="Add product" description="Create a product owned and sold by the platform." actionHref="/admin/products" actionLabel="Back to products" />
    <AdminPanel title="New platform product" description="Products begin as private drafts. Publishing records the authenticated admin as approver.">
      <PlatformProductForm categories={categories} />
    </AdminPanel>
  </>;
}
