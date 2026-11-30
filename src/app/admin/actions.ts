"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import type { Json } from "@/types/database.types";

const PLATFORM_PRODUCT_TYPES = ["template", "custom_service"] as const;
const PRODUCT_FILE_LIMIT = 250 * 1024 * 1024;
const PRODUCT_FILE_EXTENSIONS = new Set(["zip", "pdf", "md", "txt", "html", "css", "js", "json", "png", "jpg", "jpeg", "webp", "svg", "docx", "fig", "psd"]);

type ProductFeatures = {
  short_description?: string;
  highlights?: string[];
  screenshots?: string[];
  video_preview_url?: string | null;
  documentation?: string | null;
  changelog?: string | null;
  [key: string]: Json | undefined;
};

function productFeatures(value: Json | null): ProductFeatures {
  return value && typeof value === "object" && !Array.isArray(value) ? value as ProductFeatures : {};
}

function httpsOrEmpty(value: string) {
  if (!value) return true;
  try { return ["https:", "http:"].includes(new URL(value).protocol); } catch { return false; }
}

function validProductPath(id: string, path: string) {
  if (!path.startsWith(`${id}/`) || path.length > 500) return false;
  const fileName = path.slice(id.length + 1);
  if (!fileName || fileName.includes("/") || fileName.includes("\\") || fileName === "." || fileName === "..") return false;
  const extension = fileName.split(".").pop()?.toLowerCase();
  return Boolean(extension && PRODUCT_FILE_EXTENSIONS.has(extension));
}

async function adminPlatformProduct(supabase: Awaited<ReturnType<typeof createClient>>, id: string) {
  return supabase.from("website_products").select("id,product_type,features,thumbnail_url").eq("id", id).eq("ownership_type", "platform").is("seller_id", null).maybeSingle();
}

export async function savePlatformProduct(formData: FormData): Promise<{ productId?: string; error?: string }> {
  const { supabase } = await adminContext();
  const id = value(formData, "id");
  const name = value(formData, "name");
  const slug = value(formData, "slug").toLowerCase();
  const shortDescription = value(formData, "short_description");
  const description = value(formData, "description");
  const category = value(formData, "category");
  const productType = value(formData, "product_type");
  const version = value(formData, "version");
  const price = Number(value(formData, "price"));
  const previewUrl = value(formData, "preview_url");
  const demoUrl = value(formData, "demo_url");
  const thumbnailUrl = value(formData, "thumbnail_url");
  const installation = value(formData, "download_instructions");
  const highlights = value(formData, "highlights").split("\n").map((item) => item.trim()).filter(Boolean).slice(0, 30);
  const documentation = value(formData, "documentation");
  const changelog = value(formData, "changelog");

  if (id && !validId(id)) return { error: "Invalid product id." };
  if (!name || name.length > 150) return { error: "Product name is required and must be under 150 characters." };
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 120) return { error: "Use a unique lowercase slug with letters, numbers, and hyphens." };
  if (!shortDescription || shortDescription.length > 240) return { error: "Add a short description of no more than 240 characters." };
  if (!description || description.length > 20000) return { error: "Add a product description under 20,000 characters." };
  if (!category || category.length > 80) return { error: "Add a category under 80 characters." };
  if (!(PLATFORM_PRODUCT_TYPES as readonly string[]).includes(productType)) return { error: "This database supports only Template and Custom Website Service product types." };
  if (!Number.isFinite(price) || price < 0 || price > 1000000000000) return { error: "Enter a valid MMK price." };
  if (version.length > 40) return { error: "Version must be no longer than 40 characters." };
  if (!httpsOrEmpty(previewUrl) || !httpsOrEmpty(demoUrl) || !httpsOrEmpty(thumbnailUrl)) return { error: "Preview, demo, and thumbnail URLs must use HTTP or HTTPS." };
  if (installation.length > 10000 || documentation.length > 20000 || changelog.length > 10000) return { error: "Instructions, documentation, or changelog are too long." };

  const baseFeatures = id ? await adminPlatformProduct(supabase, id) : null;
  if (id && (baseFeatures?.error || !baseFeatures?.data)) return { error: "Platform product not found or you do not have access." };
  const existing = baseFeatures?.data ? productFeatures(baseFeatures.data.features) : {};
  const features: ProductFeatures = {
    ...existing,
    short_description: shortDescription,
    highlights,
    video_preview_url: value(formData, "video_preview_url") || null,
    documentation: documentation || null,
    changelog: changelog || null,
  };
  if (!httpsOrEmpty(String(features.video_preview_url || ""))) return { error: "Video preview URL must use HTTP or HTTPS." };

  if (id) {
    const { data, error } = await supabase.from("website_products").update({ name, slug, description, category, product_type: productType, price, currency: "MMK", features, version: version || null, download_instructions: installation || null, preview_url: previewUrl || null, demo_url: demoUrl || null, thumbnail_url: thumbnailUrl || baseFeatures?.data?.thumbnail_url || null }).eq("id", id).eq("ownership_type", "platform").is("seller_id", null).select("id").maybeSingle();
    if (error || !data) return { error: "Product changes could not be saved. Confirm the slug is unique and try again." };
    revalidatePath("/admin/products");
    revalidatePath(`/admin/products/${id}/edit`);
    return { productId: id };
  }

  const { data, error } = await supabase.from("website_products").insert({ name, slug, description, category, product_type: productType, price, currency: "MMK", features, version: version || null, download_instructions: installation || null, preview_url: previewUrl || null, demo_url: demoUrl || null, thumbnail_url: thumbnailUrl || null, ownership_type: "platform", seller_id: null, approval_status: "draft", approved_by: null, approved_at: null, is_active: false }).select("id").single();
  if (error || !data) return { error: "Product draft could not be created. Confirm the slug is unique and the marketplace schema is current." };
  revalidatePath("/admin/products");
  return { productId: data.id };
}

export async function savePlatformProductAssets(productId: string, payload: string): Promise<{ error?: string }> {
  const { supabase } = await adminContext();
  if (!validId(productId)) return { error: "Invalid product id." };
  const { data: product, error: readError } = await adminPlatformProduct(supabase, productId);
  if (readError || !product) return { error: "Platform product not found." };
  let assets: { thumbnail?: string | null; screenshots?: string[] };
  try { assets = JSON.parse(payload) as typeof assets; } catch { return { error: "Invalid product media data." }; }
  const thumbnail = typeof assets.thumbnail === "string" ? assets.thumbnail : null;
  const screenshots = Array.isArray(assets.screenshots) ? [...new Set(assets.screenshots)].slice(0, 12) : [];
  if (thumbnail && !validProductPath(productId, thumbnail)) return { error: "Invalid thumbnail path." };
  if (screenshots.some((path) => !validProductPath(productId, path))) return { error: "Invalid screenshot path." };
  const requestedPaths = [...(thumbnail ? [thumbnail] : []), ...screenshots];
  if (requestedPaths.length) {
    const { data: objects, error } = await supabase.storage.from("marketplace-products").list(productId, { limit: 1000 });
    const imageInfo = new Map(requestedPaths.map((path) => [path, { ext: path.split(".").pop()?.toLowerCase(), object: objects?.find((item) => `${productId}/${item.name}` === path) }]));
    if (error || [...imageInfo.values()].some(({ ext, object }) => !object || !["png", "jpg", "jpeg", "webp"].includes(ext || "") || (object.metadata?.size != null && object.metadata.size > 15 * 1024 * 1024) || !["image/png", "image/jpeg", "image/webp"].includes(String(object.metadata?.mimetype || "")))) return { error: "One or more uploaded images are invalid, too large, or could not be verified." };
  }
  const features = { ...productFeatures(product.features), screenshots };
  const { error } = await supabase.from("website_products").update({ features, thumbnail_url: thumbnail }).eq("id", productId).eq("ownership_type", "platform").is("seller_id", null);
  if (error) return { error: "Product media could not be saved." };
  const oldFeatures = productFeatures(product.features);
  const removedPaths = [...new Set([product.thumbnail_url, ...(oldFeatures.screenshots || [])].filter((path): path is string => typeof path === "string" && validProductPath(productId, path) && path !== thumbnail && !screenshots.includes(path)))];
  if (removedPaths.length) {
    const { data: referenced } = await supabase.from("product_files").select("storage_path").eq("product_id", productId).in("storage_path", removedPaths);
    const stillUsed = new Set((referenced || []).map((file) => file.storage_path));
    const safeToRemove = removedPaths.filter((path) => !stillUsed.has(path));
    if (safeToRemove.length) await supabase.storage.from("marketplace-products").remove(safeToRemove);
  }
  revalidatePath("/admin/products");
  return {};
}

export async function attachPlatformProductFile(input: { productId: string; path: string; fileName: string; fileSize: number; mimeType: string; version: string; primary: boolean }): Promise<{ error?: string }> {
  const { supabase } = await adminContext();
  if (!validId(input.productId) || !validProductPath(input.productId, input.path)) return { error: "Invalid product file path." };
  if (!input.fileName || input.fileName.length > 240 || input.fileName.includes("/") || input.fileName.includes("\\")) return { error: "Invalid file name." };
  if (!Number.isInteger(input.fileSize) || input.fileSize < 1 || input.fileSize > PRODUCT_FILE_LIMIT) return { error: "Files must be smaller than 250 MB." };
  if (input.version.length > 40) return { error: "Version must be no longer than 40 characters." };
  const { data: product } = await adminPlatformProduct(supabase, input.productId);
  if (!product) return { error: "Platform product not found." };
  const extension = input.fileName.split(".").pop()?.toLowerCase();
  if (!extension || !PRODUCT_FILE_EXTENSIONS.has(extension) || input.path.split(".").pop()?.toLowerCase() !== extension) return { error: "Unsupported file type or mismatched file name." };
  if (extension === "zip" && input.mimeType !== "application/zip" && input.mimeType !== "application/x-zip-compressed" && input.mimeType !== "application/octet-stream") return { error: "ZIP file content type does not match its extension." };
  const { data: objects, error: listError } = await supabase.storage.from("marketplace-products").list(input.productId, { limit: 1000 });
  const stored = objects?.find((object) => `${input.productId}/${object.name}` === input.path);
  if (listError || !stored || (stored.metadata?.size != null && stored.metadata.size !== input.fileSize) || (stored.metadata?.size != null && stored.metadata.size > PRODUCT_FILE_LIMIT)) return { error: "Uploaded file could not be verified or exceeds the file size limit." };
  if (input.primary) {
    const { error } = await supabase.from("product_files").update({ is_primary: false }).eq("product_id", input.productId);
    if (error) return { error: "The current primary file could not be updated." };
  }
  const { error } = await supabase.from("product_files").insert({ product_id: input.productId, storage_path: input.path, file_name: input.fileName, file_size_bytes: input.fileSize, mime_type: input.mimeType || null, version: input.version || null, is_primary: input.primary });
  if (error) return { error: "File details could not be saved. The uploaded file remains private; retry or remove it before continuing." };
  revalidatePath("/admin/products");
  return {};
}

export async function setPrimaryPlatformProductFile(productId: string, fileId: string): Promise<{ error?: string }> {
  const { supabase } = await adminContext();
  if (!validId(productId) || !validId(fileId)) return { error: "Invalid product file selection." };
  const { data: product } = await adminPlatformProduct(supabase, productId);
  if (!product) return { error: "Platform product not found." };
  const { data: file, error } = await supabase.from("product_files").select("id").eq("id", fileId).eq("product_id", productId).maybeSingle();
  if (error || !file) return { error: "That file is not attached to this product." };
  const { error: clearError } = await supabase.from("product_files").update({ is_primary: false }).eq("product_id", productId);
  if (clearError) return { error: "The primary file could not be changed." };
  const { error: setError } = await supabase.from("product_files").update({ is_primary: true }).eq("id", fileId).eq("product_id", productId);
  if (setError) return { error: "The selected file could not be made primary." };
  revalidatePath("/admin/products");
  return {};
}

export async function cleanupUnregisteredPlatformUpload(productId: string, path: string): Promise<void> {
  const { supabase } = await adminContext();
  if (!validId(productId) || !validProductPath(productId, path)) return;
  const { data: product } = await adminPlatformProduct(supabase, productId);
  if (!product) return;
  const { data: attachment } = await supabase.from("product_files").select("id").eq("storage_path", path).maybeSingle();
  if (attachment) return;
  const { data: productState } = await supabase.from("website_products").select("thumbnail_url,features").eq("id", productId).maybeSingle();
  if (productState?.thumbnail_url === path || productFeatures(productState?.features || null).screenshots?.includes(path)) return;
  await supabase.storage.from("marketplace-products").remove([path]);
}

export async function publishPlatformProduct(productId: string): Promise<{ error?: string }> {
  const { supabase, user } = await adminContext();
  if (!validId(productId)) return { error: "Invalid product id." };
  const { data: product, error: readError } = await adminPlatformProduct(supabase, productId);
  if (readError || !product) return { error: "Platform product not found." };
  if (product.product_type === "template") {
    const { data: files, error } = await supabase.from("product_files").select("id,is_primary").eq("product_id", productId);
    if (error || !files?.some((file) => file.is_primary)) return { error: "Add a downloadable file and mark one as primary before publishing this template." };
  }
  const { data, error } = await supabase.from("website_products").update({ ownership_type: "platform", seller_id: null, approval_status: "approved", is_active: true, approved_by: user.id, approved_at: new Date().toISOString() }).eq("id", productId).eq("ownership_type", "platform").is("seller_id", null).in("approval_status", ["draft", "approved", "rejected", "suspended"]).select("id").maybeSingle();
  if (error || !data) return { error: "Product could not be published." };
  revalidatePath("/admin/products");
  revalidatePath("/admin");
  return {};
}

export async function updatePlatformProductVisibility(productId: string, operation: "unpublish" | "archive"): Promise<{ error?: string }> {
  const { supabase } = await adminContext();
  if (!validId(productId) || !["unpublish", "archive"].includes(operation)) return { error: "Invalid product action." };
  const update = operation === "archive" ? { is_active: false, approval_status: "suspended" } : { is_active: false };
  const { data, error } = await supabase.from("website_products").update(update).eq("id", productId).eq("ownership_type", "platform").is("seller_id", null).select("id").maybeSingle();
  if (error || !data) return { error: "Product visibility could not be changed." };
  revalidatePath("/admin/products");
  revalidatePath("/admin");
  return {};
}

export async function deletePlatformProduct(productId: string): Promise<{ error?: string }> {
  const { supabase } = await adminContext();
  if (!validId(productId)) return { error: "Invalid product id." };
  const { data: product, error: readError } = await supabase.from("website_products").select("id,features,thumbnail_url").eq("id", productId).eq("ownership_type", "platform").is("seller_id", null).maybeSingle();
  if (readError || !product) return { error: "Platform product not found." };
  const { error: unpublishError } = await supabase.from("website_products").update({ is_active: false }).eq("id", productId).eq("ownership_type", "platform").is("seller_id", null);
  if (unpublishError) return { error: "Product could not be unpublished before deletion." };
  const [{ count: orders, error: ordersError }, { count: reviews, error: reviewsError }, { count: websites, error: websitesError }, { data: files, error: filesError }] = await Promise.all([
    supabase.from("order_items").select("id", { count: "exact", head: true }).eq("product_id", productId),
    supabase.from("product_reviews").select("id", { count: "exact", head: true }).eq("product_id", productId),
    supabase.from("client_websites").select("id", { count: "exact", head: true }).eq("product_id", productId),
    supabase.from("product_files").select("storage_path").eq("product_id", productId),
  ]);
  if (ordersError || reviewsError || websitesError || filesError) return { error: "Product dependencies could not be checked. The product has been unpublished and was preserved." };
  if ((orders || 0) > 0 || (reviews || 0) > 0 || (websites || 0) > 0) return { error: "This product has order, review, or customer website history. It has been unpublished and preserved; use Archive to retain its record." };
  const features = productFeatures(product.features);
  const paths = [...new Set([...(files || []).map((file) => file.storage_path), product.thumbnail_url, ...(features.screenshots || [])].filter((path): path is string => Boolean(path && validProductPath(productId, path))))];
  if (paths.length) {
    const { error } = await supabase.storage.from("marketplace-products").remove(paths);
    if (error) return { error: "Private files could not be removed. The product remains unpublished and is safe to retry." };
  }
  const { data, error } = await supabase.from("website_products").delete().eq("id", productId).eq("ownership_type", "platform").is("seller_id", null).select("id").maybeSingle();
  if (error || !data) return { error: "Product deletion failed after private files were removed; the unpublished record was preserved." };
  revalidatePath("/admin/products");
  revalidatePath("/admin");
  return {};
}

type Route = "products" | "developer-applications" | "developers" | "payments" | "payouts" | "settings";

function value(formData: FormData, key: string) { return String(formData.get(key) || "").trim(); }
function validId(id: string) { return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(id); }

async function adminContext() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  const { data: isAdmin, error } = await supabase.rpc("is_admin");
  if (error || !isAdmin) redirect("/dashboard");
  return { supabase, user };
}

function finish(route: Route, state: "updated" | "error", message: string): never {
  revalidatePath(`/admin/${route}`);
  if (route === "developer-applications") revalidatePath("/admin/developers");
  if (route === "payments") { revalidatePath("/admin/orders"); revalidatePath("/admin/transactions"); revalidatePath("/admin"); }
  if (route === "payouts") { revalidatePath("/admin/transactions"); revalidatePath("/admin"); }
  if (route === "settings") revalidatePath("/admin");
  redirect(`/admin/${route}?${state}=${encodeURIComponent(message)}`);
}

export async function moderateProduct(formData: FormData) {
  const { supabase, user } = await adminContext();
  const id = value(formData, "id");
  const action = value(formData, "action");
  const reason = value(formData, "reason");
  if (!validId(id) || !["approve", "reject", "suspend", "activate", "deactivate"].includes(action)) finish("products", "error", "Invalid product action.");

  const { data: product, error: readError } = await supabase.from("website_products").select("id,approval_status,is_active,ownership_type").eq("id", id).maybeSingle();
  if (readError || !product || product.ownership_type !== "developer") finish("products", "error", "Only developer products can use the review controls.");

  if (action === "approve" || action === "reject") {
    if (product.approval_status !== "pending") finish("products", "error", "Only pending products can be reviewed.");
    if (action === "reject" && reason.length < 8) finish("products", "error", "Enter a rejection reason of at least 8 characters.");
    const update = action === "approve"
      ? { approval_status: "approved", approved_by: user.id, approved_at: new Date().toISOString(), rejection_reason: null }
      : { approval_status: "rejected", approved_by: user.id, approved_at: new Date().toISOString(), rejection_reason: reason };
    const { data, error } = await supabase.from("website_products").update(update).eq("id", id).eq("ownership_type", "developer").eq("approval_status", "pending").select("id").maybeSingle();
    if (error || !data) finish("products", "error", "Product review could not be saved. It may have changed; refresh and try again.");
    finish("products", "updated", action === "approve" ? "Product approved." : "Product rejected.");
  }

  if (action === "suspend") {
    const { data, error } = await supabase.from("website_products").update({ approval_status: "suspended", is_active: false }).eq("id", id).eq("ownership_type", "developer").eq("approval_status", "approved").select("id").maybeSingle();
    if (error || !data) finish("products", "error", "Only approved products can be suspended.");
    finish("products", "updated", "Product suspended.");
  }

  if (product.approval_status !== "approved") finish("products", "error", "Only approved products can be activated or deactivated.");
  const isActive = action === "activate";
  const { data, error } = await supabase.from("website_products").update({ is_active: isActive }).eq("id", id).eq("ownership_type", "developer").eq("approval_status", "approved").select("id").maybeSingle();
  if (error || !data) finish("products", "error", "Product status could not be updated.");
  finish("products", "updated", isActive ? "Product activated." : "Product deactivated.");
}

export async function reviewDeveloperApplication(formData: FormData) {
  const { supabase, user } = await adminContext();
  const id = value(formData, "id");
  const action = value(formData, "action");
  const reason = value(formData, "reason");
  if (!validId(id) || !["approve", "reject"].includes(action)) finish("developer-applications", "error", "Invalid application action.");
  if (action === "reject" && reason.length < 8) finish("developer-applications", "error", "Enter a rejection reason of at least 8 characters.");
  const update = action === "approve"
    ? { application_status: "approved", reviewed_by: user.id, reviewed_at: new Date().toISOString(), rejection_reason: null }
    : { application_status: "rejected", reviewed_by: user.id, reviewed_at: new Date().toISOString(), rejection_reason: reason };
  const { data, error } = await supabase.from("developer_profiles").update(update).eq("id", id).eq("application_status", "pending").select("id").maybeSingle();
  if (error || !data) finish("developer-applications", "error", "Application could not be reviewed. It may have changed; refresh and try again.");
  finish("developer-applications", "updated", action === "approve" ? "Developer approved." : "Application rejected.");
}

export async function moderateDeveloper(formData: FormData) {
  const { supabase, user } = await adminContext();
  const id = value(formData, "id");
  if (!validId(id)) finish("developers", "error", "Invalid developer record.");
  const { data, error } = await supabase.from("developer_profiles").update({ application_status: "suspended", reviewed_by: user.id, reviewed_at: new Date().toISOString() }).eq("id", id).eq("application_status", "approved").select("id").maybeSingle();
  if (error || !data) finish("developers", "error", "Only approved developers can be suspended.");
  finish("developers", "updated", "Developer suspended.");
}

export async function reviewPayment(formData: FormData) {
  const { supabase, user } = await adminContext();
  const id = value(formData, "id");
  const action = value(formData, "action");
  const reason = value(formData, "reason");
  if (!validId(id) || !["approve", "reject"].includes(action)) finish("payments", "error", "Invalid payment action.");
  if (action === "reject" && reason.length < 8) finish("payments", "error", "Enter a rejection reason of at least 8 characters.");
  const { data, error } = await supabase.from("payments").update({ status: action === "approve" ? "approved" : "rejected", reviewed_by: user.id, reviewed_at: new Date().toISOString(), admin_note: action === "reject" ? reason : null }).eq("id", id).eq("status", "pending").select("id").maybeSingle();
  if (error || !data) finish("payments", "error", "Payment could not be reviewed. It may have changed; refresh the queue.");
  finish("payments", "updated", action === "approve" ? "Payment approved and order updated." : "Payment rejected.");
}

export async function reviewPayout(formData: FormData) {
  const { supabase, user } = await adminContext();
  const id = value(formData, "id");
  const action = value(formData, "action");
  const note = value(formData, "note");
  const expected = value(formData, "expected");
  if (!validId(id) || !["approve", "reject", "paid"].includes(action)) finish("payouts", "error", "Invalid payout action.");
  if (action === "reject" && note.length < 8) finish("payouts", "error", "Add a note of at least 8 characters when rejecting a payout.");
  const nextStatus = action === "approve" ? "approved" : action === "reject" ? "rejected" : "paid";
  const allowed = action === "paid" ? "approved" : "pending";
  if (expected !== allowed) finish("payouts", "error", "Invalid payout state transition.");
  const update = action === "paid"
    ? { status: "paid", reviewed_by: user.id, reviewed_at: new Date().toISOString(), paid_at: new Date().toISOString(), admin_note: note || null }
    : { status: nextStatus, reviewed_by: user.id, reviewed_at: new Date().toISOString(), admin_note: note || null };
  const { data, error } = await supabase.from("seller_payouts").update(update).eq("id", id).eq("status", allowed).select("id").maybeSingle();
  if (error || !data) finish("payouts", "error", "Payout update failed. The payout may have changed or the seller balance may be insufficient.");
  finish("payouts", "updated", action === "paid" ? "Payout marked paid and recorded in the ledger." : action === "approve" ? "Payout approved." : "Payout rejected.");
}

export async function updateMarketplaceCommission(formData: FormData) {
  const { supabase } = await adminContext();
  const rawRate = value(formData, "platform_fee_rate");
  const rate = Number(rawRate);
  if (!rawRate || !Number.isFinite(rate) || rate < 0 || rate > 50 || !/^\d{1,2}(\.\d{1,2})?$/.test(rawRate)) finish("settings", "error", "Enter a commission rate from 0 to 50 with up to two decimal places.");
  const { data, error } = await supabase.from("marketplace_settings").update({ platform_fee_rate: rate, updated_at: new Date().toISOString() }).eq("id", 1).select("id").maybeSingle();
  if (error || !data) finish("settings", "error", "Marketplace commission could not be saved.");
  finish("settings", "updated", "Marketplace commission updated.");
}

export async function saveCompanyContent(formData: FormData): Promise<{ error?: string; saved?: string }> {
  const { supabase } = await adminContext();
  const key = value(formData, "key");
  const raw = value(formData, "data");
  if (!["team", "roadmap", "careers"].includes(key)) return { error: "Unknown company content section." };
  let data: unknown;
  try { data = JSON.parse(raw); } catch { return { error: "Enter valid JSON before saving." }; }
  if (!Array.isArray(data) || data.length > 100) return { error: "Content must be a JSON array with at most 100 entries." };
  const required = key === "team" ? ["name", "role", "bio"] : key === "careers" ? ["title", "location", "type", "description", "apply_url"] : ["number", "year", "title", "status", "side", "milestones"];
  if (data.some((item) => !item || typeof item !== "object" || required.some((field) => !(field in item)))) return { error: `Every ${key} item must include: ${required.join(", ")}.` };
  if (key === "roadmap" && data.some((item) => !["left", "right"].includes(item.side) || !Array.isArray(item.milestones) || item.milestones.some((milestone: unknown) => typeof milestone !== "string"))) return { error: "Roadmap side must be left or right, and milestones must be strings." };
  if (key === "team" && data.some((item) => [item.image, item.linkedin].some((url) => url && !httpsOrEmpty(url)))) return { error: "Team image and LinkedIn links must use HTTP or HTTPS." };
  if (key === "team" && data.some((item) => item.status && !["Active", "Inactive"].includes(item.status))) return { error: "Team status must be Active or Inactive." };
  if (key === "careers" && data.some((item) => {
    const url = item.apply_url;
    if (!url) return false;
    try { return !["https:", "http:", "mailto:"].includes(new URL(url).protocol); } catch { return true; }
  })) return { error: "Application links must use HTTP, HTTPS, or mailto." };
  if (key === "careers" && data.some((item) => item.status && !["Draft", "Published", "Closed"].includes(item.status))) return { error: "Job status must be Draft, Published, or Closed." };
  const { error } = await supabase.from("company_content").upsert({ key: key as "team" | "roadmap" | "careers", data: data as Json, updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (error) return { error: "Could not save company content. Apply the company content migration and try again." };
  revalidatePath("/admin/company");
  revalidatePath("/team"); revalidatePath("/careers"); revalidatePath("/roadmap");
  return { saved: key };
}

export async function loadCompanyContent(): Promise<{ data?: Partial<Record<"team" | "roadmap" | "careers", Json>>; error?: string }> {
  const { supabase } = await adminContext();
  const { data, error } = await supabase.from("company_content").select("key,data");
  if (error) return { error: "Company content could not be loaded. Check the migration and try again." };
  const content: Partial<Record<"team" | "roadmap" | "careers", Json>> = {};
  for (const item of data || []) content[item.key] = item.data;
  return { data: content };
}
