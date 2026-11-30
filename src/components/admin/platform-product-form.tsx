"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent, type ChangeEvent } from "react";
import { Upload } from "tus-js-client";
import { createClient } from "@/utils/supabase/client";
import { attachPlatformProductFile, cleanupUnregisteredPlatformUpload, publishPlatformProduct, savePlatformProduct, savePlatformProductAssets, setPrimaryPlatformProductFile } from "@/app/admin/actions";
import { safeFileName, type PlatformProductFeatures } from "@/lib/admin/products";

type ExistingFile = { id: string; file_name: string; version: string | null; file_size_bytes: number | null; is_primary: boolean; url: string | null };

export type PlatformProductInitial = {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  category: string;
  productType: "template" | "custom_service";
  price: number;
  version: string;
  previewUrl: string;
  demoUrl: string;
  thumbnailValue: string;
  thumbnailPreview: string | null;
  installation: string;
  features: PlatformProductFeatures;
  files: ExistingFile[];
  screenshotPreviews: { path: string; url: string | null }[];
};

const DOWNLOAD_LIMIT = 250 * 1024 * 1024;
const MEDIA_LIMIT = 15 * 1024 * 1024;
const DOWNLOAD_EXTENSIONS = new Set(["zip", "pdf", "md", "txt", "html", "css", "js", "json", "docx", "fig", "psd"]);
const IMAGE_TYPES = new Map([["png", "image/png"], ["jpg", "image/jpeg"], ["jpeg", "image/jpeg"], ["webp", "image/webp"]]);

function fileExtension(file: File) { return file.name.split(".").pop()?.toLowerCase() || ""; }

function makeStoragePath(productId: string, file: File) {
  return `${productId}/${crypto.randomUUID()}-${safeFileName(file.name)}`;
}

async function uploadPrivateFile(file: File, productId: string, onProgress: (percent: number) => void) {
  const supabase = createClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session?.access_token) throw new Error("Your admin session expired. Sign in again and retry.");
  const path = makeStoragePath(productId, file);
  const endpoint = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/upload/resumable`;
  await new Promise<void>((resolve, reject) => {
    const upload = new Upload(file, {
      endpoint,
      retryDelays: [0, 1000, 3000, 5000, 10000],
      headers: {
        authorization: `Bearer ${session.access_token}`,
        apikey: process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "",
      },
      uploadDataDuringCreation: true,
      removeFingerprintOnSuccess: true,
      chunkSize: 6 * 1024 * 1024,
      metadata: { bucketName: "marketplace-products", objectName: path, contentType: file.type || "application/octet-stream", cacheControl: "3600" },
      onError: reject,
      onProgress: (sent, total) => onProgress(total ? Math.round(sent / total * 100) : 0),
      onSuccess: () => resolve(),
    });
    upload.start();
  });
  return path;
}

export default function PlatformProductForm({ initial, categories = [] }: { initial?: PlatformProductInitial; categories?: string[] }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [progress, setProgress] = useState(0);
  const [slug, setSlug] = useState(initial?.slug || "");
  const [slugEdited, setSlugEdited] = useState(Boolean(initial));
  const [primaryChoice, setPrimaryChoice] = useState(initial?.files.find((file) => file.is_primary)?.id ? `existing:${initial.files.find((file) => file.is_primary)!.id}` : "new:0");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [keptScreenshots, setKeptScreenshots] = useState<string[]>(initial?.features.screenshots || []);
  const [keepThumbnail, setKeepThumbnail] = useState(true);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setMessage("");
    const form = event.currentTarget;
    const sourceInput = form.elements.namedItem("download_files") as HTMLInputElement;
    const thumbnailInput = form.elements.namedItem("thumbnail_file") as HTMLInputElement;
    const screenshotInput = form.elements.namedItem("screenshot_files") as HTMLInputElement;
    const sourceFiles = Array.from(sourceInput.files || []);
    const thumbnailFile = thumbnailInput.files?.[0] || null;
    const screenshotFiles = Array.from(screenshotInput.files || []);
    const submitter = (event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const publishOnSave = submitter?.value === "true";

    for (const file of sourceFiles) {
      if (file.size > DOWNLOAD_LIMIT || file.size === 0) { setError(`${file.name} must be smaller than 250 MB.`); return; }
      if (!DOWNLOAD_EXTENSIONS.has(fileExtension(file))) { setError(`${file.name} has an unsupported downloadable file type.`); return; }
      if (fileExtension(file) === "zip") {
        const header = new Uint8Array(await file.slice(0, 4).arrayBuffer());
        if (header[0] !== 0x50 || header[1] !== 0x4b) { setError(`${file.name} does not appear to be a valid ZIP archive.`); return; }
      }
    }
    for (const file of [...(thumbnailFile ? [thumbnailFile] : []), ...screenshotFiles]) {
      const ext = fileExtension(file);
      if (file.size > MEDIA_LIMIT || !IMAGE_TYPES.has(ext) || file.type !== IMAGE_TYPES.get(ext)) { setError(`${file.name} must be a PNG, JPEG, or WebP image smaller than 15 MB.`); return; }
    }
    if (screenshotFiles.length + keptScreenshots.length > 12) { setError("A product can have up to 12 screenshots."); return; }

    const data = new FormData(form);
    data.delete("thumbnail_file");
    data.delete("screenshot_files");
    data.delete("download_files");
    data.delete("publish_after_save");

    startTransition(async () => {
      const saved = await savePlatformProduct(data);
      if (saved.error || !saved.productId) { setError(saved.error || "Product could not be saved."); return; }
      const productId = saved.productId;
      let uploadedThumbnail: string | null = null;
      const uploadedScreenshots: string[] = [];

      try {
        const uploadCount = (thumbnailFile ? 1 : 0) + screenshotFiles.length + sourceFiles.length;
        let finished = 0;
        const upload = async (file: File) => uploadPrivateFile(file, productId, (percent) => setProgress(Math.round((finished + percent / 100) / Math.max(uploadCount, 1) * 100)));
        if (thumbnailFile) { uploadedThumbnail = await upload(thumbnailFile); finished++; }
        for (const file of screenshotFiles) { uploadedScreenshots.push(await upload(file)); finished++; }

        const assets = await savePlatformProductAssets(productId, JSON.stringify({ thumbnail: uploadedThumbnail || (keepThumbnail ? initial?.thumbnailValue || null : null), screenshots: [...keptScreenshots, ...uploadedScreenshots] }));
        if (assets.error) throw new Error(assets.error);

        if (primaryChoice.startsWith("existing:")) {
          const result = await setPrimaryPlatformProductFile(productId, primaryChoice.slice("existing:".length));
          if (result.error) throw new Error(result.error);
        }
        for (let index = 0; index < sourceFiles.length; index++) {
          const file = sourceFiles[index];
          const path = await upload(file);
          finished++;
          const attached = await attachPlatformProductFile({
            productId,
            path,
            fileName: file.name,
            fileSize: file.size,
            mimeType: file.type || "application/octet-stream",
            version: String(data.get("version") || ""),
            primary: primaryChoice === `new:${index}`,
          });
          if (attached.error) {
            await cleanupUnregisteredPlatformUpload(productId, path);
            throw new Error(attached.error);
          }
        }
        if (publishOnSave) {
          const published = await publishPlatformProduct(productId);
          if (published.error) throw new Error(published.error);
        }
        setMessage(publishOnSave ? "Product published." : "Product draft saved.");
        router.push(`/admin/products?product=${productId}`);
        router.refresh();
      } catch (cause) {
        const newMedia = [...(uploadedThumbnail ? [uploadedThumbnail] : []), ...uploadedScreenshots];
        await Promise.all(newMedia.map((path) => cleanupUnregisteredPlatformUpload(productId, path)));
        setError(cause instanceof Error ? cause.message : "Upload failed. Your product draft is saved; retry the upload from Edit product.");
      } finally {
        setProgress(0);
      }
    });
  }

  return <form className="admin-product-form" onSubmit={submit}>
    {initial && <input type="hidden" name="id" value={initial.id} />}
    <section className="admin-form-section"><header><h3>Basic information</h3><p>Product details shown in your marketplace catalog.</p></header><div className="admin-form-grid">
      <label className="is-wide">Product name<input required name="name" maxLength={150} defaultValue={initial?.name || ""} placeholder="e.g. Minimal Commerce Starter" onChange={(event) => { if (!slugEdited) setSlug(event.target.value.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")); }} /></label>
      <label className="is-wide">Product slug<div className="admin-slug-field"><span>/websites/</span><input required name="slug" maxLength={120} pattern="[a-z0-9]+(-[a-z0-9]+)*" value={slug} placeholder="minimal-commerce-starter" onChange={(event) => { setSlugEdited(true); setSlug(event.target.value.toLowerCase()); }} /></div></label>
      <label className="is-wide">Short description<textarea required name="short_description" maxLength={240} rows={2} defaultValue={initial?.shortDescription || ""} placeholder="A concise product summary, up to 240 characters." /></label>
      <label className="is-wide">Full description<textarea required name="description" maxLength={20000} rows={6} defaultValue={initial?.description || ""} placeholder="Describe what the customer gets and who the product is for." /></label>
      <label>Category<input required name="category" maxLength={80} list="admin-product-categories" defaultValue={initial?.category || ""} placeholder="E-commerce" /><datalist id="admin-product-categories">{categories.map((category) => <option key={category} value={category} />)}</datalist></label>
      <label>Product type<select name="product_type" defaultValue={initial?.productType || "template"}><option value="template">Website Template</option><option value="custom_service">Custom Website Service</option></select><small>The current database accepts Template and Custom Website Service only.</small></label>
      <label>Price (MMK)<input required name="price" type="number" min="0" max="1000000000000" step="1" defaultValue={initial?.price ?? ""} /></label>
      <label>Version<input name="version" maxLength={40} defaultValue={initial?.version || "1.0.0"} placeholder="1.0.0" /></label>
      <label className="is-wide">Product features<textarea name="highlights" rows={4} defaultValue={initial?.features.highlights.join("\n") || ""} placeholder="One feature per line" /></label>
    </div></section>

    <section className="admin-form-section"><header><h3>Media and preview</h3><p>Images are stored privately and served with temporary signed links in the admin.</p></header><div className="admin-form-grid">
      <label>Product thumbnail<input type="file" name="thumbnail_file" accept="image/png,image/jpeg,image/webp" />{initial?.thumbnailPreview && <><img className="admin-upload-preview" src={initial.thumbnailPreview} alt="Current product thumbnail" /><span className="admin-check-line"><input type="checkbox" checked={keepThumbnail} onChange={(event) => setKeepThumbnail(event.target.checked)} /> Keep current thumbnail</span></>}</label>
      <label>Screenshots / preview images<input type="file" name="screenshot_files" multiple accept="image/png,image/jpeg,image/webp" />{Boolean(initial?.screenshotPreviews.length) && <div className="admin-screenshot-list">{initial?.screenshotPreviews.map((shot) => <label key={shot.path}><input type="checkbox" checked={keptScreenshots.includes(shot.path)} onChange={(event) => setKeptScreenshots((current) => event.target.checked ? [...current, shot.path] : current.filter((path) => path !== shot.path))} />{shot.url ? <a href={shot.url} target="_blank" rel="noreferrer">View preview</a> : "Preview unavailable"}</label>)}</div>}</label>
      <label>Live demo URL<input type="url" name="demo_url" defaultValue={initial?.demoUrl || ""} placeholder="https://example.com" /></label>
      <label>Preview URL<input type="url" name="preview_url" defaultValue={initial?.previewUrl || ""} placeholder="https://example.com/preview" /></label>
      <label className="is-wide">Video preview URL (optional)<input type="url" name="video_preview_url" defaultValue={initial?.features.video_preview_url || ""} placeholder="https://..." /></label>
    </div></section>

    <section className="admin-form-section"><header><h3>Source code and downloadable files</h3><p>Files stay in the private marketplace bucket. New uploads create versioned files; existing versions remain available to past buyers.</p></header>
      {Boolean(initial?.files.length) && <div className="admin-existing-files"><strong>Existing versions</strong>{initial?.files.map((file) => <label key={file.id}><input type="radio" name="primary_choice" checked={primaryChoice === `existing:${file.id}`} onChange={() => setPrimaryChoice(`existing:${file.id}`)} /><span>{file.file_name}<small>{file.version || "Unversioned"}{file.file_size_bytes ? ` · ${Math.ceil(file.file_size_bytes / 1024 / 1024)} MB` : ""}</small></span>{file.url && <a href={file.url} target="_blank" rel="noreferrer">Download</a>}</label>)}</div>}
      <label className="admin-file-picker">Upload ZIP source code or multiple downloadable files<input type="file" name="download_files" multiple accept=".zip,.pdf,.md,.txt,.html,.css,.js,.json,.docx,.fig,.psd" onChange={(event: ChangeEvent<HTMLInputElement>) => { const files = Array.from(event.target.files || []); setSelectedFiles(files); if (files.length) setPrimaryChoice("new:0"); }} /><small>ZIP, PDF, Markdown, text, web source, DOCX, Figma, or PSD files. Maximum 250 MB each.</small></label>
      <p className="admin-file-primary-label">Choose the primary file for new uploads:</p>
      <div className="admin-new-files">{selectedFiles.map((file, index) => <label key={`${file.name}-${file.size}`}><input type="radio" name="primary_new_file" checked={primaryChoice === `new:${index}`} onChange={() => setPrimaryChoice(`new:${index}`)} /><span>{file.name}<small>{(file.size / 1024 / 1024).toFixed(1)} MB</small></span></label>)}</div>
      <label className="admin-file-picker">Installation instructions<textarea name="download_instructions" rows={4} defaultValue={initial?.installation || ""} placeholder="Installation and setup steps for the buyer." /></label>
      <div className="admin-form-grid"><label className="is-wide">Documentation<textarea name="documentation" rows={4} defaultValue={initial?.features.documentation || ""} placeholder="Documentation text or access instructions." /></label><label className="is-wide">Changelog<textarea name="changelog" rows={4} defaultValue={initial?.features.changelog || ""} placeholder="Version notes and fixes." /></label></div>
    </section>

    {error && <p className="admin-callout is-error" role="alert">{error}</p>}
    {message && <p className="admin-callout" role="status">{message}</p>}
    {isPending && <div className="admin-upload-progress" role="status"><span>Saving product and uploading files</span><progress value={progress} max={100} /><strong>{progress}%</strong></div>}
    <div className="admin-product-form-actions"><button className="admin-button" type="submit" name="publish_after_save" value="false" disabled={isPending}>{isPending ? "Saving…" : initial ? "Save changes" : "Create draft"}</button><button className="admin-button is-primary" type="submit" name="publish_after_save" value="true" disabled={isPending}>{isPending ? "Working…" : "Save and publish"}</button></div>
  </form>;
}
