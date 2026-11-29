"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type FormEvent } from "react";

import { createClient } from "@/utils/supabase/client";

type AuthMode = "login" | "register";

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: {
      sitekey: string;
      theme: "dark";
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
    },
  ) => string;
  remove: (widgetId: string) => void;
  reset: (widgetId: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

const turnstileSiteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY;

function authFailureMessage(error: { code?: string; status?: number; message: string }, mode: AuthMode) {
  const code = error.code?.toLowerCase() ?? "";
  const detail = error.message.toLowerCase();

  if (detail.includes("failed to fetch") || detail.includes("networkerror") || detail.includes("fetch failed")) {
    return "Your browser couldn’t reach Supabase Auth. Check your internet/firewall connection and confirm the Supabase project is active, then retry.";
  }
  if (error.status === 429 || code.includes("rate_limit")) {
    return "Too many attempts. Wait a few minutes before trying again.";
  }
  if (code === "signup_disabled" || code === "email_provider_disabled") {
    return "Email registration is disabled in Supabase Auth. Enable email signups and try again.";
  }
  if (code === "weak_password") {
    return "Supabase rejected this password. Choose a longer, less common password and try again.";
  }
  if (code === "captcha_failed") {
    return "The security check failed. Refresh the page and complete it again.";
  }
  if (code === "email_address_invalid") {
    return "Supabase rejected this email address. Check the address and try again.";
  }
  if (code === "email_address_not_authorized") {
    return "This email address isn’t allowed by the current Supabase Auth settings.";
  }
  if (code === "email_exists" || code === "user_already_exists") {
    return "An account may already exist for this email. Try signing in instead.";
  }
  if (detail.includes("redirect") && (detail.includes("allow") || detail.includes("valid"))) {
    return "Supabase blocked the confirmation redirect. Add this site’s /callback URL to Authentication → URL Configuration → Redirect URLs.";
  }
  if (mode === "register" && (code === "over_email_send_rate_limit" || code === "email_rate_limit_exceeded")) {
    return "Supabase is temporarily limiting confirmation emails. Wait a while before trying again.";
  }
  if (code === "email_not_confirmed") {
    return "Confirm your email using the link we sent, then sign in.";
  }
  if (mode === "register" && detail.includes("database error saving new user")) {
    return "Supabase couldn’t create the user profile. Check the handle_new_user trigger, profiles table, and Supabase Auth logs.";
  }

  const codeHint = error.code ? ` (Supabase code: ${error.code})` : "";
  const developmentDetail = process.env.NODE_ENV === "development" && error.message
    ? ` (development detail: ${error.message.replace(/[\r\n\t]+/g, " ").slice(0, 180)})`
    : "";
  return mode === "register"
    ? `Unable to create your account. Check your Supabase Auth settings and try again${codeHint}${developmentDetail}.`
    : `Unable to sign in with those details${codeHint}${developmentDetail}.`;
}

export default function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter();
  const captchaContainer = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | null>(null);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const registering = mode === "register";

  useEffect(() => {
    if (!turnstileSiteKey || !captchaContainer.current) return;

    let disposed = false;
    let script: HTMLScriptElement | null = null;
    const onLoad = () => {
      if (disposed || !captchaContainer.current || !window.turnstile || widgetId.current) return;
      widgetId.current = window.turnstile.render(captchaContainer.current, {
        sitekey: turnstileSiteKey,
        theme: "dark",
        callback: setCaptchaToken,
        "expired-callback": () => setCaptchaToken(null),
        "error-callback": () => setCaptchaToken(null),
      });
    };

    if (window.turnstile) {
      onLoad();
    } else {
      script = document.querySelector<HTMLScriptElement>("script[data-supacraft-turnstile]");
      if (script) {
        script.addEventListener("load", onLoad);
      } else {
        script = document.createElement("script");
        script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
        script.async = true;
        script.defer = true;
        script.dataset.supacraftTurnstile = "true";
        script.addEventListener("load", onLoad);
        document.head.appendChild(script);
      }
    }

    return () => {
      disposed = true;
      script?.removeEventListener("load", onLoad);
      if (widgetId.current && window.turnstile) {
        window.turnstile.remove(widgetId.current);
        widgetId.current = null;
      }
    };
  }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;

    const formData = new FormData(event.currentTarget);
    const honeypot = String(formData.get("company_website") ?? "");
    if (honeypot) {
      setNotice(registering ? "If you can register, check your email for next steps." : "Unable to sign in with those details.");
      return;
    }

    const email = String(formData.get("email") ?? "").trim().toLowerCase();
    const password = String(formData.get("password") ?? "");
    const confirmPassword = String(formData.get("confirmPassword") ?? "");

    setError("");
    setNotice("");

    if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Enter a valid email address.");
      return;
    }
    const strongEnough = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].every((rule) => rule.test(password));
    if (password.length > 128 || (registering && (password.length < 12 || !strongEnough))) {
      setError(registering
        ? "Use 12–128 characters with uppercase, lowercase, a number, and a symbol."
        : "Unable to sign in with those details.");
      return;
    }
    if (registering && password !== confirmPassword) {
      setError("The passwords do not match.");
      return;
    }
    if (turnstileSiteKey && !captchaToken) {
      setError("Complete the security check before continuing.");
      return;
    }

    setPending(true);
    const supabase = createClient();
    const captchaOptions = captchaToken ? { captchaToken } : {};

    try {
      if (registering) {
        const { data, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${window.location.origin}/callback?next=%2F`,
            ...captchaOptions,
          },
        });

        if (authError) {
          setError(authFailureMessage(authError, "register"));
        } else if (data.session) {
          router.replace("/");
          router.refresh();
        } else {
          setNotice("If you can register, check your email for a confirmation link.");
        }
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email,
          password,
          options: captchaOptions,
        });

        if (authError) {
          setError(authFailureMessage(authError, "login"));
        } else {
          router.replace("/");
          router.refresh();
        }
      }
    } catch {
      setError("Something went wrong. Please try again in a moment.");
    } finally {
      if (widgetId.current && window.turnstile) window.turnstile.reset(widgetId.current);
      setCaptchaToken(null);
      setPending(false);
    }
  }

  return (
    <main className="auth-page">
      <section className="auth-content" aria-labelledby="auth-title">
        <p className="auth-eyebrow">SUPACRAFT ACCOUNT</p>
        <h1 id="auth-title">{registering ? "Create your account" : "Welcome back"}</h1>
        <p className="auth-intro">
          {registering
            ? "Set up your account to start building your storefront."
            : "Sign in to continue to your Supacraft workspace."}
        </p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          <div className="auth-honeypot" aria-hidden="true">
            <label htmlFor="company-website">Leave this field empty</label>
            <input id="company-website" name="company_website" tabIndex={-1} autoComplete="off" />
          </div>

          <label className="auth-label" htmlFor="auth-email">Email address</label>
          <input
            id="auth-email"
            className="auth-input"
            type="email"
            name="email"
            autoComplete="email"
            inputMode="email"
            maxLength={254}
            required
            placeholder="you@example.com"
          />

          <div className="auth-password-label">
            <label className="auth-label" htmlFor="auth-password">Password</label>
          </div>
          <div className="auth-password-field">
            <input
              id="auth-password"
              className="auth-input"
              type={showPassword ? "text" : "password"}
              name="password"
              autoComplete={registering ? "new-password" : "current-password"}
              minLength={registering ? 12 : undefined}
              maxLength={128}
              required
              placeholder={registering ? "At least 12 characters" : "Enter your password"}
            />
            <button
              className="auth-show-password"
              type="button"
              aria-pressed={showPassword}
              onClick={() => setShowPassword((visible) => !visible)}
            >
              {showPassword ? "Hide" : "Show"}
            </button>
          </div>

          {registering && (
            <>
              <p className="auth-password-hint">Use a unique passphrase with 12+ characters, including uppercase, lowercase, a number, and a symbol.</p>
              <label className="auth-label" htmlFor="auth-confirm-password">Confirm password</label>
              <input
                id="auth-confirm-password"
                className="auth-input"
                type={showPassword ? "text" : "password"}
                name="confirmPassword"
                autoComplete="new-password"
                minLength={12}
                maxLength={128}
                required
                placeholder="Enter your password again"
              />
            </>
          )}

          {turnstileSiteKey && <div className="auth-captcha" ref={captchaContainer} aria-label="Security check" />}

          {error && <p className="auth-message is-error" role="alert">{error}</p>}
          {notice && <p className="auth-message is-notice" role="status">{notice}</p>}

          <button className="auth-submit" type="submit" disabled={pending}>
            {pending ? "Please wait…" : registering ? "Create account" : "Sign in"}
          </button>
        </form>

        <p className="auth-switch">
          {registering ? "Already have an account? " : "New to Supacraft? "}
          <Link href={registering ? "/login" : "/register"}>
            {registering ? "Sign in" : "Create an account"}
          </Link>
        </p>
      </section>
    </main>
  );
}
