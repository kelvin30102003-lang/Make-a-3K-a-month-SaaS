"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { deletePlatformProduct, publishPlatformProduct, updatePlatformProductVisibility } from "@/app/admin/actions";

export default function PlatformProductControls({ id, isActive, status }: { id: string; isActive: boolean; status: string }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");
  const router = useRouter();
  const run = (operation: () => Promise<{ error?: string }>) => startTransition(async () => {
    setError("");
    const result = await operation();
    if (result.error) setError(result.error);
    else router.refresh();
  });
  return <div className="admin-inline-actions">
    {isActive ? <button className="admin-button" disabled={pending} onClick={() => run(() => updatePlatformProductVisibility(id, "unpublish"))}>Unpublish</button> : <button className="admin-button is-primary" disabled={pending} onClick={() => run(() => publishPlatformProduct(id))}>{status === "suspended" ? "Restore & publish" : "Publish"}</button>}
    <button className="admin-button" disabled={pending || status === "suspended"} onClick={() => run(() => updatePlatformProductVisibility(id, "archive"))}>Archive</button>
    <button className="admin-button is-danger" disabled={pending} onClick={() => { if (window.confirm("Delete this product only if it has no orders or reviews? Otherwise it will be preserved and unpublished.")) run(() => deletePlatformProduct(id)); }}>Delete</button>
    {error && <span className="admin-inline-error" role="alert">{error}</span>}
  </div>;
}
