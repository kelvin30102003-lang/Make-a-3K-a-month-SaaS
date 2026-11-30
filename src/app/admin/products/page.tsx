import { Suspense } from "react";
import AdminAction from "@/components/admin/admin-action";
import { AdminFlash, AdminPageIntro, AdminPanel, AdminPagination, AdminStatus, formatAdminDate, formatAdminMoney } from "@/components/admin/admin-ui";
import { moderateProduct } from "@/app/admin/actions";
import PlatformProductControls from "@/components/admin/platform-product-controls";
import { createClient } from "@/utils/supabase/server";
import { safeExternalHref } from "@/components/dashboard/dashboard-ui";
import { connection } from "next/server";

export default function ProductsPage({ searchParams }: { searchParams: Promise<{ q?: string; product?: string; owner?: string; status?: string; page?: string; updated?: string; error?: string }> }) {
  return <Suspense fallback={<div className="admin-loading">Loading products…</div>}><ProductsData searchParams={searchParams} /></Suspense>;
}

async function ProductsData({ searchParams }: { searchParams: Promise<{ q?: string; product?: string; owner?: string; status?: string; page?: string; updated?: string; error?: string }> }) {
  await connection();
  const params = await searchParams;
  const query = params.q?.trim() || "";
  const owner = params.owner || "all";
  const status = params.status || "all";
  const page = Math.max(1, Number.parseInt(params.page || "1", 10) || 1);
  const pageSize = 25;
  const supabase = await createClient();
  let request = supabase.from("website_products").select("id,name,slug,category,product_type,price,currency,thumbnail_url,seller_id,ownership_type,approval_status,is_active,created_at", { count: "exact" }).order("created_at", { ascending: false }).range((page - 1) * pageSize, page * pageSize - 1);
  if (query) request = request.ilike("name", `%${query}%`);
  if (owner === "platform") request = request.eq("ownership_type", "platform");
  if (owner === "developer") request = request.eq("ownership_type", "developer");
  if (["draft", "pending", "approved", "rejected", "suspended"].includes(status)) request = request.eq("approval_status", status);
  const { data, error, count } = await request;
  const pages = Math.max(1, Math.ceil((count || 0) / pageSize));
  const rows = await Promise.all((data || []).map(async (product) => {
    const value = product.thumbnail_url;
    const thumbnailUrl = value && !/^https?:\/\//i.test(value)
      ? (await supabase.storage.from("marketplace-products").createSignedUrl(value, 300)).data?.signedUrl || null
      : value;
    return { ...product, adminThumbnailUrl: thumbnailUrl };
  }));
  const selected = params.product ? await supabase.from("website_products").select("id,name,slug,description,category,product_type,price,currency,features,preview_url,demo_url,download_instructions").eq("id", params.product).maybeSingle() : { data: null };
  const { data: files } = selected.data ? await supabase.from("product_files").select("id,storage_path,file_name,file_size_bytes,mime_type,version,is_primary").eq("product_id", selected.data.id).order("created_at", { ascending: false }) : { data: [] };
  const fileLinks = await Promise.all((files || []).map(async (file) => {
    const { data: signed } = await supabase.storage.from("marketplace-products").createSignedUrl(file.storage_path, 300);
    return { ...file, url: signed?.signedUrl || null };
  }));
  const ids = [...new Set(rows.map((product) => product.seller_id).filter((id): id is string => Boolean(id)))];
  const { data: profiles } = ids.length ? await supabase.from("profiles").select("id,full_name").in("id", ids) : { data: [] };
  const names = new Map((profiles || []).map((profile) => [profile.id, profile.full_name || "Marketplace seller"]));
  return <>
    <AdminPageIntro eyebrow="Catalog" title="Products" description="Manage platform products and review third-party marketplace listings." actionHref="/admin/products/new" actionLabel="Add product" />
    <AdminFlash updated={params.updated} error={params.error || (error ? "Products could not be loaded. Check the marketplace schema and row access." : undefined)} />
    {selected.data && <AdminPanel title={selected.data.name} description={`${selected.data.category || "Uncategorized"} · ${selected.data.product_type} · ${formatAdminMoney(selected.data.price, selected.data.currency)}`}><div className="admin-product-detail"><p>{selected.data.description || "No product description."}</p>{safeExternalHref(selected.data.preview_url) && <a href={safeExternalHref(selected.data.preview_url) || undefined} target="_blank" rel="noreferrer">Preview ↗</a>}{safeExternalHref(selected.data.demo_url) && <a href={safeExternalHref(selected.data.demo_url) || undefined} target="_blank" rel="noreferrer">Open demo ↗</a>}{selected.data.download_instructions && <p>{selected.data.download_instructions}</p>}<h4>Private product files</h4>{fileLinks.length ? <ul>{fileLinks.map((file) => <li key={file.id}>{file.url ? <a href={file.url}>{file.file_name}</a> : file.file_name} <span>{file.version || "Latest"}{file.file_size_bytes ? ` · ${Math.ceil(file.file_size_bytes / 1024)} KB` : ""}</span></li>)}</ul> : <p>No product files attached.</p>}</div></AdminPanel>}
    <AdminPanel title="Product listings" description={`${count ?? rows.length} products`}>
      <form className="admin-toolbar" method="get"><input name="q" defaultValue={query} placeholder="Search product name" aria-label="Search product name" /><select name="owner" defaultValue={owner} aria-label="Filter product owner"><option value="all">All ownership</option><option value="platform">Platform products</option><option value="developer">Developer products</option></select><select name="status" defaultValue={status} aria-label="Filter approval status"><option value="all">All statuses</option><option value="draft">Draft</option><option value="pending">Pending review</option><option value="approved">Approved</option><option value="rejected">Rejected</option><option value="suspended">Suspended</option></select><button className="admin-button" type="submit">Filter</button></form>
      <div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Product</th><th>Ownership</th><th>Seller</th><th>Category</th><th>Type</th><th>Price</th><th>Approval</th><th>Visibility</th><th>Created</th><th>Actions</th></tr></thead><tbody>
        {rows.map((product) => <tr key={product.id}><td><span className="admin-product-title">{product.adminThumbnailUrl && <img className="admin-product-thumb" src={product.adminThumbnailUrl} alt="" loading="lazy" decoding="async" />}<a href={`/websites/${product.slug}`} target="_blank" rel="noreferrer">{product.name}</a><a href={`/admin/products?product=${product.id}${query ? `&q=${encodeURIComponent(query)}` : ""}&owner=${owner}&status=${status}`}>Details</a></span></td><td><AdminStatus value={product.ownership_type === "platform" ? "platform product" : "developer product"} /></td><td>{product.seller_id ? names.get(product.seller_id) : "Platform"}</td><td>{product.category || "—"}</td><td>{product.product_type}</td><td>{formatAdminMoney(product.price, product.currency)}</td><td><AdminStatus value={product.approval_status} /></td><td><AdminStatus value={product.is_active ? "active" : "inactive"} /></td><td>{formatAdminDate(product.created_at)}</td><td>{product.ownership_type === "platform" ? <div className="admin-product-management"><a className="admin-button" href={`/admin/products/${product.id}/edit`}>Edit</a><PlatformProductControls id={product.id} isActive={product.is_active ?? false} status={product.approval_status} /></div> : <div className="admin-inline-actions">
          {product.approval_status === "pending" && <><AdminAction action={moderateProduct} id={product.id} operation="approve" label="Approve" confirm={`Approve ${product.name}?`} variant="primary" /><AdminAction action={moderateProduct} id={product.id} operation="reject" label="Reject" confirm="Reject this product? Enter a reason." fieldName="reason" fieldRequired placeholder="Reason (8+ chars)" variant="danger" /></>}
          {product.approval_status === "approved" && (product.is_active ? <><AdminAction action={moderateProduct} id={product.id} operation="deactivate" label="Deactivate" confirm={`Deactivate ${product.name}?`} /><AdminAction action={moderateProduct} id={product.id} operation="suspend" label="Suspend" confirm={`Suspend ${product.name}?`} variant="danger" /></> : <AdminAction action={moderateProduct} id={product.id} operation="activate" label="Activate" confirm={`Activate ${product.name}?`} variant="primary" />)}
        </div>}</td></tr>)}
        {!error && !rows.length && <tr><td className="admin-table-empty" colSpan={10}>No products found.</td></tr>}
      </tbody></table></div>
      <AdminPagination page={page} pages={pages} hrefForPage={(nextPage) => `/admin/products?page=${nextPage}&q=${encodeURIComponent(query)}&owner=${encodeURIComponent(owner)}&status=${encodeURIComponent(status)}`} />
    </AdminPanel>
  </>;
}
