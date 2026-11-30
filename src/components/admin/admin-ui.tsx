import Link from "next/link";

export function AdminPageIntro({ eyebrow, title, description, actionHref, actionLabel }: { eyebrow?: string; title: string; description?: string; actionHref?: string; actionLabel?: string }) {
  return <div className="admin-page-intro">{eyebrow && <p>{eyebrow}</p>}<div><div><h2>{title}</h2>{description && <span>{description}</span>}</div>{actionHref && actionLabel && <Link href={actionHref}>{actionLabel}<span aria-hidden="true">↗</span></Link>}</div></div>;
}

export function AdminStatCard({ label, value, detail, icon, href }: { label: string; value: string; detail: string; icon: string; href?: string }) {
  const content = <><div className="admin-stat-top"><span>{label}</span><span className="material-symbols-outlined">{icon}</span></div><strong>{value}</strong><p>{detail}</p></>;
  return href ? <Link href={href} className="admin-stat-card is-link">{content}</Link> : <article className="admin-stat-card">{content}</article>;
}

export function AdminState({ title, detail, kind = "empty", actionHref, actionLabel }: { title: string; detail: string; kind?: "empty" | "error" | "loading"; actionHref?: string; actionLabel?: string }) {
  return <div className={`admin-state is-${kind}`} role={kind === "error" ? "alert" : "status"}><span className="material-symbols-outlined" aria-hidden="true">{kind === "error" ? "error_outline" : kind === "loading" ? "progress_activity" : "inbox"}</span><strong>{title}</strong><p>{detail}</p>{actionHref && actionLabel && <Link href={actionHref}>{actionLabel} ↗</Link>}</div>;
}

export function AdminRouteLoading({ title }: { title: string }) {
  return <div className="admin-route-skeleton" role="status" aria-label={`Loading ${title}`} aria-busy="true">
    <div className="admin-skeleton admin-skeleton-heading" />
    <div className="admin-toolbar-skeleton"><i className="admin-skeleton" /><i className="admin-skeleton" /></div>
    <div className="admin-skeleton admin-skeleton-table" />
  </div>;
}

export function AdminStatus({ value }: { value: string | null | undefined }) {
  const normalized = value?.toLowerCase().replaceAll("_", " ") || "unknown";
  const tone = ["approved", "paid", "completed", "active"].includes(normalized) ? "success" : ["pending", "awaiting payment", "processing"].includes(normalized) ? "warning" : ["rejected", "suspended", "cancelled", "failed"].includes(normalized) ? "danger" : "neutral";
  return <span className={`admin-status is-${tone}`}><i aria-hidden="true" />{normalized}</span>;
}

export function formatAdminDate(value: string | null | undefined) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(date);
}

export function formatAdminMoney(value: number | null | undefined, currency = "MMK") {
  if (value === null || value === undefined || !Number.isFinite(value)) return "—";
  try { return new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: currency === "MMK" ? 0 : 2 }).format(value); }
  catch { return `${new Intl.NumberFormat("en").format(value)} ${currency}`; }
}

export function AdminPanel({ title, description, actionHref, actionLabel, children, className = "" }: { title: string; description?: string; actionHref?: string; actionLabel?: string; children: React.ReactNode; className?: string }) {
  return <section className={`admin-panel ${className}`}><header><div><h3>{title}</h3>{description && <p>{description}</p>}</div>{actionHref && actionLabel && <Link href={actionHref}>{actionLabel}<span aria-hidden="true">↗</span></Link>}</header>{children}</section>;
}


export function AdminFlash({ updated, error }: { updated?: string; error?: string }) {
  if (!updated && !error) return null;
  return <p className={`admin-callout ${error ? "is-error" : ""}`} role={error ? "alert" : "status"}>{error || updated}</p>;
}

export function AdminPagination({ page, pages, hrefForPage }: { page: number; pages: number; hrefForPage: (page: number) => string }) {
  if (pages <= 1) return null;
  return <nav className="admin-pagination" aria-label="Table pages">
    <span>Page {page} of {pages}</span>
    <div>{page > 1 && <Link className="admin-button" href={hrefForPage(page - 1)}>Previous</Link>}{page < pages && <Link className="admin-button" href={hrefForPage(page + 1)}>Next</Link>}</div>
  </nav>;
}
