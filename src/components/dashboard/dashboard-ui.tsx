import Link from "next/link";

export type DashboardIconName =
  | "websites"
  | "projects"
  | "orders"
  | "maintenance"
  | "templates"
  | "request"
  | "support"
  | "arrow"
  | "inbox";

const iconPaths: Record<DashboardIconName, React.ReactNode> = {
  websites: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M8 9v11" /></>,
  projects: <><path d="M3.5 7.5a2 2 0 0 1 2-2h4l2 2h7a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" /><path d="M8 12h8M8 15.5h5" /></>,
  orders: <><path d="M6 3.5h12v17l-3-1.8-3 1.8-3-1.8-3 1.8z" /><path d="M9 8h6M9 11.5h6M9 15h3" /></>,
  maintenance: <><path d="M14.5 6a5 5 0 0 0-6.4 6.3l-4.6 4.6a2.1 2.1 0 0 0 3 3l4.6-4.6A5 5 0 0 0 17.5 9l-3 3-3.5-3.5z" /></>,
  templates: <><rect x="3.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="3.5" width="7" height="7" rx="1.5" /><rect x="3.5" y="13.5" width="7" height="7" rx="1.5" /><rect x="13.5" y="13.5" width="7" height="7" rx="1.5" /></>,
  request: <><path d="M12 5v14M5 12h14" /></>,
  support: <><path d="M4 13v-1a8 8 0 0 1 16 0v1" /><rect x="3" y="12" width="4" height="7" rx="2" /><rect x="17" y="12" width="4" height="7" rx="2" /><path d="M17 19a5 5 0 0 1-5 2h-1" /></>,
  arrow: <><path d="M5 12h14" /><path d="m13 6 6 6-6 6" /></>,
  inbox: <><path d="M4 4h16l1 12h-5l-2 3h-4l-2-3H3z" /><path d="M3.5 12h5l2 3h3l2-3h5" /></>,
};

export function DashboardIcon({ name, className }: { name: DashboardIconName; className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" focusable="false">
      {iconPaths[name]}
    </svg>
  );
}

export function PageIntro({ title, description, actionHref, actionLabel }: {
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
}) {
  return (
    <div className="dashboard-page-intro">
      <div><h2>{title}</h2><p>{description}</p></div>
      {actionHref && actionLabel && <Link className="dashboard-button dashboard-button-secondary" href={actionHref}>{actionLabel}</Link>}
    </div>
  );
}

export function SectionHeading({ title, href, linkLabel }: { title: string; href?: string; linkLabel?: string }) {
  return <div className="dashboard-section-heading"><h3>{title}</h3>{href && linkLabel && <Link href={href}>{linkLabel}<DashboardIcon name="arrow" className="dashboard-inline-icon" /></Link>}</div>;
}

export function StatCard({ label, value, detail, icon }: { label: string; value: string | number; detail: string; icon: DashboardIconName }) {
  return (
    <article className="dashboard-stat-card">
      <div className="dashboard-stat-top"><span>{label}</span><DashboardIcon name={icon} className="dashboard-stat-icon" /></div>
      <strong>{value}</strong>
      <p>{detail}</p>
    </article>
  );
}

export function EmptyState({ title, description, href, action }: {
  title: string;
  description: string;
  href?: string;
  action?: string;
}) {
  return (
    <div className="dashboard-empty">
      <span className="dashboard-empty-mark"><DashboardIcon name="inbox" /></span>
      <h3>{title}</h3>
      <p>{description}</p>
      {href && action && <Link className="dashboard-button dashboard-button-secondary" href={href}>{action}</Link>}
    </div>
  );
}

export function DataError({ message = "We couldn't load this information. Please refresh and try again." }: { message?: string }) {
  return <p className="dashboard-data-error" role="alert">{message}</p>;
}

const statusTone: Record<string, string> = {
  active: "success", approved: "success", paid: "success", completed: "success", resolved: "success",
  pending: "pending", awaiting_payment: "pending", processing: "pending", planning: "pending", design: "pending", development: "pending", review: "pending", in_progress: "pending", unpaid: "pending",
  rejected: "danger", overdue: "danger", cancelled: "muted", expired: "muted", suspended: "muted", closed: "muted", on_hold: "muted", refunded: "muted",
};

export function StatusLabel({ status }: { status: string | null | undefined }) {
  const value = status || "unknown";
  return <span className={`dashboard-status is-${statusTone[value] ?? "muted"}`}>{value.replaceAll("_", " ")}</span>;
}

export function formatMoney(value: number, currency: string | null | undefined) {
  const code = currency || "MMK";
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency: code, maximumFractionDigits: 0 }).format(value);
  } catch {
    return `${code} ${value.toLocaleString("en-US")}`;
  }
}

export function formatDate(value: string | null | undefined) {
  if (!value) return "-";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "-";
  return new Intl.DateTimeFormat("en-US", { dateStyle: "medium" }).format(date);
}

export function safeExternalHref(value: string | null | undefined) {
  if (!value) return null;
  try {
    const url = new URL(value.includes("://") ? value : `https://${value}`);
    return url.protocol === "https:" || url.protocol === "http:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function safeInternalHref(value: string | null | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//") || value.includes("\\")) return null;
  return value;
}
