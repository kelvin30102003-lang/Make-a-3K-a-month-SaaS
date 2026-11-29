"use client";

import Link from "next/link";
import { useMemo, useState } from "react";

import type { Database } from "@/types/database.types";
import { EmptyState, formatDate, safeInternalHref } from "@/components/dashboard/dashboard-ui";
import FeedbackToast from "@/components/dashboard/feedback-toast";
import { createClient } from "@/utils/supabase/client";

type Notification = Database["public"]["Tables"]["notifications"]["Row"];

export default function NotificationsList({ initialNotifications, userId }: { initialNotifications: Notification[]; userId: string }) {
  const [notifications, setNotifications] = useState(initialNotifications);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [category, setCategory] = useState("all");
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  const categories = [...new Set(notifications.map((item) => item.type || "general"))].sort();
  const visible = useMemo(() => notifications.filter((item) =>
    (filter === "all" || !item.is_read) && (category === "all" || (item.type || "general") === category),
  ), [category, filter, notifications]);
  const unreadCount = notifications.filter((item) => !item.is_read).length;

  async function markRead(id: string) {
    setPending(true);
    setMessage("");
    const supabase = createClient();
    const { error } = await supabase.from("notifications").update({ is_read: true }).eq("id", id).eq("user_id", userId);
    if (error) setMessage("This notification couldn’t be updated.");
    else setNotifications((current) => current.map((item) => item.id === id ? { ...item, is_read: true } : item));
    setPending(false);
  }

  async function markAllRead() {
    if (!unreadCount) return;
    setPending(true);
    setMessage("");
    const supabase = createClient();
    const { error } = await supabase.from("notifications").update({ is_read: true }).eq("user_id", userId).eq("is_read", false);
    if (error) setMessage("Notifications couldn’t be updated.");
    else setNotifications((current) => current.map((item) => ({ ...item, is_read: true })));
    setPending(false);
  }

  return (
    <div className="dashboard-stack">
      <FeedbackToast message={message} tone="error" onDismiss={() => setMessage("")} />
      <div className="dashboard-toolbar">
        <div className="dashboard-toolbar-filters" role="group" aria-label="Filter notifications">
          <button className={`dashboard-filter-button ${filter === "all" ? "is-selected" : ""}`} type="button" onClick={() => setFilter("all")}>All <span>{notifications.length}</span></button>
          <button className={`dashboard-filter-button ${filter === "unread" ? "is-selected" : ""}`} type="button" onClick={() => setFilter("unread")}>Unread <span>{unreadCount}</span></button>
        </div>
        {categories.length > 1 && <>
          <label className="dashboard-sr-only" htmlFor="notification-category">Filter by category</label>
          <select className="dashboard-select" id="notification-category" value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">All categories</option>{categories.map((value) => <option key={value} value={value}>{value.replaceAll("_", " ")}</option>)}</select>
        </>}
        <button className="dashboard-text-button" type="button" onClick={markAllRead} disabled={pending || unreadCount === 0}>Mark all as read</button>
      </div>
      {visible.length === 0 ? <EmptyState title={filter === "unread" ? "You’re all caught up" : "No notifications"} description={filter === "unread" ? "There are no unread notifications." : "Updates about your account will appear here."} /> : (
        <div className="dashboard-notification-list">
          {visible.map((item) => {
            const href = safeInternalHref(item.link);
            return <article className={`dashboard-notification ${item.is_read ? "is-read" : "is-unread"}`} key={item.id}>
              {!item.is_read && <span className="dashboard-unread-dot" aria-label="Unread" />}
              <div className="dashboard-notification-content">
                <div className="dashboard-notification-head"><span>{item.type || "Update"}</span><time dateTime={item.created_at ?? undefined}>{formatDate(item.created_at)}</time></div>
                <h3>{href ? <Link href={href}>{item.title}</Link> : item.title}</h3>
                {item.message && <p>{item.message}</p>}
                {href && <Link className="dashboard-text-link" href={href}>View details →</Link>}
              </div>
              {!item.is_read && <button className="dashboard-mark-read" type="button" disabled={pending} onClick={() => markRead(item.id)}>Mark read</button>}
            </article>;
          })}
        </div>
      )}
    </div>
  );
}
