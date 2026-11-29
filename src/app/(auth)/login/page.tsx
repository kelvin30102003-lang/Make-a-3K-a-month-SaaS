import type { Metadata } from "next";

import AuthForm from "../auth-form";

export const metadata: Metadata = {
  title: "Sign in | Supacraft",
  description: "Sign in to your Supacraft account.",
};

export default function LoginPage() {
  return <AuthForm mode="login" />;
}
