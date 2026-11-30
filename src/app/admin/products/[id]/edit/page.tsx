import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { AdminPageIntro, AdminPanel } from "@/components/admin/admin-ui";
import PlatformProductForm, { type PlatformProductInitial } from "@/components/admin/platform-product-form";
import { readPlatformProductFeatures } from "@/lib/admin/products";
import { createClient } from "@/utils/supabase/server";

export default function EditPlatformProductPage({ params }: { params: Promise<{ id: string }> }) {
  return <Suspense fallback={<div className="admin-loading">Loading product…</div>}><EditPlatformProductData params={params} /></Suspense>;
}

async function EditPlatformProductData({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const supabase = await createClient();
  const { data: row } = await supabase.from("website_products").select("id,name,slug,description,category,product_type,price,preview_url,demo_url,thumbnail_url,download_instructions,features,version,ownership_type,seller_id").eq("id", id).maybeSingle();
  if (!row || row.ownership_type !== "platform" || row.seller_id !== null) notFound();
  const [{ data: files }, { data: categories }] = await Promise.all([
    supabase.from("product_files").select("id,storage_path,file_name,file_size_bytes,version,is_primary").eq("product_id", id).order("created_at", { ascending: false }),
    supabase.from("website_products").select("category").not("category", "is", null).limit(200),
  ]);
  const metadata = readPlatformProductFeatures(row.features);
  const fileRows = await Promise.all((files || []).map(async (file) => {
    const { data } = await supabase.storage.from("marketplace-products").createSignedUrl(file.storage_path, 300);
    return { ...file, url: data?.signedUrl || null };
  }));
  const thumbnailPreview = row.thumbnail_url && !/^https?:\/\//i.test(row.thumbnail_url) ? (await supabase.storage.from("marketplace-products").createSignedUrl(row.thumbnail_url, 300)).data?.signedUrl || null : row.thumbnail_url;
  const screenshotPreviews = await Promise.all(metadata.screenshots.map(async (path) => ({ path, url: (await supabase.storage.from("marketplace-products").createSignedUrl(path, 300)).data?.signedUrl || null })));
  const initial: PlatformProductInitial = {
    id: row.id,
    name: row.name,
    slug: row.slug,
    shortDescription: metadata.short_description,
    description: row.description || "",
    category: row.category || "",
    productType: row.product_type === "custom_service" ? "custom_service" : "template",
    price: row.price,
    version: row.version || "",
    previewUrl: row.preview_url || "",
    demoUrl: row.demo_url || "",
    thumbnailValue: row.thumbnail_url || "",
    thumbnailPreview,
    installation: row.download_instructions || "",
    features: metadata,
    files: fileRows,
    screenshotPreviews,
  };
  const categoryOptions = [...new Set((categories || []).map((item) => item.category).filter((value): value is string => Boolean(value)))];
  return <>
    <AdminPageIntro eyebrow="Catalog · Platform" title="Edit product" description="Edit product details, uploads, pricing, and published state." actionHref="/admin/products" actionLabel="Back to products" />
    <AdminPanel title={row.name} description="Uploads are added as new file records so prior versions and buyer history remain intact.">
      <PlatformProductForm initial={initial} categories={categoryOptions} />
    </AdminPanel>
  </>;
}
