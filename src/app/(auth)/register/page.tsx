import type { Metadata } from "next";

import AuthForm from "../auth-form";

export const metadata: Metadata = {
  title: "Create your account | Supacraft",
  description: "Create a Supacraft account to manage your storefront.",
};

export default function RegisterPage() {
  return <AuthForm mode="register" />;
}
