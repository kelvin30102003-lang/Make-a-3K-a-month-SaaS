"use client";

import type { FormEvent } from "react";
import { useFormStatus } from "react-dom";

type ServerAction = (formData: FormData) => void | Promise<void>;

function ActionSubmitButton({ label, variant }: { label: string; variant: "default" | "primary" | "danger" }) {
  const { pending } = useFormStatus();
  return <button type="submit" disabled={pending} aria-disabled={pending} className={`admin-button ${variant === "primary" ? "is-primary" : variant === "danger" ? "is-danger" : ""}`}>{pending ? "Saving…" : label}</button>;
}

export default function AdminAction({ action, id, operation, label, confirm, fieldName, fieldLabel, placeholder, fieldRequired = false, expected, variant = "default" }: {
  action: ServerAction;
  id: string;
  operation: string;
  label: string;
  confirm: string;
  fieldName?: string;
  fieldLabel?: string;
  placeholder?: string;
  fieldRequired?: boolean;
  expected?: string;
  variant?: "default" | "primary" | "danger";
}) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    if (!window.confirm(confirm)) event.preventDefault();
  }

  return <form action={action} onSubmit={handleSubmit} className={`admin-action-form ${fieldName ? "has-field" : ""}`}>
    <input type="hidden" name="id" value={id} />
    <input type="hidden" name="action" value={operation} />
    {expected && <input type="hidden" name="expected" value={expected} />}
    {fieldName && <input aria-label={fieldLabel || "Reason or note"} name={fieldName} placeholder={placeholder || fieldLabel || "Add a note"} minLength={fieldRequired ? 8 : undefined} required={fieldRequired} />}
    <ActionSubmitButton label={label} variant={variant} />
  </form>;
}
