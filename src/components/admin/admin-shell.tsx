"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";

type AdminNotice = { id: string; title: string; message: string | null; link: string | null; is_read: boolean | null; created_at: string | null };

const navGroups = [
  { label: "Workspace", items: [
    { label: "Overview", href: "/admin", icon: "layout" },
    { label: "Products", href: "/admin/products", icon: "package" },
    { label: "Company", href: "/admin/company", icon: "building" },
  ] },
  { label: "Marketplace", items: [
    { label: "Developer Applications", href: "/admin/developer-applications", icon: "user-check" },
    { label: "Developers", href: "/admin/developers", icon: "code" },
    { label: "Customers", href: "/admin/customers", icon: "users" },
  ] },
  { label: "Sales & Finance", items: [
    { label: "Orders", href: "/admin/orders", icon: "shopping-bag" },
    { label: "Payments", href: "/admin/payments", icon: "credit-card" },
    { label: "Seller Payouts", href: "/admin/payouts", icon: "landmark" },
    { label: "Transactions", href: "/admin/transactions", icon: "receipt" },
  ] },
  { label: "Operations", items: [
    { label: "Support Tickets", href: "/admin/support-tickets", icon: "messages" },
  ] },
  { label: "System", items: [
    { label: "Platform Settings", href: "/admin/settings", icon: "settings" },
  ] },
];
const nav = navGroups.flatMap((group) => group.items);
const sidebarListeners = new Set<() => void>();

function subscribeSidebar(listener: () => void) {
  sidebarListeners.add(listener);
  window.addEventListener("storage", notifySidebarListeners);
  return () => { sidebarListeners.delete(listener); window.removeEventListener("storage", notifySidebarListeners); };
}
function notifySidebarListeners() { sidebarListeners.forEach((listener) => listener()); }
function getSidebarSnapshot() { return window.localStorage.getItem("admin-sidebar-collapsed") === "true"; }
function getSidebarServerSnapshot() { return false; }
function saveSidebarPreference(value: boolean) {
  window.localStorage.setItem("admin-sidebar-collapsed", String(value));
  notifySidebarListeners();
}

const iconPaths: Record<string, string[]> = {
  layout: ["M3 3h8v8H3z", "M13 3h8v5h-8z", "M13 10h8v11h-8z", "M3 13h8v8H3z"],
  package: ["m12 3 9 5-9 5-9-5 9-5Z", "M3 8v8l9 5 9-5V8", "M12 13v8", "m7.5 5.5 9 5"],
  building: ["M3 21h18", "M5 21V7l7-4 7 4v14", "M9 21v-5h6v5", "M9 9h.01", "M15 9h.01"],
  "user-check": ["M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2", "M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8", "m17 11 2 2 4-4"],
  code: ["m8 17-5-5 5-5", "m16 7 5 5-5 5", "m14 4-4 16"],
  users: ["M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2", "M10 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8", "M20 21v-2a4 4 0 0 0-3-3.87", "M16 3.13a4 4 0 0 1 0 7.75"],
  "shopping-bag": ["M6 7h12l1 14H5L6 7Z", "M9 7a3 3 0 0 1 6 0"],
  "credit-card": ["M2 6h20v12H2z", "M2 10h20", "M6 15h3"],
  landmark: ["m3 9 9-6 9 6", "M4 10h16", "M5 10v8", "M9 10v8", "M15 10v8", "M19 10v8", "M3 21h18", "M4 18h16"],
  receipt: ["M4 3h16v18l-3-2-3 2-4-2-3 2-3-2-3 2V3Z", "M8 8h8", "M8 12h8", "M8 16h4"],
  "file-text": ["M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z", "M14 2v6h6", "M8 13h8", "M8 17h8"],
  "folder-kanban": ["M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z", "M8 12v5", "M12 10v7", "M16 13v4"],
  wrench: ["M14.7 6.3a5 5 0 0 0-6.4 6.4L3 18l3 3 5.3-5.3a5 5 0 0 0 6.4-6.4L14 12l-2-2 2.7-3.7Z"],
  "life-buoy": ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20Z", "m4.93 4.93 4.24 4.24", "m14.83 14.83 4.24 4.24", "m14.83 9.17 4.24-4.24", "m4.93 19.07 4.24-4.24", "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z"],
  messages: ["M21 11.5a8.5 8.5 0 0 1-8.5 8.5 9 9 0 0 1-4-.9L3 21l1.9-5.5a9 9 0 0 1-.9-4A8.5 8.5 0 0 1 12.5 3h.5a8.5 8.5 0 0 1 8 8v.5Z", "M8 10h8", "M8 14h5"],
  settings: ["M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z", "M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.7 2.94-.08-.02a1.7 1.7 0 0 0-1.76.77l-.04.07h-3.4l-.04-.07a1.7 1.7 0 0 0-1.76-.77l-.08.02-1.7-2.94.06-.06A1.7 1.7 0 0 0 9.6 15l-.08-.04v-3.4l.08-.04a1.7 1.7 0 0 0-.34-1.88L9.2 9.58l1.7-2.94.08.02a1.7 1.7 0 0 0 1.76-.77l.04-.07h3.4l.04.07a1.7 1.7 0 0 0 1.76.77l.08-.02 1.7 2.94-.06.06A1.7 1.7 0 0 0 19.36 11l.08.04v3.4Z"],
  search: ["M11 19a8 8 0 1 1 0-16 8 8 0 0 1 0 16Z", "m21 21-4.35-4.35"],
  bell: ["M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9", "M10 21h4"],
};

function AdminIcon({ name, className = "" }: { name: string; className?: string }) {
  return <svg aria-hidden="true" className={className} width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">{(iconPaths[name] || iconPaths.layout).map((path) => <path key={path} d={path} />)}</svg>;
}

function formatDate(value: string | null) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en", { month: "short", day: "numeric", year: "numeric" }).format(new Date(value));
}

export default function AdminShell({ children, email, name, avatarUrl, notifications, pendingPayments }: {
  children: React.ReactNode;
  email: string;
  name: string;
  avatarUrl: string | null;
  notifications: AdminNotice[];
  pendingPayments: number;
}) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const sidebarCollapsed = useSyncExternalStore(subscribeSidebar, getSidebarSnapshot, getSidebarServerSnapshot);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => Object.fromEntries(navGroups.map((group) => [group.label, true])));
  const [searchOpen, setSearchOpen] = useState(false);
  const [query, setQuery] = useState("");
  const active = nav.find((item) => item.href === pathname || (item.href !== "/admin" && pathname.startsWith(`${item.href}/`))) ?? nav[0];
  const filteredNav = useMemo(() => nav.filter((item) => item.label.toLowerCase().includes(query.trim().toLowerCase())), [query]);
  const unread = notifications.filter((notice) => !notice.is_read).length;

  function toggleSidebar() {
    saveSidebarPreference(!sidebarCollapsed);
  }

  useEffect(() => {
    if (!searchOpen && !mobileOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setSearchOpen(false); setMobileOpen(false); }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [searchOpen, mobileOpen]);

  useEffect(() => {
    const handleShortcut = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); setSearchOpen(true); }
    };
    document.addEventListener("keydown", handleShortcut);
    return () => document.removeEventListener("keydown", handleShortcut);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [mobileOpen]);

  return (
    <div className={`admin-app ${sidebarCollapsed ? "is-collapsed" : ""}`}>
      {mobileOpen && <button className="admin-scrim" aria-label="Close navigation" onClick={() => setMobileOpen(false)} />}
      <aside id="admin-sidebar" className={`admin-sidebar ${mobileOpen ? "is-open" : ""}`}>
        <div className="admin-brand-row">
          <Link href="/admin" className="admin-brand"><span className="admin-brand-mark">S</span><span>Supacraft<span className="admin-brand-caption">CONTROL ROOM</span></span></Link>
          <button type="button" className="admin-mobile-close" onClick={() => setMobileOpen(false)} aria-label="Close menu">×</button>
        </div>
        <nav className="admin-nav" aria-label="Admin navigation">
          {navGroups.map((group) => <section className="admin-nav-group" key={group.label}>
            <button type="button" className="admin-nav-group-toggle" aria-expanded={openGroups[group.label]} onClick={() => setOpenGroups((current) => ({ ...current, [group.label]: !current[group.label] }))}><span>{group.label}</span><span aria-hidden="true" className={openGroups[group.label] ? "is-open" : ""}>⌄</span></button>
            <div hidden={!openGroups[group.label] && !sidebarCollapsed}>{group.items.map((item) => {
              const isActive = item.href === "/admin" ? pathname === "/admin" : pathname === item.href || pathname.startsWith(`${item.href}/`);
              return <Link key={item.href} href={item.href} title={sidebarCollapsed ? item.label : undefined} onClick={() => setMobileOpen(false)} aria-current={isActive ? "page" : undefined} className={`admin-nav-link ${isActive ? "is-active" : ""}`}><AdminIcon name={item.icon} /><span>{item.label}</span>{item.href === "/admin/payments" && pendingPayments > 0 && <span className="admin-nav-count">{pendingPayments > 99 ? "99+" : pendingPayments}</span>}</Link>;
            })}</div>
          </section>)}
        </nav>
        <div className="admin-sidebar-bottom">
          <Link href="/" className="admin-back-link"><span aria-hidden="true">↗</span> View storefront</Link>
          <div className="admin-sidebar-user">{avatarUrl ? <img src={avatarUrl} alt="" /> : <span className="admin-avatar-fallback">{name.slice(0, 1).toUpperCase()}</span>}<span><strong>{name}</strong><small>Administrator</small></span></div>
          <button type="button" className="admin-collapse-toggle" onClick={toggleSidebar} aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"} title={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}><span aria-hidden="true">{sidebarCollapsed ? "›" : "‹"}</span><span>{sidebarCollapsed ? "Expand" : "Collapse"}</span></button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-page-heading"><button className="admin-mobile-toggle" type="button" onClick={() => setMobileOpen(true)} aria-expanded={mobileOpen} aria-controls="admin-sidebar" aria-label="Open navigation"><span/><span/><span/></button><div><p className="admin-breadcrumb"><Link href="/admin">Workspace</Link><span>/</span>{active.label}</p><h1>{active.label}</h1></div></div>
          <div className="admin-top-actions">
            <button type="button" className="admin-search-trigger" onClick={() => setSearchOpen(true)}><AdminIcon name="search" /><span>Search</span></button>
            <details className="admin-notifications-menu"><summary aria-label={`Notifications, ${unread} unread`}><AdminIcon name="bell" />{unread > 0 && <i />}</summary><div className="admin-dropdown admin-notification-dropdown"><div className="admin-dropdown-heading"><strong>Notifications</strong><span>{unread} unread</span></div>{notifications.length ? notifications.map((notice) => <Link key={notice.id} href={notice.link?.startsWith("/admin") ? notice.link : "/admin"} className={`admin-notice ${notice.is_read ? "" : "is-unread"}`}><strong>{notice.title}</strong><span>{notice.message || ""}</span><time>{formatDate(notice.created_at)}</time></Link>) : <p className="admin-dropdown-empty">No notifications yet.</p>}</div></details>
            <details className="admin-account-menu"><summary><span className="admin-avatar-fallback">{name.slice(0, 1).toUpperCase()}</span><span className="admin-account-name">{name}</span><span aria-hidden="true">⌄</span></summary><div className="admin-dropdown"><span className="admin-dropdown-email">{email}</span><Link href="/admin/settings">Platform settings</Link><form action="/signout" method="post"><button type="submit">Sign out</button></form></div></details>
          </div>
        </header>
        <main className="admin-content">{children}</main>
      </div>

      {searchOpen && <div className="admin-command-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSearchOpen(false); }}><section role="dialog" aria-modal="true" aria-label="Search admin pages" className="admin-command"><label className="admin-command-input"><AdminIcon name="search" /><input autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search pages…"/><kbd>ESC</kbd></label><div className="admin-command-list">{filteredNav.length ? filteredNav.map((item) => <Link key={item.href} href={item.href} onClick={() => { setSearchOpen(false); setQuery(""); }}><AdminIcon name={item.icon} />{item.label}<span aria-hidden="true">↵</span></Link>) : <p>No matching pages</p>}</div><p className="admin-command-hint">Navigate your workspace</p></section></div>}
    </div>
  );
}
