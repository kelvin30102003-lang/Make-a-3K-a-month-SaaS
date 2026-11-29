"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { createClient } from "@/utils/supabase/client";

type SiteHeaderProps = {
  isLanding?: boolean;
};

function HeaderChevron({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 12 12" fill="none" className={`ml-4 size-3 shrink-0 text-[#9693a1] ${className}`}>
      <path d="m3 4.5 3 3 3-3" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CompanyDropdown({ mobile = false }: { mobile?: boolean }) {
  return (
    <details className={`group relative ${mobile ? "md:hidden" : "hidden md:block"}`}>
      <summary className="flex cursor-pointer list-none items-center font-label text-label-lg text-on-surface-variant transition-colors hover:text-on-surface [&::-webkit-details-marker]:hidden">
        Company
        <HeaderChevron className="transition-transform duration-200 group-open:rotate-180" />
      </summary>
      <div role="menu" className="absolute right-0 top-full z-50 mt-3 min-w-40 rounded-md border border-outline-variant bg-surface-container p-gutter-xs shadow-xl">
        {[
          ["About Us", "/about-us"],
          ["Team", "/team"],
          ["Careers", "/careers"],
          ["Roadmap", "/roadmap"],
        ].map(([label, href]) => (
          <Link key={href} href={href} role="menuitem" className="block rounded px-gutter-md py-gutter-sm font-label text-label-lg text-on-surface-variant transition-colors hover:bg-surface-container-high hover:text-on-surface">
            {label}
          </Link>
        ))}
      </div>
    </details>
  );
}

export default function SiteHeader({ isLanding = false }: SiteHeaderProps) {
  const sectionHref = (section: string) => isLanding ? `#${section}` : `/#${section}`;
  const logoHref = isLanding ? "#top" : "/#top";
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    const supabase = createClient();
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (mounted) setSignedIn(Boolean(data.session));
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSignedIn(Boolean(session));
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  return (
    <header className="sticky top-0 z-40 w-full border-b border-outline-variant bg-surface/80 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-gutter-lg px-page-margin">
        <Link href={logoHref} className="flex items-center gap-gutter-sm text-on-surface transition-colors hover:text-primary">
          <svg className="size-7" viewBox="0 0 28 28" fill="none" aria-hidden="true">
            <circle cx="14" cy="14" r="12" stroke="currentColor" strokeWidth="1.75" />
            <path d="M8 15.5C10.5 11.5 17.5 11.5 20 15.5M9.5 18.5h9" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
          </svg>
          <span className="font-title text-title-lg">Built a website</span>
        </Link>

        <nav aria-label="Primary navigation" className="hidden items-center gap-gutter-xl md:flex">
          <Link href="/websites" className="font-label text-label-lg text-on-surface-variant transition-colors hover:text-on-surface">Websites</Link>
          <Link href="/developer-products" className="font-label text-label-lg text-on-surface-variant transition-colors hover:text-on-surface">Developer Products</Link>
          <Link href="/services" className="font-label text-label-lg text-on-surface-variant transition-colors hover:text-on-surface">Services</Link>
          <CompanyDropdown />
          <Link href="/pricing" className="font-label text-label-lg text-on-surface-variant transition-colors hover:text-on-surface">Pricing</Link>
        </nav>

        <div className="flex items-center gap-gutter-md">
          <details className="group relative md:hidden">
            <summary className="flex cursor-pointer list-none items-center font-label text-label-lg text-on-surface-variant [&::-webkit-details-marker]:hidden">Menu<HeaderChevron className="transition-transform group-open:rotate-180" /></summary>
            <div className="absolute right-0 top-full z-50 mt-3 min-w-56 rounded-md border border-outline-variant bg-surface-container p-gutter-xs shadow-xl">
              <Link href="/websites" className="block rounded px-gutter-md py-gutter-sm font-label text-label-lg text-on-surface-variant hover:bg-surface-container-high">Websites</Link>
              <Link href="/developer-products" className="block rounded px-gutter-md py-gutter-sm font-label text-label-lg text-on-surface-variant hover:bg-surface-container-high">Developer Products</Link>
              <Link href="/services" className="block rounded px-gutter-md py-gutter-sm font-label text-label-lg text-on-surface-variant hover:bg-surface-container-high">Services</Link>
              <Link href="/pricing" className="block rounded px-gutter-md py-gutter-sm font-label text-label-lg text-on-surface-variant hover:bg-surface-container-high">Pricing</Link>
              <details className="group/company relative">
                <summary className="cursor-pointer list-none rounded px-gutter-md py-gutter-sm font-label text-label-lg text-on-surface-variant hover:bg-surface-container-high [&::-webkit-details-marker]:hidden">Company<HeaderChevron className="inline transition-transform group-open/company:rotate-180" /></summary>
                {[["About Us", "/about-us"], ["Team", "/team"], ["Careers", "/careers"], ["Roadmap", "/roadmap"]].map(([label, href]) => <Link key={href} href={href} className="block rounded py-gutter-sm pl-gutter-lg font-label text-label-lg text-on-surface-variant hover:bg-surface-container-high">{label}</Link>)}
              </details>
            </div>
          </details>
          <Link href={signedIn ? "/dashboard" : "/login"} className="font-label text-label-lg text-on-surface-variant transition-colors hover:text-on-surface">
            {signedIn ? "Dashboard" : "Sign in"}
          </Link>
        </div>
      </div>
    </header>
  );
}
