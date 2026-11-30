import type { Json } from "@/types/database.types";

export type PlatformProductFeatures = {
  short_description: string;
  highlights: string[];
  screenshots: string[];
  video_preview_url: string;
  documentation: string;
  changelog: string;
  [key: string]: unknown;
};

export function readPlatformProductFeatures(value: Json | null | undefined): PlatformProductFeatures {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { short_description: "", highlights: [], screenshots: [], video_preview_url: "", documentation: "", changelog: "" };
  }
  const source = value as Record<string, Json | undefined>;
  return {
    ...source,
    short_description: typeof source.short_description === "string" ? source.short_description : "",
    highlights: Array.isArray(source.highlights) ? source.highlights.filter((item): item is string => typeof item === "string") : [],
    screenshots: Array.isArray(source.screenshots) ? source.screenshots.filter((item): item is string => typeof item === "string") : [],
    video_preview_url: typeof source.video_preview_url === "string" ? source.video_preview_url : "",
    documentation: typeof source.documentation === "string" ? source.documentation : "",
    changelog: typeof source.changelog === "string" ? source.changelog : "",
  };
}

export function safeFileName(value: string) {
  return value.normalize("NFKC").replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 120) || "file";
}
