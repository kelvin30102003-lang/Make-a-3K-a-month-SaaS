import { SiteSessionProvider } from "@/components/site-session";

export default function PublicLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <SiteSessionProvider>{children}</SiteSessionProvider>;
}
