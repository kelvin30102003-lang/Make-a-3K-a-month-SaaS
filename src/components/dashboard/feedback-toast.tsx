"use client";

import { useEffect } from "react";

export default function FeedbackToast({ message, tone = "success", onDismiss }: {
  message: string;
  tone?: "success" | "error";
  onDismiss: () => void;
}) {
  useEffect(() => {
    if (!message) return;
    const timer = window.setTimeout(onDismiss, 5000);
    return () => window.clearTimeout(timer);
  }, [message, onDismiss]);

  if (!message) return null;

  return (
    <div className={`dashboard-toast is-${tone}`} role={tone === "error" ? "alert" : "status"}>
      <span className="dashboard-toast-mark" aria-hidden="true">{tone === "error" ? "!" : "✓"}</span>
      <p>{message}</p>
      <button type="button" onClick={onDismiss} aria-label="Dismiss message">×</button>
    </div>
  );
}
