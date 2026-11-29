"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";

import { safeExternalHref } from "@/components/dashboard/dashboard-ui";
import FeedbackToast from "@/components/dashboard/feedback-toast";
import { createClient } from "@/utils/supabase/client";

export default function SettingsForm({ userId, email, fullName, phone, avatarUrl }: {
  userId: string;
  email: string;
  fullName: string;
  phone: string;
  avatarUrl: string | null;
}) {
  const router = useRouter();
  const [name, setName] = useState(fullName);
  const [phoneNumber, setPhoneNumber] = useState(phone);
  const [profileStatus, setProfileStatus] = useState("");
  const [profileError, setProfileError] = useState("");
  const [passwordStatus, setPasswordStatus] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [profilePending, setProfilePending] = useState(false);
  const [passwordPending, setPasswordPending] = useState(false);
  const toastError = profileError || passwordError;
  const toastMessage = toastError || profileStatus || passwordStatus;

  async function saveProfile(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const normalizedName = name.trim();
    const normalizedPhone = phoneNumber.trim();
    setProfileError("");
    setProfileStatus("");
    if (normalizedName.length > 120 || normalizedPhone.length > 32) {
      setProfileError("Name must be 120 characters or fewer and phone number 32 characters or fewer.");
      return;
    }
    setProfilePending(true);
    const supabase = createClient();
    const { data, error } = await supabase.from("profiles")
      .update({ full_name: normalizedName || null, phone: normalizedPhone || null })
      .eq("id", userId)
      .select("id")
      .maybeSingle();
    if (error || !data) setProfileError("Your profile couldn’t be saved. Please try again.");
    else {
      setProfileStatus("Profile saved.");
      router.refresh();
    }
    setProfilePending(false);
  }

  async function changePassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const password = String(form.get("password") ?? "");
    const confirmation = String(form.get("confirmPassword") ?? "");
    setPasswordError("");
    setPasswordStatus("");
    const strongEnough = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].every((rule) => rule.test(password));
    if (password.length < 12 || password.length > 128 || !strongEnough) {
      setPasswordError("Use 12–128 characters with uppercase, lowercase, a number, and a symbol.");
      return;
    }
    if (password !== confirmation) {
      setPasswordError("The passwords do not match.");
      return;
    }

    setPasswordPending(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password });
    if (error) setPasswordError("Your password couldn’t be updated. Please try again.");
    else {
      formElement.reset();
      setPasswordStatus("Password updated.");
    }
    setPasswordPending(false);
  }

  return (
    <>
    <FeedbackToast message={toastMessage} tone={toastError ? "error" : "success"} onDismiss={() => { setProfileError(""); setProfileStatus(""); setPasswordError(""); setPasswordStatus(""); }} />
    <div className="dashboard-settings-grid">
      <section className="dashboard-panel">
        <div className="dashboard-settings-heading"><span className="dashboard-avatar dashboard-settings-avatar">{safeExternalHref(avatarUrl) ? <img src={safeExternalHref(avatarUrl) ?? undefined} alt="" referrerPolicy="no-referrer" /> : (name || email || "A").slice(0, 1).toUpperCase()}</span><div><h3>Profile information</h3><p>Update the name and phone number on your account.</p></div></div>
        <form className="dashboard-form" onSubmit={saveProfile}>
          <label htmlFor="profile-name">Full name</label>
          <input className="dashboard-input" id="profile-name" value={name} onChange={(event) => setName(event.target.value)} maxLength={120} autoComplete="name" />
          <label htmlFor="profile-email">Email address</label>
          <input className="dashboard-input is-readonly" id="profile-email" value={email} readOnly autoComplete="email" />
          <p className="dashboard-field-help">Email changes are managed through account verification.</p>
          <label htmlFor="profile-phone">Phone number</label>
          <input className="dashboard-input" id="profile-phone" type="tel" value={phoneNumber} onChange={(event) => setPhoneNumber(event.target.value)} maxLength={32} autoComplete="tel" />
          <button className="dashboard-button dashboard-button-primary" type="submit" disabled={profilePending}>{profilePending ? "Saving…" : "Save profile"}</button>
        </form>
      </section>

      <section className="dashboard-panel">
        <div className="dashboard-settings-heading"><span className="dashboard-settings-icon" aria-hidden="true">•••</span><div><h3>Password</h3><p>Change the password used to sign in.</p></div></div>
        <form className="dashboard-form" onSubmit={changePassword}>
          <label htmlFor="settings-password">New password</label>
          <input className="dashboard-input" id="settings-password" type="password" name="password" minLength={12} maxLength={128} autoComplete="new-password" required />
          <p className="dashboard-field-help">Use 12+ characters with uppercase, lowercase, a number, and a symbol.</p>
          <label htmlFor="settings-password-confirm">Confirm new password</label>
          <input className="dashboard-input" id="settings-password-confirm" type="password" name="confirmPassword" minLength={12} maxLength={128} autoComplete="new-password" required />
          <button className="dashboard-button dashboard-button-secondary" type="submit" disabled={passwordPending}>{passwordPending ? "Updating…" : "Update password"}</button>
        </form>
      </section>
    </div>
    </>
  );
}
