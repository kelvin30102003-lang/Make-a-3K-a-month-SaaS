import Link from "next/link";

export default function SiteFooter({ isLanding = true }: { isLanding?: boolean }) {
  const sectionHref = (section: string) =>
    section === "stores" ? "/websites" : isLanding ? `#${section}` : `/#${section}`;

  return (
    <footer className="bg-surface-dim py-section">
      <div className="mx-auto max-w-7xl px-page-margin">
        <div className="grid grid-cols-2 gap-gutter-xl border-b border-outline-variant pb-section sm:grid-cols-3 lg:grid-cols-4">
          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">Platform</h2>
            <Link href="/register" className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Store Builder</Link>
            <Link href={sectionHref("stores")} className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Ready-Made Stores</Link>
            <Link href="/developer-products" className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Developer Products</Link>
          </div>
          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">Services</h2>
            <Link href="/services" className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Website services</Link>
            <Link href="/pricing" className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Plans &amp; pricing</Link>
            <Link href="/contact" className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Request a custom website</Link>
          </div>
          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">Company</h2>
            <Link href="/about-us" className="font-body text-body-md text-outline transition-colors hover:text-on-surface">About Us</Link>
            <Link href="/team" className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Team</Link>
            <Link href="/careers" className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Careers</Link>
            <Link href="/roadmap" className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Roadmap</Link>
          </div>
          <div className="flex flex-col gap-gutter-sm">
            <h2 className="font-title text-title-md text-on-surface">Get started</h2>
            <Link href="/register" className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Create an account</Link>
            <Link href="/login" className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Sign in</Link>
            <Link href="/contact" className="font-body text-body-md text-outline transition-colors hover:text-on-surface">Contact</Link>
          </div>
        </div>
        <div className="flex flex-col items-center justify-between gap-gutter-md pt-gutter-lg text-center sm:flex-row sm:text-left">
          <span className="font-label text-label-sm text-outline">© 2026 Supacraft. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
}
