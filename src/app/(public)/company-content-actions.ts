"use server";

import { createClient } from "@/utils/supabase/server";
import type { Json } from "@/types/database.types";

export async function getPublicCompanyContent(key: "team" | "careers" | "roadmap"): Promise<Json | null> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("company_content").select("data").eq("key", key).maybeSingle();
  return error ? null : data?.data || null;
}
