"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

type NavItem = { label: string; href: string; icon: string };

const primaryLinks: NavItem[] = [
  { label: "Overview", href: "/dashboard", icon: "grid" },
  { label: "My websites", href: "/dashboard/websites", icon: "window" },
  { label: "My projects", href: "/dashboard/projects", icon: "folder" },
  { label: "Orders", href: "/dashboard/orders", icon: "bag" },
  { label: "Payments", href: "/dashboard/payments", icon: "card" },
  { label: "Maintenance", href: "/dashboard/maintenance", icon: "wrench" },
  { label: "Support", href: "/dashboard/support", icon: "chat" },
  { label: "Notifications", href: "/dashboard/notifications", icon: "bell" },
  { label: "Invoices", href: "/dashboard/invoices", icon: "receipt" },
];

function Icon({ name, className = "" }: { name: string; className?: string }) {
  const common = { fill: "none", stroke: "currentColor", strokeWidth: 1.7, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };
  const paths: Record<string, React.ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></>,
    window: <><rect x="3" y="4" width="18" height="16" rx="2" /><path d="M3 9h18M8 9v11" /></>,
    folder: <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
    bag: <><path d="M5 8h14l1 12H4z" /><path d="M9 9V6a3 3 0 0 1 6 0v3" /></>,
    card: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="M3 10h18M7 15h4" /></>,
    wrench: <><path d="M14 6a5 5 0 0 0-6 6l-5 5a2 2 0 0 0 3 3l5-5a5 5 0 0 0 6-6l-3 3-3-3z" /></>,
    chat: <><path d="M20 11.5a7.5 7.5 0 0 1-8 7.5 9 9 0 0 1-4-.9L4 20l1.3-3.4A7 7 0 0 1 4 12c0-4.2 3.6-7.5 8-7.5s8 2.8 8 7z" /><path d="M8 12h.01M12 12h.01M16 12h.01" /></>,
    bell: <><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /></>,
    receipt: <><path d="M6 3h12v18l-3-2-3 2-3-2-3 2z" /><path d="M9 8h6M9 12h6M9 16h3" /></>,
    settings: <><circle cx="12" cy="12" r="3" /><path d="m19 13.5 1.5 1.2-1.5 2.6-1.9-.6a7 7 0 0 1-1.6.9l-.4 2h-3l-.4-2a7 7 0 0 1-1.6-.9l-1.9.6-1.5-2.6L6.2 13.5a7 7 0 0 1 0-1.9l-1.5-1.2 1.5-2.6 1.9.6a7 7 0 0 1 1.6-.9l.4-2h3l.4 2a7 7 0 0 1 1.6.9l1.9-.6 1.5 2.6-1.5 1.2a7 7 0 0 1 0 1.9z" /></>,
  };

  return <svg aria-hidden="true" className={className} viewBox="0 0 24 24" {...common}>{paths[name] ?? paths.grid}</svg>;
}

export default function DashboardShell({
  children,
  email,
  fullName,
  avatarUrl,
}: Readonly<{ children: React.ReactNode; email: string; fullName: string | null; avatarUrl: string | null }>) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const mobileMenuButton = useRef<HTMLButtonElement>(null);
  const sidebarRef = useRef<HTMLElement>(null);
  const activeLink = primaryLinks.find((item) => item.href === pathname || (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`))) ?? primaryLinks[0];
  const displayName = fullName?.trim() || email.split("@")[0] || "Account";
  const initials = displayName.slice(0, 1).toUpperCase();
  const avatar = <span className="dashboard-avatar">{avatarUrl ? <img src={avatarUrl} alt="" referrerPolicy="no-referrer" /> : initials}</span>;

  useEffect(() => {
    if (!mobileOpen) return;
    const sidebar = sidebarRef.current;
    const focusable = () => sidebar?.querySelectorAll<HTMLElement>("a[href], button:not(:disabled), summary");
    focusable()?.[0]?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
        mobileMenuButton.current?.focus();
        return;
      }
      if (event.key !== "Tab") return;
      const items = focusable();
      if (!items?.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      mobileMenuButton.current?.focus();
    };
  }, [mobileOpen]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 701px)");
    const closeDrawerOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileOpen(false);
    };
    desktop.addEventListener("change", closeDrawerOnDesktop);
    return () => desktop.removeEventListener("change", closeDrawerOnDesktop);
  }, []);

  return (
    <div className={`dashboard-app ${collapsed ? "is-collapsed" : ""}`}>
      {mobileOpen && <button className="dashboard-scrim" onClick={() => setMobileOpen(false)} aria-label="Close navigation" />}
      <aside ref={sidebarRef} id="dashboard-navigation" className={`dashboard-sidebar ${mobileOpen ? "is-mobile-open" : ""}`} aria-label="Dashboard navigation" role={mobileOpen ? "dialog" : undefined} aria-modal={mobileOpen || undefined}>
        <div className="dashboard-sidebar-head">
          <Link href="/" className="dashboard-brand" aria-label="Supacraft home">
            <span className="dashboard-brand-mark">S</span>
            <span className="dashboard-brand-name">Supacraft</span>
          </Link>
          <button className="dashboard-collapse" type="button" onClick={() => setCollapsed((value) => !value)} aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"} aria-pressed={collapsed}>
            <span aria-hidden="true">{collapsed ? "›" : "‹"}</span>
          </button>
        </div>

        <p className="dashboard-nav-caption">WORKSPACE</p>
        <nav className="dashboard-nav">
          {primaryLinks.map((item) => {
            const active = item.href === "/dashboard" ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                aria-current={active ? "page" : undefined}
                onClick={() => setMobileOpen(false)}
                className={`dashboard-nav-link ${active ? "is-active" : ""}`}
              >
                <Icon name={item.icon} className="dashboard-nav-icon" />
                <span className="dashboard-nav-label">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="dashboard-sidebar-bottom">
          <Link href="/dashboard/settings" className={`dashboard-nav-link ${pathname === "/dashboard/settings" ? "is-active" : ""}`} title={collapsed ? "Settings" : undefined} onClick={() => setMobileOpen(false)}>
            <Icon name="settings" className="dashboard-nav-icon" />
            <span className="dashboard-nav-label">Settings</span>
          </Link>
          <div className="dashboard-sidebar-profile" title={collapsed ? displayName : undefined}>
            {avatar}
            <span className="dashboard-profile-copy"><strong>{displayName}</strong><small>{email}</small></span>
          </div>
        </div>
      </aside>

      <div className="dashboard-main">
        <header className="dashboard-topbar">
          <div className="dashboard-topbar-title">
            <button ref={mobileMenuButton} className="dashboard-mobile-menu" type="button" aria-label="Open navigation" aria-controls="dashboard-navigation" aria-expanded={mobileOpen} onClick={() => setMobileOpen(true)}>
              <span /><span /><span />
            </button>
            <div>
              <p className="dashboard-breadcrumb"><Link href="/dashboard">Workspace</Link><span aria-hidden="true">/</span>{activeLink.label}</p>
              <h1>{activeLink.label}</h1>
            </div>
          </div>
          <div className="dashboard-topbar-actions">
            <Link className="dashboard-icon-button" href="/dashboard/notifications" aria-label="Notifications">
              <Icon name="bell" />
            </Link>
            <details className="dashboard-profile-menu">
              <summary aria-label={`Account menu for ${displayName}`}>
                {avatar}
                <span className="dashboard-profile-menu-name">{displayName}</span>
                <span className="dashboard-profile-chevron" aria-hidden="true">⌄</span>
              </summary>
              <div className="dashboard-profile-dropdown">
                <span className="dashboard-dropdown-email">{email}</span>
                <Link href="/dashboard/settings">Account settings</Link>
                <form action="/auth/signout" method="post"><button type="submit">Sign out</button></form>
              </div>
            </details>
          </div>
        </header>
        <main className="dashboard-content">{children}</main>
      </div>
    </div>
  );
}
